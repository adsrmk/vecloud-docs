import Anthropic from '@anthropic-ai/sdk';
import type { NextRequest } from 'next/server';
import { maxMessages, maxQuestionLength } from '@/lib/ask-limits';
import { ask, assistantEnabled } from '@/lib/assistant';
import { isLocale } from '@/lib/i18n';
import { isLimited } from '@/lib/question-limit';

export const maxDuration = 60;

/**
 * In bytes, as a token is at least one byte. With the guides this stays below
 * the 100,000 tokens where the price goes up.
 */
const maxConversationSize = 12_000;

function visitorOf(request: NextRequest) {
  return (
    request.headers.get('x-real-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    'unknown'
  );
}

/**
 * Questions and answers in turn, starting and ending with a question. Leaves
 * out the oldest exchanges that do not fit; the last question always does.
 */
function parseMessages(value: unknown): Anthropic.MessageParam[] | undefined {
  if (!Array.isArray(value) || value.length > maxMessages || value.length % 2 === 0) return;
  const messages: { role: 'user' | 'assistant'; content: string }[] = [];
  let size = 0;
  for (const [index, message] of value.entries()) {
    const role = index % 2 === 0 ? 'user' : 'assistant';
    const content: unknown = message?.content;
    if (message?.role !== role || typeof content !== 'string' || !content.trim()) return;
    if (role === 'user' && content.length > maxQuestionLength) return;
    size += Buffer.byteLength(content);
    messages.push({ role, content });
  }
  while (size > maxConversationSize && messages.length > 1)
    for (const { content } of messages.splice(0, 2)) size -= Buffer.byteLength(content);
  return messages;
}

function fail(status: number) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
}

/** Errors only: questions can hold personal data and stay out of the logs. */
function logError(error: unknown) {
  if (error instanceof Anthropic.APIUserAbortError) return;
  if (error instanceof Anthropic.APIError)
    console.error('Ask AI:', error.name, error.status ?? '', error.requestID ?? '');
  else console.error('Ask AI:', error instanceof Error ? error.message : 'unknown error');
}

export async function POST(request: NextRequest) {
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return fail(403);
  const body = await request.json().catch(() => null);
  const messages = parseMessages(body?.messages);
  if (!messages || !isLocale(body.locale) || typeof body.path !== 'string') return fail(400);
  if (!assistantEnabled) return fail(503);
  if (isLimited(visitorOf(request))) return fail(429);

  let answer: AsyncGenerator<string>;
  try {
    answer = await ask({ messages, locale: body.locale, path: body.path, signal: request.signal });
  } catch (error) {
    logError(error);
    return fail(503);
  }

  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream<Uint8Array>({
      async pull(controller) {
        try {
          const { value, done } = await answer.next();
          if (request.signal.aborted) return;
          if (done) controller.close();
          else controller.enqueue(encoder.encode(value));
        } catch (error) {
          if (request.signal.aborted) return;
          logError(error);
          controller.error(error);
        }
      },
      async cancel() {
        await answer.return(undefined);
      },
    }),
    {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        // Compression would hold back the first words.
        'Cache-Control': 'no-store, no-transform',
      },
    },
  );
}
