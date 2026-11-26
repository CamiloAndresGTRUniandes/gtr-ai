import assert from 'node:assert/strict';
import { posix } from 'node:path';
import { z } from 'zod';

const schema = z.strictObject({
  kind: z.literal('synthetic'),
  count: z.number().int().nonnegative(),
});
const payload: z.infer<typeof schema> = schema.parse({ kind: 'synthetic', count: 1 });
const nodePath: string = posix.join('synthetic', 'payload.json');
assert.deepEqual(payload, { kind: 'synthetic', count: 1 });
assert.equal(schema.safeParse({ kind: 'synthetic', count: -1 }).success, false);
assert.equal(nodePath, 'synthetic/payload.json');
console.log(JSON.stringify({ status: 'ok', payload, nodePath }));
