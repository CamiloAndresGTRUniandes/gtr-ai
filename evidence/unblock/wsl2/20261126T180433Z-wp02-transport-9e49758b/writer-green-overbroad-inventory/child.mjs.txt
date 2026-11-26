import assert from 'node:assert/strict';
import { readdirSync, writeSync } from 'node:fs';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';

const start = performance.now();
const emit = (type, data = {}) => writeSync(1, JSON.stringify({ type, at: new Date().toISOString(),
  elapsedMs: performance.now() - start, ...data }) + '\n');
const [mode, sessionDirectory, sessionFile] = process.argv.slice(2);
assert.ok(['success', 'resume', 'thrown', 'in-band', 'cancel', 'invalid'].includes(mode));
emit('node-startup');
for (const directory of [process.cwd(), process.env.HOME, process.env.PI_CODING_AGENT_DIR,
  process.env.XDG_CONFIG_HOME, process.env.XDG_CACHE_HOME]) assert.deepEqual(readdirSync(directory), []);
emit('package-resolution', { resolved: import.meta.resolve('@earendil-works/pi-coding-agent') });
const sdk = await import('@earendil-works/pi-coding-agent');
emit('sdk-import');
const { task, taskSchema, resultSchema, simulatedTransport } = await import('./transport.mjs');
emit('transport-import');
const manager = mode === 'resume' ? sdk.SessionManager.open(sessionFile, sessionDirectory)
  : sdk.SessionManager.create(process.cwd(), sessionDirectory);
emit('session-manager');
const settingsManager = sdk.SettingsManager.inMemory({ compaction: { enabled: false },
  retry: { enabled: false }, cacheWarming: 'off', enableInstallTelemetry: false,
  enableAnalytics: false, defaultTools: [] });
const modelRuntime = await sdk.ModelRuntime.create({ authPath: join(process.env.PI_CODING_AGENT_DIR, 'auth.json'),
  modelsPath: null, allowModelNetwork: false, refreshOnCreate: false });
const barriers = [];
const waiting = Promise.withResolvers();
let calls = 0;
let context;
modelRuntime.registerProvider('synthetic', { api: 'synthetic-local', baseUrl: 'https://invalid.invalid',
  apiKey: 'synthetic-not-a-credential', streamSimple: simulatedTransport(mode, (messages) => {
    calls++;
    context = messages;
    emit('transport-request', { calls });
  }, waiting.resolve, barriers), models: [{ id: 'sum', name: 'Synthetic sum', reasoning: false,
    input: ['text'], contextWindow: 8192, maxTokens: 256,
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 } }] });
const resourceLoader = {
  getExtensions: () => ({ extensions: [], errors: [], runtime: sdk.createExtensionRuntime() }),
  getSkills: () => ({ skills: [], diagnostics: [] }), getPrompts: () => ({ prompts: [], diagnostics: [] }),
  getThemes: () => ({ themes: [], diagnostics: [] }), getAgentsFiles: () => ({ agentsFiles: [] }),
  getSystemPrompt: () => 'Synthetic structured sum experiment. No tools or external services.',
  getSystemPromptSource: () => undefined, getAppendSystemPrompt: () => [],
  getAppendSystemPromptSources: () => [], extendResources: () => {}, reload: async () => {},
};
emit('session-configuration');
const { session } = await sdk.createAgentSession({ cwd: process.cwd(), agentDir: process.env.PI_CODING_AGENT_DIR,
  modelRuntime, model: modelRuntime.getModel('synthetic', 'sum'), sessionManager: manager,
  settingsManager, resourceLoader, tools: [], noTools: 'all', thinkingLevel: 'off' });
emit('session-create');
const events = [];
const deltas = [];
const before = structuredClone(session.messages);
let final = null;
let result = null;
let rejected = 0;
const unsubscribe = session.subscribe((event) => {
  events.push(structuredClone(event));
  emit('session-event', { event });
  if (event.type === 'message_update' && event.assistantMessageEvent.type === 'text_delta') deltas.push(event.assistantMessageEvent.delta);
  if (event.type === 'message_end' && event.message.role === 'assistant') final = structuredClone(event.message);
});
try {
  if (mode === 'invalid') {
    for (const [schema, input] of [[taskSchema, { ...task, operation: 'write' }],
      [resultSchema, { version: 1, taskId: 'synthetic-1', sum: '5' }]]) {
      if (!schema.safeParse(input).success) rejected++;
    }
  } else {
    const pending = session.prompt(JSON.stringify(taskSchema.parse(task)), { expandPromptTemplates: false });
    if (mode === 'cancel') {
      await waiting.promise;
      barriers.push('abort-requested');
      await session.abort();
    }
    await pending;
    await session.waitForIdle();
    if (final?.stopReason === 'stop') result = resultSchema.parse(JSON.parse(session.getLastAssistantText()));
  }
} finally {
  unsubscribe();
  session.dispose();
  emit('session-dispose');
}
emit('result', { realSession: session instanceof sdk.AgentSession, pid: process.pid, calls, context,
  before, messages: session.messages, sessionFile: session.sessionFile, events, deltas, final, result,
  barriers, rejected, persistedFiles: readdirSync(sessionDirectory).length, disposed: true,
  resources: process.resourceUsage() });
// Natural process termination is independently observed by the bounded supervisor.
