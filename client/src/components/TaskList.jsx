import TaskItem from './TaskItem.jsx';

export default function TaskList({
  tasks,
  isLoading,
  hasActiveFilters,
  onResetFilters,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  if (isLoading) {
    return (
      <div className="card empty-state" aria-busy="true">
        <p className="empty-title">Loading tasks...</p>
        <p className="empty-subtitle">Fetching your latest items.</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="card empty-state">
        <p className="empty-title">
          {hasActiveFilters ? 'No matching tasks' : 'No tasks yet'}
        </p>
        <p className="empty-subtitle">
          {hasActiveFilters
            ? 'Try adjusting or clearing your filters to see more tasks.'
            : 'Create your first task using the form to get started.'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onResetFilters}
          >
            Clear Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          onStatusChange={onStatusChange}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
