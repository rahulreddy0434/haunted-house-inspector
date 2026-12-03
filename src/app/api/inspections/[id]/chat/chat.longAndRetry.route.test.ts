import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeDynamoTable, type FakeDynamoTable } from '@/test/fakeDynamoTable';
import { makeJobItem } from '@/test/jobFixtures';
import { callWithId, consoleSpies, makeRequest, withEnv, type ConsoleSpies } from '@/test/proRouteHarness';
import { EMERGENCY_MESSAGE } from '@/lib/emergency/messages';
vi.mock('server-only', () => ({}));
const holder = vi.hoisted(() => ({ fake: null as unknown as FakeDynamoTable }));
vi.mock('@aws-sdk/lib-dynamodb', async (importOriginal) => {
  const { fakeDynamoMockFactory } = await import('@/test/fakeDynamoTable');
  return fakeDynamoMockFactory(() => holder.fake)(
    importOriginal as () => Promise<typeof import('@aws-sdk/lib-dynamodb')>,
  );
});
import { POST } from './route';
let spies: ConsoleSpies;
let restoreEnv: () => void;
beforeEach(() => {
  restoreEnv = withEnv({ DYNAMODB_TABLE_NAME: 'test-table' });
  spies = consoleSpies();
  holder.fake = createFakeDynamoTable();
});
afterEach(() => {
  restoreEnv();
  spies.restore();
});
/** Makes the first `failures` UpdateCommands throw; returns the number of UpdateCommands seen. */
function failUpdates(fake: FakeDynamoTable, failures: number): () => number {
  const realSend = fake.send;
  let updates = 0;
  fake.send = async (command) => {
    if ((command as { constructor: { name: string } }).constructor.name === 'UpdateCommand') {
      updates += 1;
      if (updates <= failures) {
        throw Object.assign(new Error('secret detail'), { name: 'ThrottlingException' });
      }
    }
    return realSend(command);
  };
  return () => updates;
}
async function post(id: string, text: string) {
  return callWithId(POST, makeRequest(`/api/inspections/${id}/chat`, { body: { text } }), id);
}
describe('homeowner chat: long messages and the override retry', () => {
  it('treats a 600-character message containing "I smell gas" as an emergency', async () => {
    const item = makeJobItem('new');
    holder.fake.seed({ ...item });
    const text = `I smell gas ${'x'.repeat(588)}`;
    expect(text).toHaveLength(600);
    const res = await post(item.id, text);
    expect(res.status).toBe(200);
    expect((await res.json()).message).toBe(EMERGENCY_MESSAGE);
    expect(holder.fake.get(`JOB#${item.id}`)?.status).toBe('emergency');
  });
  it('rejects a 600-character message without a trigger for length', async () => {
    const item = makeJobItem('new');
    holder.fake.seed({ ...item });
    const res = await post(item.id, 'x'.repeat(600));
    expect(res.status).toBe(400);
  });
  it('retries the override once and succeeds', async () => {
    const item = makeJobItem('new');
    holder.fake.seed({ ...item });
    const updates = failUpdates(holder.fake, 1);
    const res = await post(item.id, 'I smell gas');
    expect((await res.json()).message).toBe(EMERGENCY_MESSAGE);
    expect(updates()).toBe(2);
    expect(holder.fake.get(`JOB#${item.id}`)?.status).toBe('emergency');
    expect(spies.error).not.toHaveBeenCalled();
  });
  it('logs only the error name when both attempts fail, and still returns the emergency message', async () => {
    const item = makeJobItem('new');
    holder.fake.seed({ ...item });
    const updates = failUpdates(holder.fake, 5);
    const res = await post(item.id, 'I smell gas');
    expect(res.status).toBe(200);
    expect((await res.json()).message).toBe(EMERGENCY_MESSAGE);
    expect(updates()).toBe(2);
    expect(spies.error).toHaveBeenCalledTimes(1);
    expect(spies.error).toHaveBeenCalledWith('Safety override failed', 'ThrottlingException');
  });
});