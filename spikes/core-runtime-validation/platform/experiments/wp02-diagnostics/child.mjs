import assert from 'node:assert/strict';
import { writeSync, readdirSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { join } from 'node:path';

const start = performance.now();
let sequence = 0;
const marker = (stage, phase, extra = {}) => writeSync(1, JSON.stringify({
  sequence: sequence++, stage, phase, at: new Date().toISOString(), elapsedMs: performance.now() - start, ...extra,
}) + '\n');

if (process.argv[2] !== '--lifecycle') {
  // Deliberately injected harness cases, never evidence of the historical timeout.
  writeSync(1, 'synthetic partial stdout\n');
  writeSync(2, 'synthetic partial stderr\n');
  if (process.argv[2] === '--synthetic-timeout') setInterval(() => {}, 1000);
  else process.exitCode = 7;
} else {
  marker('node-startup', 'after', { node: process.version, pid: process.pid });
  for (const path of [process.cwd(), process.env.HOME, process.env.PI_CODING_AGENT_DIR,
    process.env.XDG_CONFIG_HOME, process.env.XDG_CACHE_HOME]) assert.deepEqual(readdirSync(path), []);
  marker('esm-resolution', 'before');
  const resolved = import.meta.resolve('@earendil-works/pi-coding-agent');
  marker('esm-resolution', 'after', { resolved });
  marker('sdk-import', 'before');
  const sdk = await import('@earendil-works/pi-coding-agent');
  marker('sdk-import', 'after');
  marker('exports-inspection', 'before');
  const exports = Object.keys(sdk).sort();
  for (const name of ['SessionManager', 'SettingsManager', 'ModelRuntime', 'AgentSession', 'createAgentSession', 'createExtensionRuntime']) {
    assert.equal(typeof sdk[name], 'function', name);
  }
  marker('exports-inspection', 'after', { exports });
  marker('session-manager', 'before');
  const sessionManager = sdk.SessionManager.inMemory(process.cwd());
  assert.ok(sessionManager instanceof sdk.SessionManager);
  marker('session-manager', 'after');
  marker('settings', 'before');
  const settingsManager = sdk.SettingsManager.inMemory({
    compaction: { enabled: false }, retry: { enabled: false }, cacheWarming: 'off',
    enableInstallTelemetry: false, enableAnalytics: false, defaultTools: [],
  });
  marker('settings', 'after');
  marker('configuration', 'before');
  const modelRuntime = await sdk.ModelRuntime.create({
    authPath: join(process.env.PI_CODING_AGENT_DIR, 'auth.json'), modelsPath: null,
    allowModelNetwork: false, refreshOnCreate: false,
  });
  // Supported host-owned resource loader: no filesystem discovery at all.
  const resourceLoader = {
    getExtensions: () => ({ extensions: [], errors: [], runtime: sdk.createExtensionRuntime() }),
    getSkills: () => ({ skills: [], diagnostics: [] }),
    getPrompts: () => ({ prompts: [], diagnostics: [] }),
    getThemes: () => ({ themes: [], diagnostics: [] }),
    getAgentsFiles: () => ({ agentsFiles: [] }),
    getSystemPrompt: () => 'Synthetic lifecycle probe. No task execution.',
    getSystemPromptSource: () => undefined,
    getAppendSystemPrompt: () => [], getAppendSystemPromptSources: () => [],
    extendResources: () => {}, reload: async () => {},
  };
  marker('configuration', 'after', { discovery: 'host-owned-empty', modelRefresh: false });
  let session;
  try {
    marker('session-create', 'before');
    ({ session } = await sdk.createAgentSession({
      cwd: process.cwd(), agentDir: process.env.PI_CODING_AGENT_DIR,
      sessionManager, settingsManager, modelRuntime, resourceLoader,
      noTools: 'all', tools: [], thinkingLevel: 'off',
    }));
    const state = { messages: session.messages.length, activeTools: session.getActiveToolNames(),
      realSession: session instanceof sdk.AgentSession };
    assert.deepEqual(state, { messages: 0, activeTools: [], realSession: true });
    marker('session-create', 'after', { state });
  } finally {
    if (session) {
      marker('session-dispose', 'before');
      session.dispose();
      marker('session-dispose', 'after');
    }
  }
  // No process.exit(), synthetic exit marker, prompt, model request or tool call.
}
