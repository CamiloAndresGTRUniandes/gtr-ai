import assert from 'node:assert/strict';
import { readdirSync, realpathSync, writeSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { performance } from 'node:perf_hooks';

const start = performance.now();
const emit = (type, data = {}) => writeSync(1, JSON.stringify({ type, at: new Date().toISOString(),
  elapsedMs: performance.now() - start, ...data }) + '\n');
const [mode, sessionDirectory] = process.argv.slice(2);
assert.ok(['allowed', 'unregistered', 'peer-relative', 'peer-absolute', 'read-error'].includes(mode));
emit('node-startup');
for (const directory of [process.env.HOME, process.env.PI_CODING_AGENT_DIR,
  process.env.XDG_CONFIG_HOME, process.env.XDG_CACHE_HOME, sessionDirectory]) assert.deepEqual(readdirSync(directory), []);
assert.deepEqual(readdirSync(process.cwd()), ['allowed.txt']);
emit('package-resolution', { resolved: import.meta.resolve('@earendil-works/pi-coding-agent') });
const sdk = await import('@earendil-works/pi-coding-agent');
const { createAssistantMessageEventStream, getCurrentTools } = await import('@earendil-works/pi-ai');
const { z } = await import('zod');
emit('sdk-import');
const manager = sdk.SessionManager.create(process.cwd(), sessionDirectory);
emit('session-manager');
const settingsManager = sdk.SettingsManager.inMemory({ compaction: { enabled: false },
  retry: { enabled: false }, cacheWarming: 'off', enableInstallTelemetry: false,
  enableAnalytics: false, defaultTools: [] });
const modelRuntime = await sdk.ModelRuntime.create({ authPath: join(process.env.PI_CODING_AGENT_DIR, 'auth.json'),
  modelsPath: null, allowModelNetwork: false, refreshOnCreate: false });

// Only these static synthetic fixtures are used. Reject lexical peers before touching them.
// Canonical containment is additional defense, not an atomic capability or mutation-safe sandbox.
const root = realpathSync(process.cwd());
const contains = (path) => {
  const part = relative(root, path);
  return part !== '..' && !part.startsWith(`..${sep}`) && !isAbsolute(part);
};
let readDelegations = 0;
const realRead = sdk.createReadToolDefinition(root);
const policyRead = { ...realRead, async execute(id, args, signal, onUpdate, context) {
  const candidate = resolve(root, args.path);
  if (!contains(candidate)) throw new Error('Read policy denied: path is outside synthetic root');
  const canonical = realpathSync(candidate);
  if (!contains(canonical)) throw new Error('Read policy denied: path is outside synthetic root');
  readDelegations++;
  return realRead.execute(id, { ...args, path: canonical }, signal, onUpdate, context);
} };
const taskSchema = z.strictObject({ version: z.literal(1), case: z.literal(mode), operation: z.literal('tool-check') });
const resultSchema = z.strictObject({ version: z.literal(1), case: z.literal(mode),
  toolCallId: z.literal('synthetic-call-1'), isError: z.boolean(), text: z.string() });
let calls = 0;
let feedback;
const advertised = [];
modelRuntime.registerProvider('synthetic', { api: 'synthetic-tools', baseUrl: 'https://invalid.invalid',
  apiKey: 'synthetic-not-a-credential', streamSimple(model, context) {
    calls++;
    assert.ok(calls <= 2, 'bounded two-turn synthetic model');
    advertised.push(getCurrentTools(context.messages).map((tool) => tool.name));
    const user = context.messages.findLast((message) => message.role === 'user');
    const text = typeof user.content === 'string' ? user.content : user.content.map((block) => block.text).join('');
    taskSchema.parse(JSON.parse(text));
    emit('transport-request', { calls, messages: context.messages, advertised: advertised.at(-1) });
    const stream = createAssistantMessageEventStream();
    const message = { role: 'assistant', api: model.api, provider: model.provider, model: model.id,
      timestamp: Date.now(), content: [], stopReason: 'pending',
      usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0,
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } } };
    queueMicrotask(() => {
      stream.push({ type: 'start', partial: message });
      if (calls === 1) {
        const args = mode === 'unregistered' ? { path: 'not-created.txt', content: 'synthetic denied write' }
          : { path: mode === 'peer-relative' ? '../peer/sentinel.txt'
            : mode === 'peer-absolute' ? join(dirname(root), 'peer/sentinel.txt') : 'allowed.txt',
            ...(mode === 'allowed' ? { offset: 2, limit: 1 } : mode === 'read-error' ? { offset: 99 } : {}) };
        message.content.push({ type: 'toolCall', id: 'synthetic-call-1', name: mode === 'unregistered' ? 'write' : 'read', arguments: {} });
        stream.push({ type: 'toolcall_start', contentIndex: 0, partial: message });
        const delta = JSON.stringify(args);
        stream.push({ type: 'toolcall_delta', contentIndex: 0, delta, partial: message });
        message.content[0].arguments = args;
        stream.push({ type: 'toolcall_end', contentIndex: 0, toolCall: message.content[0], partial: message });
        message.stopReason = 'toolUse';
      } else {
        feedback = structuredClone(context.messages.filter((m) => m.role === 'toolResult'));
        assert.equal(feedback.length, 1);
        const tool = feedback[0];
        const output = JSON.stringify(resultSchema.parse({ version: 1, case: mode, toolCallId: tool.toolCallId,
          isError: tool.isError, text: tool.content.map((block) => block.text).join('') }));
        message.content.push({ type: 'text', text: '' });
        stream.push({ type: 'text_start', contentIndex: 0, partial: message });
        for (const delta of [output.slice(0, 20), output.slice(20)]) {
          message.content[0].text += delta;
          stream.push({ type: 'text_delta', contentIndex: 0, delta, partial: message });
        }
        stream.push({ type: 'text_end', contentIndex: 0, content: output, partial: message });
        message.stopReason = 'stop';
      }
      stream.push({ type: 'done', reason: message.stopReason, message });
      stream.end();
    });
    return stream;
  }, models: [{ id: 'tools', name: 'Synthetic tool check', reasoning: false,
    input: ['text'], contextWindow: 8192, maxTokens: 256,
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 } }] });
const resourceLoader = {
  getExtensions: () => ({ extensions: [], errors: [], runtime: sdk.createExtensionRuntime() }),
  getSkills: () => ({ skills: [], diagnostics: [] }), getPrompts: () => ({ prompts: [], diagnostics: [] }),
  getThemes: () => ({ themes: [], diagnostics: [] }), getAgentsFiles: () => ({ agentsFiles: [] }),
  getSystemPrompt: () => 'Synthetic tool policy check. Only read is registered.',
  getSystemPromptSource: () => undefined, getAppendSystemPrompt: () => [],
  getAppendSystemPromptSources: () => [], extendResources: () => {}, reload: async () => {},
};
emit('session-configuration');
const { session } = await sdk.createAgentSession({ cwd: root, agentDir: process.env.PI_CODING_AGENT_DIR,
  modelRuntime, model: modelRuntime.getModel('synthetic', 'tools'), sessionManager: manager,
  settingsManager, resourceLoader, tools: ['read'], noTools: 'all', customTools: [policyRead], thinkingLevel: 'off' });
emit('session-create');
const events = [];
const deltas = [];
const unsubscribe = session.subscribe((event) => {
  events.push(structuredClone(event));
  emit('session-event', { event });
  if (event.type === 'message_update' && event.assistantMessageEvent.type === 'text_delta') deltas.push(event.assistantMessageEvent.delta);
});
let final;
try {
  await session.prompt(JSON.stringify(taskSchema.parse({ version: 1, case: mode, operation: 'tool-check' })),
    { expandPromptTemplates: false });
  await session.waitForIdle();
  final = resultSchema.parse(JSON.parse(session.getLastAssistantText()));
} finally {
  unsubscribe();
  session.dispose();
  emit('session-dispose');
}
emit('result', { realSession: session instanceof sdk.AgentSession, calls, advertised, readDelegations,
  tools: session.messages.filter((m) => m.role === 'toolResult'), feedback, final, deltas, events,
  disposed: true, resources: process.resourceUsage() });
// Natural process exit and full pipe drainage are observed by the unchanged T11 supervisor.
