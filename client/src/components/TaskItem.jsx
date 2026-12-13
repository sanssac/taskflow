function formatDisplayDate(dateString) {
  if (!dateString) return null;
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function TaskItem({ task, onStatusChange, onEdit, onDelete }) {
  const dueDateLabel = formatDisplayDate(task.dueDate);

  return (
    <article className={`card task-item ${task.status === 'done' ? 'is-done' : ''}`}>
      <div className="task-main">
        <div className="task-header">
          <h3 className="task-title">{task.title}</h3>
          <div className="task-badges">
            <span className={`badge badge-priority-${task.priority}`}>{task.priority}</span>
            <span className={`badge badge-status-${task.status}`}>{task.status}</span>
          </div>
        </div>

        {task.description && <p className="task-description">{task.description}</p>}

        <div className="task-meta">
          {dueDateLabel && <span>Due: {dueDateLabel}</span>}
          <span>Updated: {formatDisplayDate(task.updatedAt)}</span>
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

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onEdit(task)}
        >
          Edit
        </button>

        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => onDelete(task._id)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
