import assert from 'node:assert/strict';
import test from 'node:test';
import Task from '../src/models/Task.js';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from '../src/controllers/taskController.js';
import { errorHandler, notFoundHandler } from '../src/middleware/errorHandler.js';

function createResponse() {
  return {
    statusCode: 200,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

async function callHandler(handler, req) {
  const res = createResponse();
  let caughtError;

  await handler(req, res, (error) => {
    caughtError = error;
  });

  if (caughtError) {
    errorHandler(caughtError, req, res, (error) => {
      throw error;
    });
  }

  return res;
}

test('rejects invalid task fields with a consistent 400 response', async (t) => {
  const invalidBodies = [
    [{ title: '   ' }, /Title is required/],
    [{ title: 'x'.repeat(101) }, /100 characters/],
    [{ title: 'Valid', description: 'x'.repeat(501) }, /500 characters/],
    [{ title: 'Valid', status: 'blocked' }, /Status must be one of/],
    [{ title: 'Valid', priority: 'urgent' }, /Priority must be one of/],
    [{ title: 'Valid', dueDate: '2025-02-29' }, /dueDate must be a valid ISO date/],
    [{ title: 'Valid', dueDate: '2025-02-28T12:00:00+14:30' }, /dueDate must be a valid ISO date/],
    [{ title: 'Valid', dueDate: 'tomorrow' }, /dueDate must be a valid ISO date/],
    [{ title: 'Valid', unexpected: true }, /Unknown request field/],
  ];

  for (const [body, message] of invalidBodies) {
    await t.test(String(message), async () => {
      const res = await callHandler(createTask, { body });
      assert.equal(res.statusCode, 400);
      assert.match(res.body.error, message);
    });
  }
});

test('accepts a valid task and normalizes its title and due date', async () => {
  const originalCreate = Task.create;
  let createdPayload;
  Task.create = async (payload) => {
    createdPayload = payload;
    return { ...payload, _id: '0123456789abcdef01234567' };
  };

  try {
    const res = await callHandler(createTask, {
      body: {
        title: '  Ship feature  ',
        description: 'Ready to deploy',
        status: 'in-progress',
        priority: 'high',
        dueDate: '2025-02-28',
      },
    });

    assert.equal(res.statusCode, 201);
    assert.equal(createdPayload.title, 'Ship feature');
    assert.ok(createdPayload.dueDate instanceof Date);
    assert.equal(createdPayload.dueDate.toISOString(), '2025-02-28T00:00:00.000Z');
  } finally {
    Task.create = originalCreate;
  }
});

test('rejects unknown or invalid task filters', async (t) => {
  for (const query of [{ extra: 'value' }, { status: '' }, { priority: 'urgent' }]) {
    await t.test(JSON.stringify(query), async () => {
      const res = await callHandler(getTasks, { query });
      assert.equal(res.statusCode, 400);
      assert.equal(typeof res.body.error, 'string');
    });
  }
});

test('rejects malformed IDs before querying MongoDB', async (t) => {
  const handlers = [
    getTaskById,
    updateTask,
    deleteTask,
  ];

  for (const handler of handlers) {
    await t.test(handler.name, async () => {
      const res = await callHandler(handler, {
        method: 'PATCH',
        params: { id: 'not-an-object-id' },
        body: { title: 'Updated' },
      });
      assert.equal(res.statusCode, 400);
      assert.equal(res.body.error, 'Invalid task ID');
    });
  }
});

test('uses the same JSON error shape for malformed JSON and missing routes', () => {
  const malformedResponse = createResponse();
  errorHandler({ type: 'entity.parse.failed' }, {}, malformedResponse, assert.fail);
  assert.equal(malformedResponse.statusCode, 400);
  assert.deepEqual(malformedResponse.body, { error: 'Invalid JSON request body' });

  const missingResponse = createResponse();
  notFoundHandler({ method: 'GET', originalUrl: '/missing' }, missingResponse);
  assert.equal(missingResponse.statusCode, 404);
  assert.deepEqual(missingResponse.body, { error: 'Route not found: GET /missing' });
});
