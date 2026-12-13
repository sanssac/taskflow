export default function FilterBar({ filters, onFilterChange, onReset }) {
  const hasFilters = Boolean(filters.status || filters.priority);

  return (
    <div className="card filter-bar">
      <div className="filter-controls">
        <div className="filter-group">
          <label htmlFor="filter-status">Status</label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(e) => onFilterChange('status', e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="filter-priority">Priority</label>
          <select
            id="filter-priority"
            value={filters.priority}
            onChange={(e) => onFilterChange('priority', e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {hasFilters && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onReset}>
          Clear Filters
        </button>
      )}
    </div>
  );
}
