import TaskItem from './TaskItem.jsx';

export default function TaskList({ tasks, isLoading, onStatusChange, onEdit, onDelete }) {
  if (isLoading) {
    return (
      <div className="card empty-state">
        <p>Loading tasks...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="card empty-state">
        <p>No tasks found. Create a task or adjust your filters.</p>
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
