import { useCallback, useEffect, useState } from 'react';
import { createTask, deleteTask, fetchTasks, updateTask } from './api/tasks.js';
import FilterBar from './components/FilterBar.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';

const DEFAULT_FILTERS = {
  status: '',
  priority: '',
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [editingTask, setEditingTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchTasks(filters);
      setTasks(data);
    } catch (err) {
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleFormSubmit(payload) {
    setIsSubmitting(true);
    setError('');
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        setEditingTask(null);
      } else {
        await createTask(payload);
      }
      await loadTasks();
      return true;
    } catch (err) {
      setError(err.message || 'Failed to save task.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleStatusChange(taskId, nextStatus) {
    setError('');
    try {
      const updated = await updateTask(taskId, { status: nextStatus });
      setTasks((prev) => {
        if (filters.status && updated.status !== filters.status) {
          return prev.filter((task) => task._id !== taskId);
        }
        return prev.map((task) => (task._id === taskId ? updated : task));
      });
    } catch (err) {
      setError(err.message || 'Failed to update task status.');
    }
  }

  async function handleDelete(taskId) {
    setError('');
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((task) => task._id !== taskId));
      if (editingTask && editingTask._id === taskId) {
        setEditingTask(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
    }
  }

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>TaskFlow</h1>
          <p className="subtitle">Organize and track your tasks in one place.</p>
        </div>
      </header>

      <main className="app-content">
        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <button type="button" className="alert-close" onClick={() => setError('')}>
              Dismiss
            </button>
          </div>
        )}

        <TaskForm
          initialTask={editingTask}
          onSubmit={handleFormSubmit}
          onCancel={() => setEditingTask(null)}
          isSubmitting={isSubmitting}
        />

        <section className="tasks-section" aria-label="Task list">
          <FilterBar
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleResetFilters}
          />
          <TaskList
            tasks={tasks}
            isLoading={isLoading}
            onStatusChange={handleStatusChange}
            onEdit={setEditingTask}
            onDelete={handleDelete}
          />
        </section>
      </main>
    </div>
  );
}
