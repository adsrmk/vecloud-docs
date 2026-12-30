import { once } from 'node:events';
import { createServer } from 'node:http';

/**
 * Stands in for the Claude API, so the checks need no key and cost nothing.
 * A question that contains "overloaded" or "refused" gets that outcome.
 */
export async function startClaudeStub(answer) {
  const requests = [];
  const server = createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    requests.push(body);
    const question = body.messages.at(-1).content;

    if (question.includes('overloaded')) {
      response.writeHead(529, { 'Content-Type': 'application/json' });
      response.end(
        JSON.stringify({ type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } }),
      );
      return;
    }

    response.writeHead(200, { 'Content-Type': 'text/event-stream' });
    const send = (event) =>
      response.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
    send({
      type: 'message_start',
      message: {
        id: 'msg_stub',
        type: 'message',
        role: 'assistant',
        model: body.model,
        content: [],
        stop_reason: null,
        stop_sequence: null,
        usage: { input_tokens: 1, output_tokens: 1 },
      },
    });
    send({ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } });
    for (const text of answer.match(/.{1,12}/gsu))
      send({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } });
    send({ type: 'content_block_stop', index: 0 });
    send({
      type: 'message_delta',
      delta: {
        stop_reason: question.includes('refused') ? 'refusal' : 'end_turn',
        stop_sequence: null,
      },
      usage: { output_tokens: 1 },
    });
    send({ type: 'message_stop' });
    response.end();
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return {
    requests,
    url: `http://127.0.0.1:${server.address().port}`,
    close() {
      server.close();
      server.closeAllConnections();
    },
  };
}
