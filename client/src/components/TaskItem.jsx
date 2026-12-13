import { useState } from 'react';

const STATUS_LABELS = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
};

function formatDisplayDate(dateString) {
  if (!dateString) return null;
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getDueState(dueDate, status) {
  if (!dueDate || status === 'done') return null;

  const due = new Date(dueDate);
  const dueDay = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  if (dueDay < today) return 'overdue';
  if (dueDay === today) return 'today';
  return null;
}

export default function TaskItem({ task, onStatusChange, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const dueDateLabel = formatDisplayDate(task.dueDate);
  const dueState = getDueState(task.dueDate, task.status);

  return (
    <article
      className={`card task-item priority-accent-${task.priority} ${
        task.status === 'done' ? 'is-done' : ''
      }`}
    >
      <div className="task-main">
        <div className="task-header">
          <h3 className="task-title">{task.title}</h3>
          <div className="task-badges">
            <span className={`badge badge-priority-${task.priority}`}>{task.priority}</span>
            <span className={`badge badge-status-${task.status}`}>
              {STATUS_LABELS[task.status] || task.status}
            </span>
          </div>
        </div>

        {task.description && <p className="task-description">{task.description}</p>}

        <div className="task-meta">
          {dueDateLabel && (
            <span className={`meta-chip ${dueState ? `meta-chip-${dueState}` : ''}`}>
              {dueState === 'overdue'
                ? `Overdue · ${dueDateLabel}`
                : dueState === 'today'
                  ? `Due today · ${dueDateLabel}`
                  : `Due ${dueDateLabel}`}
            </span>
          )}
          <span className="meta-updated">Updated {formatDisplayDate(task.updatedAt)}</span>
        </div>
      </div>

      <div className="task-actions">
        <label className="sr-only" htmlFor={`status-${task._id}`}>
          Change status for {task.title}
        </label>
        <select
          id={`status-${task._id}`}
          className="status-select"
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        {confirmDelete ? (
          <div className="delete-confirm">
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => onDelete(task._id)}
            >
              Confirm
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="action-buttons">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onEdit(task)}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-ghost-danger btn-sm"
              onClick={() => setConfirmDelete(true)}
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
