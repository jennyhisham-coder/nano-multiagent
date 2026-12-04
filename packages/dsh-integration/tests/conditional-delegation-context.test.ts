import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import type { RuntimeClient } from '../lib/client.js';
import { nativeRuntimeHome } from './helpers/native-runtime-home.js';
import { registerNoopTaskHosts } from './helpers/noop-task-hosts.js';

it.each([
  { agentId: 'enabled-pa', personal: true, enabled: true },
  { agentId: 'disabled-pa', personal: true, enabled: false },
  { agentId: 'no-skill-pa', personal: true, enabled: true },
  { agentId: 'employee', personal: false, enabled: true },
])('delivers the Inbox page with role-appropriate delegation guidance for $agentId', async ({ agentId, personal, enabled }) => {
  const { home, startClient, installTestPlugin, removeHome } = await nativeRuntimeHome('nano-delegation-context-');
  let client: RuntimeClient | undefined;
  try {
    await installTestPlugin('delegation-context-probe', 'probe.mjs', `
import { appendFile } from 'node:fs/promises';
export const name = 'delegation-context-probe';
export const inject = ['llm'];
export function apply(ctx) {
  let step = 0;
  ctx.on('llm/stream', async function* (request) {
    const { sessionId, system, messages } = request;
    await appendFile(process.env.DSH_HOME + '/requests.jsonl', JSON.stringify({ sessionId, system, messages }) + '\\n');
    if (++step === 1) {
      yield { type: 'block-end', index: 0, block: { type: 'tool-call', id: 'read-body', name: 'inbox',
        arguments: JSON.stringify({ action: 'read', target: 'c_review' }) } };
      yield { type: 'finish', reason: { kind: 'tool-calls' } };
    } else if (step === 2 && sessionId === 'enabled-pa') {
      yield { type: 'block-end', index: 0, block: { type: 'tool-call', id: 'load-procedure', name: 'skill',
        arguments: JSON.stringify({ name: 'nano-proactive-care' }) } };
      yield { type: 'finish', reason: { kind: 'tool-calls' } };
    } else {
      yield { type: 'block-end', index: 0, block: { type: 'text', text: 'Checked the inbox page.' } };
      yield { type: 'finish', reason: { kind: 'stop' } };
    }
  });
}`);
    client = startClient();
    registerNoopTaskHosts(client);
    const approved = 'The December slide deck v3 is approved.';
    client.rpc.handle('product.call', value => {
      const { method } = value as { method: string };
      if (method === 'inbox.prepare') return { prepared: true };
      if (method !== 'inbox') throw new Error('Unexpected product method: ' + method);
      return { target: 'c_review', messages: [{
        id: 'm_approved', sender: { type: 'user', id: 'u_lin' }, content: [{ type: 'text', text: approved }],
      }] };
    });
    await client.rpc.request('initialize', { protocol: 1, bindings: [], agents: [{
      agentId, mode: 'global', revision: '1', workspace: home,
      ...(personal ? { personal: { bindingId: agentId, ownerId: 'owner', conversationId: 'dm', epoch: 1 } } : {}),
      provider: 'deepseek-official', model: 'deepseek-flash', toolAllowlist: agentId === 'no-skill-pa' ? ['inbox', 'task_graph'] : ['inbox', 'task_graph', 'skill'],
      skillRoots: [{ source: 'builtin', path: fileURLToPath(new URL('../../personal-assistant/assets/skills/', import.meta.url)) }],
      features: { proactive_planning: enabled, task_graph: true },
      approval: { dangerouslySkipPermissions: true },
    }] });
    await client.rpc.request('session.ensure', { agentId, sessionId: agentId, revision: '1', ownerId: 'owner', cwd: home });
    await client.rpc.request('session.submit', { sessionId: agentId, inputId: 'notice', mode: 'followup',
      content: [{ type: 'text', text: 'One unread message in c_review.' }],
      source: { kind: 'system', actorId: agentId, channel: 'inbox', messageId: 'notice' } });
    await expect.poll(async () => (await client!.rpc.request('session.lookup', {
      sessionId: agentId, inputId: 'notice',
    }) as { terminal?: string }).terminal).toBeTruthy();
    const records = (await readFile(join(home, 'requests.jsonl'), 'utf8')).trim().split('\n')
      .map(line => JSON.parse(line) as { sessionId: string; messages: unknown[]; system?: string });
    const requests = records.filter(record => record.sessionId === agentId);
    const expectsProcedure = personal && enabled && agentId !== 'no-skill-pa';
    expect(requests).toHaveLength(expectsProcedure ? 3 : 2);
    if (expectsProcedure) {
      const procedure = JSON.stringify(requests[2].messages);
      expect(procedure).toContain('Before attempting publication');
      expect(procedure).toContain('Send the owner a concise result receipt');
      expect(procedure).toContain('A completed private card is optional');
      expect(JSON.stringify(requests[1])).toContain('Give the owner a result receipt via send_message');
    }
    expect(JSON.stringify(requests[0].messages)).not.toContain(approved);
    expect(JSON.stringify(requests[1].messages)).toContain(approved);
    expect(JSON.stringify(requests[1]).includes('Conditional owner delegations')).toBe(expectsProcedure);
  } finally {
    await removeHome(client, 'SIGKILL');
  }
}, 30000);
