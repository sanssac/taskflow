import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Task from '../src/models/Task.js';

const TEST_DATABASE_URI = `mongodb://127.0.0.1:27017/taskflow_test_${process.pid}`;
let server;
let baseUrl;

before(async () => {
  await mongoose.connect(TEST_DATABASE_URI);
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api/tasks`;
});

beforeEach(async () => {
  await Task.deleteMany({});
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
});

async function createTask(payload) {
  return fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

test('creates and persists a task', async () => {
  const response = await createTask({
    title: 'Persist this task',
    description: 'Created through the HTTP API',
    priority: 'high',
  });

  assert.equal(response.status, 201);
  const { task } = await response.json();
  const persistedTask = await Task.findById(task._id);

  assert.ok(persistedTask);
  assert.equal(persistedTask.title, 'Persist this task');
  assert.equal(persistedTask.description, 'Created through the HTTP API');
  assert.equal(persistedTask.priority, 'high');
});

test('rejects invalid input with a JSON 400 response', async () => {
  const response = await createTask({ title: '   ' });

  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(typeof body.error, 'string');
});

test('lists tasks and filters by status and priority', async () => {
  await createTask({ title: 'Todo high', status: 'todo', priority: 'high' });
  await createTask({ title: 'Done low', status: 'done', priority: 'low' });
  await createTask({ title: 'Todo low', status: 'todo', priority: 'low' });

  const allResponse = await fetch(baseUrl);
  const allTasks = (await allResponse.json()).tasks;
  assert.equal(allResponse.status, 200);
  assert.equal(allTasks.length, 3);

  const statusResponse = await fetch(`${baseUrl}?status=todo`);
  const statusTasks = (await statusResponse.json()).tasks;
  assert.equal(statusResponse.status, 200);
  assert.equal(statusTasks.length, 2);
  assert.ok(statusTasks.every((task) => task.status === 'todo'));

  const priorityResponse = await fetch(`${baseUrl}?priority=low`);
  const priorityTasks = (await priorityResponse.json()).tasks;
  assert.equal(priorityResponse.status, 200);
  assert.equal(priorityTasks.length, 2);
  assert.ok(priorityTasks.every((task) => task.priority === 'low'));
});

test('updates a task and persists the changes', async () => {
  const createdResponse = await createTask({ title: 'Before update' });
  const { task } = await createdResponse.json();

  const response = await fetch(`${baseUrl}/${task._id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'After update', status: 'done' }),
  });

  assert.equal(response.status, 200);
  const updated = (await response.json()).task;
  const persisted = await Task.findById(task._id);
  assert.equal(updated.title, 'After update');
  assert.equal(persisted.title, 'After update');
  assert.equal(persisted.status, 'done');
});

test('deletes a task', async () => {
  const createdResponse = await createTask({ title: 'Delete this task' });
  const { task } = await createdResponse.json();

  const response = await fetch(`${baseUrl}/${task._id}`, { method: 'DELETE' });

  assert.equal(response.status, 200);
  assert.equal(await Task.findById(task._id), null);
});

test('returns 400 for malformed IDs and 404 for missing tasks', async () => {
  const malformedResponse = await fetch(`${baseUrl}/not-an-object-id`);
  assert.equal(malformedResponse.status, 400);
  assert.equal(typeof (await malformedResponse.json()).error, 'string');

  const missingId = new mongoose.Types.ObjectId().toString();
  const missingResponse = await fetch(`${baseUrl}/${missingId}`);
  assert.equal(missingResponse.status, 404);
  assert.deepEqual(await missingResponse.json(), { error: 'Task not found' });
});
