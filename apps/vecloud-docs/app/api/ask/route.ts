import Anthropic from '@anthropic-ai/sdk';
import type { NextRequest } from 'next/server';
import { maxMessages, maxQuestionLength } from '@/lib/ask-limits';
import { ask, assistantEnabled } from '@/lib/assistant';
import { isLocale } from '@/lib/i18n';

export const maxDuration = 60;

const windowLength = 10 * 60 * 1000;
const questionsPerWindow = 20;
const maxAnswerLength = 12_000;
const questions = new Map<string, number>();
let windowStart = 0;

/** Per server instance; the spend limit in the Claude Console is the hard cap. */
function isLimited(request: NextRequest) {
  const now = Date.now();
  if (now - windowStart > windowLength) {
    questions.clear();
    windowStart = now;
  }
  const visitor =
    request.headers.get('x-real-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    'unknown';
  const count = (questions.get(visitor) ?? 0) + 1;
  questions.set(visitor, count);
  return count > questionsPerWindow;
}

/** Questions and answers in turn, starting and ending with a question. */
function parseMessages(value: unknown): Anthropic.MessageParam[] | undefined {
  if (!Array.isArray(value) || value.length > maxMessages || value.length % 2 === 0) return;
  const messages: Anthropic.MessageParam[] = [];
  for (const [index, message] of value.entries()) {
    const role = index % 2 === 0 ? 'user' : 'assistant';
    const content: unknown = message?.content;
    if (message?.role !== role || typeof content !== 'string' || !content.trim()) return;
    if (content.length > (role === 'user' ? maxQuestionLength : maxAnswerLength)) return;
    messages.push({ role, content });
  }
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
  if (isLimited(request)) return fail(429);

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
