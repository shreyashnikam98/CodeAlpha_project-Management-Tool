import React from 'react';
import { Filter } from 'lucide-react';

export const FilterDropdown = ({
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  members = [],
  assigneeFilter,
  onAssigneeChange,
  onReset,
}) => {
  const hasActiveFilters = statusFilter || priorityFilter || assigneeFilter;

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <div className="flex items-center gap-1 text-gray-500 font-semibold pr-1">
        <Filter className="w-3.5 h-3.5" />
        <span>Filter:</span>
      </div>

      {/* Priority Filter */}
      <select
        value={priorityFilter}
        onChange={(e) => onPriorityChange(e.target.value)}
        className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 font-medium text-gray-700 dark:text-gray-300 focus:outline-none"
      >
        <option value="">All Priorities</option>
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
        <option value="URGENT">Urgent</option>
      </select>

      {/* Assignee Filter */}
      <select
        value={assigneeFilter}
        onChange={(e) => onAssigneeChange(e.target.value)}
        className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 font-medium text-gray-700 dark:text-gray-300 focus:outline-none"
      >
        <option value="">All Assignees</option>
        {members.map((m) => {
          const memUser = m.user || m;
          return (
            <option key={memUser._id} value={memUser._id}>
              {memUser.name}
            </option>
          );
        })}
      </select>

      {hasActiveFilters && (
        <button
          onClick={onReset}
          className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline px-2 py-1"
        >
          Reset Filters
        </button>
      )}
    </div>
  );
};

export default FilterDropdown;
