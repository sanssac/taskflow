import { useEffect, useRef, useState } from 'react';

const INITIAL_FORM = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
};

const VALID_STATUSES = ['todo', 'in-progress', 'done'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];
const FIELD_ORDER = ['title', 'description', 'status', 'priority', 'dueDate'];

function formatDateInput(dateValue) {
  if (!dateValue) return '';
  return new Date(dateValue).toISOString().split('T')[0];
}

function isValidDueDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const [, year, month, day] = match;
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(Number(year), Number(month) - 1, Number(day));

  return (
    date.getUTCFullYear() === Number(year)
    && date.getUTCMonth() === Number(month) - 1
    && date.getUTCDate() === Number(day)
  );
}

export default function TaskForm({ initialTask, onSubmit, onCancel, isSubmitting }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const fieldRefs = useRef({});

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
    setFieldErrors({});
  }, [initialTask]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedTitle = formData.title.trim();
    const trimmedDescription = formData.description.trim();
    const errors = {};

    if (!trimmedTitle) {
      errors.title = 'Enter a title.';
    } else if (trimmedTitle.length > 100) {
      errors.title = 'Title must be 100 characters or fewer.';
    }

    if (trimmedDescription.length > 500) {
      errors.description = 'Description must be 500 characters or fewer.';
    }

    if (!VALID_STATUSES.includes(formData.status)) {
      errors.status = 'Choose a valid status.';
    }

    if (!VALID_PRIORITIES.includes(formData.priority)) {
      errors.priority = 'Choose a valid priority.';
    }

    if (formData.dueDate && !isValidDueDate(formData.dueDate)) {
      errors.dueDate = 'Enter a valid due date.';
    }

    setFieldErrors(errors);
    const firstInvalidField = FIELD_ORDER.find((field) => errors[field]);
    if (firstInvalidField) {
      fieldRefs.current[firstInvalidField]?.focus();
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

  function fieldProps(name) {
    const error = fieldErrors[name];
    return {
      ref: (element) => {
        fieldRefs.current[name] = element;
      },
      'aria-invalid': error ? 'true' : undefined,
      'aria-describedby': error ? `${name}-error` : undefined,
    };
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

      <div className="form-group">
        <label htmlFor="title">
          Title <span className="required">*</span>
        </label>
        <input
          {...fieldProps('title')}
          id="title"
          name="title"
          type="text"
          maxLength={100}
          placeholder="What needs to be done?"
          value={formData.title}
          onChange={handleChange}
          required
        />
        <div className="field-note">
          {fieldErrors.title && <span className="field-error" id="title-error">{fieldErrors.title}</span>}
          <span className="char-count">{formData.title.length}/100</span>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea
          {...fieldProps('description')}
          id="description"
          name="description"
          rows={3}
          maxLength={500}
          placeholder="Optional details..."
          value={formData.description}
          onChange={handleChange}
        />
        <div className="field-note">
          {fieldErrors.description && (
            <span className="field-error" id="description-error">{fieldErrors.description}</span>
          )}
          <span className="char-count">{formData.description.length}/500</span>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="status">Status</label>
          <select
            {...fieldProps('status')}
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          {fieldErrors.status && <span className="field-error" id="status-error">{fieldErrors.status}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="priority">Priority</label>
          <select
            {...fieldProps('priority')}
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          {fieldErrors.priority && (
            <span className="field-error" id="priority-error">{fieldErrors.priority}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="dueDate">Due Date</label>
          <input
            {...fieldProps('dueDate')}
            id="dueDate"
            name="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={handleChange}
          />
          {fieldErrors.dueDate && (
            <span className="field-error" id="dueDate-error">{fieldErrors.dueDate}</span>
          )}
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
