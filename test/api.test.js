'use strict';

// Automated smoke test: uses an in-memory SQLite database, so it never touches real data.
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';

const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const { sequelize } = require('../src/config/database');
require('../src/models/Task');

let server;
let base;

test.before(async () => {
  await sequelize.sync({ force: true });
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      base = `http://localhost:${server.address().port}`;
      resolve();
    });
  });
});

test.after(async () => {
  server.close();
  try {
    await sequelize.close(); // already closed by the 500-error test, so ignore a second close
  } catch (e) { /* ignore */ }
});

const call = async (method, path, body, raw) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: raw !== undefined ? raw : body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
};

let createdId;

test('POST /api/tasks creates a task (201)', async () => {
  const r = await call('POST', '/api/tasks', { title: '  Write report  ', description: 'APA 7', dueDate: '2026-12-20T10:00:00Z' });
  assert.equal(r.status, 201);
  assert.equal(r.body.title, 'Write report'); // trimmed
  assert.equal(r.body.isCompleted, false); // default
  assert.ok(r.body.id && r.body.createdAt && r.body.updatedAt);
  createdId = r.body.id;
});

test('POST /api/tasks without title returns 400', async () => {
  const r = await call('POST', '/api/tasks', { description: 'no title' });
  assert.equal(r.status, 400);
});

test('POST /api/tasks with 101-character title returns 400', async () => {
  const r = await call('POST', '/api/tasks', { title: 'x'.repeat(101) });
  assert.equal(r.status, 400);
});

test('POST /api/tasks with malformed JSON returns 400', async () => {
  const r = await call('POST', '/api/tasks', null, '{ "title": ');
  assert.equal(r.status, 400);
});

test('GET /api/tasks returns array (200) and supports ?completed filter', async () => {
  await call('POST', '/api/tasks', { title: 'Done task', isCompleted: true });
  const all = await call('GET', '/api/tasks');
  assert.equal(all.status, 200);
  assert.equal(all.body.length, 2);
  const done = await call('GET', '/api/tasks?completed=true');
  assert.equal(done.body.length, 1);
  assert.equal(done.body[0].title, 'Done task');
  const open = await call('GET', '/api/tasks?completed=false');
  assert.equal(open.body.length, 1);
  const bad = await call('GET', '/api/tasks?completed=maybe');
  assert.equal(bad.status, 400);
});

test('GET /api/tasks/:id returns the task (200) or 404', async () => {
  const ok = await call('GET', `/api/tasks/${createdId}`);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.id, createdId);
  const missing = await call('GET', '/api/tasks/11111111-1111-4111-8111-111111111111');
  assert.equal(missing.status, 404);
  const malformed = await call('GET', '/api/tasks/not-a-uuid');
  assert.equal(malformed.status, 404);
});

test('PATCH /api/tasks/:id updates only supplied fields (200)', async () => {
  const r = await call('PATCH', `/api/tasks/${createdId}`, { isCompleted: true });
  assert.equal(r.status, 200);
  assert.equal(r.body.isCompleted, true);
  assert.equal(r.body.title, 'Write report');
  const bad = await call('PATCH', `/api/tasks/${createdId}`, { isCompleted: 'yes' });
  assert.equal(bad.status, 400);
});

test('PUT /api/tasks/:id replaces the task (200) and validates', async () => {
  const r = await call('PUT', `/api/tasks/${createdId}`, { title: 'Final report' });
  assert.equal(r.status, 200);
  assert.equal(r.body.title, 'Final report');
  assert.equal(r.body.isCompleted, false);
  assert.equal(r.body.description, null);
  const bad = await call('PUT', `/api/tasks/${createdId}`, { description: 'missing title' });
  assert.equal(bad.status, 400);
  const missing = await call('PUT', '/api/tasks/11111111-1111-4111-8111-111111111111', { title: 'x' });
  assert.equal(missing.status, 404);
});

test('DELETE /api/tasks/:id removes the task (204) then 404', async () => {
  const r = await call('DELETE', `/api/tasks/${createdId}`);
  assert.equal(r.status, 204);
  const again = await call('DELETE', `/api/tasks/${createdId}`);
  assert.equal(again.status, 404);
});

test('Global error handler returns clean 500 without stack trace', async () => {
  await sequelize.close(); // simulate the database dropping
  const r = await call('GET', '/api/tasks');
  assert.equal(r.status, 500);
  assert.equal(r.body.error, 'Internal Server Error');
  assert.ok(!JSON.stringify(r.body).includes('at '));
});
