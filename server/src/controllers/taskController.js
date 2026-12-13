import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function buildTaskPayload(body, { isPartial = false } = {}) {
  const payload = {};
  const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate'];

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }

  if (!isPartial && (payload.title === undefined || String(payload.title).trim() === '')) {
    throw createHttpError(400, 'Title is required');
  }

  if (payload.dueDate === '') {
    payload.dueDate = null;
  } else if (payload.dueDate !== undefined && payload.dueDate !== null) {
    const parsedDate = new Date(payload.dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      throw createHttpError(400, 'Invalid dueDate format');
    }
    payload.dueDate = parsedDate;
  }

  return payload;
}

export async function getTasks(req, res, next) {
  try {
    const { status, priority } = req.query;
    const filter = {};

    if (status) {
      if (!TASK_STATUSES.includes(status)) {
        throw createHttpError(400, 'Invalid status filter');
      }
      filter.status = status;
    }

    if (priority) {
      if (!TASK_PRIORITIES.includes(priority)) {
        throw createHttpError(400, 'Invalid priority filter');
      }
      filter.priority = priority;
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
}

export async function getTaskById(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      throw createHttpError(404, 'Task not found');
    }
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const payload = buildTaskPayload(req.body);
    const task = await Task.create(payload);
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    const isPartial = req.method === 'PATCH';
    const payload = buildTaskPayload(req.body, { isPartial });

    if (Object.keys(payload).length === 0) {
      throw createHttpError(400, 'No valid fields provided for update');
    }

    const task = await Task.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      throw createHttpError(404, 'Task not found');
    }

    res.json({ task });
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      throw createHttpError(404, 'Task not found');
    }
    res.json({ message: 'Task deleted', task });
  } catch (err) {
    next(err);
  }
}
