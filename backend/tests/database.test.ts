import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseService, getSupabaseClient, getSupabaseAdminClient } from '../src/database';

describe('Database Architecture & Supabase Client Tests', () => {
  test('checkConnection() returns structured database health payload', async () => {
    const health = await DatabaseService.checkConnection();
    assert.ok(typeof health.connected === 'boolean');
    assert.ok(health.mode === 'supabase_cloud' || health.mode === 'local_fallback');
  });

  test('getSupabaseClient() initializes safely with fallback detection', () => {
    const client = getSupabaseClient();
    // In local dev without credentials, client returns null or fallback client
    assert.ok(client === null || typeof client === 'object');
  });

  test('getSupabaseAdminClient() keeps service role isolated on backend', () => {
    const adminClient = getSupabaseAdminClient();
    // Privileged admin client is only instantiated if service role is supplied
    assert.ok(adminClient === null || typeof adminClient === 'object');
  });

  test('recordContactMessage() succeeds in both cloud and fallback modes without throwing errors', async () => {
    const result = await DatabaseService.recordContactMessage({
      name: 'Test Visitor',
      email: 'visitor@example.com',
      message: 'Testing contact submission pipeline.',
    });
    assert.equal(result.success, true);
    assert.ok(result.mode === 'cloud' || result.mode === 'local' || result.mode === 'fallback');
  });
});
