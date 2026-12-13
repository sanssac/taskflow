import { useCallback, useEffect, useMemo, useState } from 'react';
import { createTask, deleteTask, fetchTasks, updateTask } from './api/tasks.js';
import FilterBar from './components/FilterBar.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';

const DEFAULT_FILTERS = {
  status: '',
  priority: '',
};

const PRIORITY_RANK = {
  high: 0,
  medium: 1,
  low: 2,
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [editingTask, setEditingTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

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

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? tasks.filter(
          (task) =>
            task.title.toLowerCase().includes(query) ||
            (task.description && task.description.toLowerCase().includes(query))
        )
      : tasks;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority') {
        return (PRIORITY_RANK[a.priority] ?? 3) - (PRIORITY_RANK[b.priority] ?? 3);
      }
      if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tasks, search, sortBy]);

  const summary = useMemo(() => {
    const counts = { total: visibleTasks.length, todo: 0, 'in-progress': 0, done: 0 };
    for (const task of visibleTasks) {
      if (counts[task.status] !== undefined) {
        counts[task.status] += 1;
      }
    }
    return counts;
  }, [visibleTasks]);

  async function handleFormSubmit(payload) {
    setIsSubmitting(true);
    setError('');
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        setEditingTask(null);
        setNotice('Task updated.');
      } else {
        await createTask(payload);
        setNotice('Task created.');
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
      setNotice('Task status updated.');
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
      setNotice('Task deleted.');
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
    }
  }

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
    setSearch('');
  }

  const hasActiveFilters = Boolean(filters.status || filters.priority || search.trim());

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <div>
            <h1>TaskFlow</h1>
            <p className="subtitle">Organise and track your work in one place.</p>
          </div>
        </div>

        <div className="header-stats" aria-label="Task summary">
          <div className="stat-pill">
            <span className="stat-value">{summary.total}</span>
            <span className="stat-label">{hasActiveFilters ? 'Matching' : 'Total'}</span>
          </div>
          <div className="stat-pill stat-pill-todo">
            <span className="stat-value">{summary.todo}</span>
            <span className="stat-label">To Do</span>
          </div>
          <div className="stat-pill stat-pill-progress">
            <span className="stat-value">{summary['in-progress']}</span>
            <span className="stat-label">In Progress</span>
          </div>
          <div className="stat-pill stat-pill-done">
            <span className="stat-value">{summary.done}</span>
            <span className="stat-label">Done</span>
          </div>
        </div>
      </header>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button type="button" className="alert-close" onClick={() => setError('')}>
            Dismiss
          </button>
        </div>
      )}

      {notice && !error && (
        <div className="alert alert-success" role="status">
          <span>{notice}</span>
          <button type="button" className="alert-close" onClick={() => setNotice('')}>
            Dismiss
          </button>
        </div>
      )}

      <main className="app-layout">
        <aside className="layout-sidebar">
          <TaskForm
            initialTask={editingTask}
            onSubmit={handleFormSubmit}
            onCancel={() => setEditingTask(null)}
            isSubmitting={isSubmitting}
          />
        </aside>

        <section className="tasks-section" aria-label="Task list">
          <FilterBar
            filters={filters}
            search={search}
            sortBy={sortBy}
            hasActiveFilters={hasActiveFilters}
            onFilterChange={handleFilterChange}
            onSearchChange={setSearch}
            onSortChange={setSortBy}
            onReset={handleResetFilters}
          />
          <TaskList
            tasks={visibleTasks}
            isLoading={isLoading}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            onStatusChange={handleStatusChange}
            onEdit={setEditingTask}
            onDelete={handleDelete}
          />
        </section>
      </main>
    </div>
  );
}
