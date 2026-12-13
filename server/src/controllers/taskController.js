import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function validateTaskId(id) {
  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    throw createHttpError(400, 'Invalid task ID');
  }
}

function validateDueDate(value) {
  if (typeof value !== 'string') {
    throw createHttpError(400, 'dueDate must be a valid ISO date or timestamp');
  }

  const isoDatePattern =
    /^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:0\d|1[0-4]):[0-5]\d))?$/;
  const datePart = value.slice(0, 10);
  const offset = /[+-](\d{2}):(\d{2})$/.exec(value);
  const parsedDate = new Date(value);

  if (
    !isoDatePattern.test(value) ||
    (offset && Number(offset[1]) === 14 && Number(offset[2]) !== 0) ||
    Number.isNaN(parsedDate.getTime()) ||
    new Date(`${datePart}T00:00:00.000Z`).toISOString().slice(0, 10) !== datePart
  ) {
    throw createHttpError(400, 'dueDate must be a valid ISO date or timestamp');
  }

  return parsedDate;
}

function buildTaskPayload(body, { isPartial = false } = {}) {
  const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate'];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createHttpError(400, 'Request body must be a JSON object');
  }

  const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field));
  if (unknownFields.length > 0) {
    throw createHttpError(400, `Unknown request field(s): ${unknownFields.join(', ')}`);
  }

  const payload = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }

  if (payload.title !== undefined) {
    if (typeof payload.title !== 'string') {
      throw createHttpError(400, 'Title must be a string');
    }
    payload.title = payload.title.trim();
    if (!payload.title) {
      throw createHttpError(400, 'Title is required');
    }
    if (payload.title.length > 100) {
      throw createHttpError(400, 'Title cannot exceed 100 characters');
    }
  } else if (!isPartial) {
    throw createHttpError(400, 'Title is required');
  }

  if (payload.description !== undefined) {
    if (typeof payload.description !== 'string') {
      throw createHttpError(400, 'Description must be a string');
    }
    if (payload.description.length > 500) {
      throw createHttpError(400, 'Description cannot exceed 500 characters');
    }
  }

  if (payload.status !== undefined && !TASK_STATUSES.includes(payload.status)) {
    throw createHttpError(400, `Status must be one of: ${TASK_STATUSES.join(', ')}`);
  }

  if (payload.priority !== undefined && !TASK_PRIORITIES.includes(payload.priority)) {
    throw createHttpError(400, `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`);
  }

  if (payload.dueDate === '') {
    payload.dueDate = null;
  } else if (payload.dueDate !== undefined && payload.dueDate !== null) {
    payload.dueDate = validateDueDate(payload.dueDate);
  }

  return payload;
}

export async function getTasks(req, res, next) {
  try {
    const unknownFilters = Object.keys(req.query).filter(
      (field) => !['status', 'priority'].includes(field)
    );
    if (unknownFilters.length > 0) {
      throw createHttpError(400, `Unknown query field(s): ${unknownFilters.join(', ')}`);
    }

    const { status, priority } = req.query;
    const filter = {};

    if (status !== undefined) {
      if (!TASK_STATUSES.includes(status)) {
        throw createHttpError(400, 'Invalid status filter');
      }
      filter.status = status;
    }

    if (priority !== undefined) {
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
    validateTaskId(req.params.id);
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
    validateTaskId(req.params.id);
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
    validateTaskId(req.params.id);
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      throw createHttpError(404, 'Task not found');
    }
    res.json({ message: 'Task deleted', task });
  } catch (err) {
    next(err);
  }
}
