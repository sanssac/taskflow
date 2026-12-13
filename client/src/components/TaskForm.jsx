import { useEffect, useState } from 'react';

const INITIAL_FORM = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
};

function formatDateInput(dateValue) {
  if (!dateValue) return '';
  return new Date(dateValue).toISOString().split('T')[0];
}

export default function TaskForm({ initialTask, onSubmit, onCancel, isSubmitting }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (initialTask) {
      setFormData({
        title: initialTask.title || '',
        description: initialTask.description || '',
        status: initialTask.status || 'todo',
        priority: initialTask.priority || 'medium',
        dueDate: formatDateInput(initialTask.dueDate),
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setValidationError('');
  }, [initialTask]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) {
      setValidationError('');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedTitle = formData.title.trim();
    const trimmedDescription = formData.description.trim();

    if (!trimmedTitle) {
      setValidationError('Title is required.');
      return;
    }

    if (trimmedTitle.length > 100) {
      setValidationError('Title cannot exceed 100 characters.');
      return;
    }

    if (trimmedDescription.length > 500) {
      setValidationError('Description cannot exceed 500 characters.');
      return;
    }

    const payload = {
      title: trimmedTitle,
      description: trimmedDescription,
      status: formData.status,
      priority: formData.priority,
      dueDate: formData.dueDate || null,
    };

    const succeeded = await onSubmit(payload);
    if (succeeded && !initialTask) {
      setFormData(INITIAL_FORM);
    }
  }

  return (
    <form className="card task-form" onSubmit={handleSubmit} noValidate>
      <div className="card-header">
        <h2>{initialTask ? 'Edit Task' : 'New Task'}</h2>
        {initialTask && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
      </div>

      {validationError && (
        <div className="alert alert-error" role="alert">
          {validationError}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="title">
          Title <span className="required">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          maxLength={100}
          placeholder="What needs to be done?"
          value={formData.title}
          onChange={handleChange}
          required
        />
        <span className="char-count">{formData.title.length}/100</span>
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={500}
          placeholder="Optional details..."
          value={formData.description}
          onChange={handleChange}
        />
        <span className="char-count">{formData.description.length}/500</span>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" value={formData.status} onChange={handleChange}>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="priority">Priority</label>
          <select id="priority" name="priority" value={formData.priority} onChange={handleChange}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="dueDate">Due Date</label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : initialTask ? 'Save Changes' : 'Add Task'}
        </button>
      </div>
    </form>
  );
}
