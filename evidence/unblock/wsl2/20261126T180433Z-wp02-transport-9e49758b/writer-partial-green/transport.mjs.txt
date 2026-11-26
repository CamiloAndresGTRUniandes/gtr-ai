import assert from 'node:assert/strict';
import { z } from 'zod';
import { createAssistantMessageEventStream } from '@earendil-works/pi-ai';

export const taskSchema = z.strictObject({ version: z.literal(1), taskId: z.literal('synthetic-1'),
  operation: z.literal('sum'), operands: z.tuple([z.literal(2), z.literal(3)]) });
export const resultSchema = z.strictObject({ version: z.literal(1), taskId: z.literal('synthetic-1'), sum: z.literal(5) });
export const task = taskSchema.parse({ version: 1, taskId: 'synthetic-1', operation: 'sum', operands: [2, 3] });
export function simulatedTransport(mode, observe, ready, barriers) {
  return (model, context, options) => {
    observe(structuredClone(context.messages));
    const user = context.messages.findLast((m) => m.role === 'user');
    const text = typeof user.content === 'string' ? user.content : user.content.map((b) => b.text).join('');
    const input = taskSchema.parse(JSON.parse(text));
    if (mode === 'thrown') throw new Error('synthetic thrown failure');
    const stream = createAssistantMessageEventStream();
    const message = { role: 'assistant', api: model.api, provider: model.provider, model: model.id,
      timestamp: Date.now(), content: [], stopReason: 'pending',
      usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0,
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } } };
    const fail = (reason, errorMessage) => {
      message.stopReason = reason;
      message.errorMessage = errorMessage;
      stream.push({ type: 'error', reason, error: message });
      stream.end();
    };
    // Async production allows the real agent loop to subscribe before content delivery.
    queueMicrotask(() => {
      stream.push({ type: 'start', partial: message });
      if (mode === 'in-band') return fail('error', 'synthetic in-band failure');
      if (mode === 'cancel') {
        assert.ok(options.signal && !options.signal.aborted);
        options.signal.addEventListener('abort', () => {
          barriers.push('signal-aborted');
          fail('aborted', 'synthetic cancellation');
        }, { once: true });
        barriers.push('transport-waiting');
        ready();
        return;
      }
      const output = JSON.stringify(resultSchema.parse({ version: 1, taskId: input.taskId,
        sum: input.operands[0] + input.operands[1] }));
      message.content.push({ type: 'text', text: '' });
      stream.push({ type: 'text_start', contentIndex: 0, partial: message });
      for (const delta of [output.slice(0, 20), output.slice(20)]) {
        message.content[0].text += delta;
        stream.push({ type: 'text_delta', contentIndex: 0, delta, partial: message });
      }
      stream.push({ type: 'text_end', contentIndex: 0, content: output, partial: message });
      message.stopReason = 'stop';
      stream.push({ type: 'done', reason: 'stop', message });
      stream.end();
    });
    return stream;
  };
}
