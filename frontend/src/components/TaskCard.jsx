import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, MessageSquare, AlertCircle, GripVertical } from 'lucide-react';
import UserAvatar from './UserAvatar';

const priorityColors = {
  LOW: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border-gray-300 dark:border-gray-700',
  MEDIUM: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  HIGH: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  URGENT: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border-rose-200 dark:border-rose-800',
};

export const TaskCard = ({ task, onClick }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== 'DONE';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-indigo-500/50 transition-all duration-200 cursor-pointer ${
        isDragging ? 'shadow-2xl border-indigo-500 ring-2 ring-indigo-500/30' : ''
      }`}
      onClick={() => onClick(task)}
    >
      {/* Top row: Drag Handle & Priority badge */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div
          {...attributes}
          {...listeners}
          className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-grab active:cursor-grabbing rounded opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="w-4 h-4" />
        </div>

        <span
          className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
            priorityColors[task.priority] || priorityColors.MEDIUM
          }`}
        >
          {task.priority}
        </span>
      </div>

      {/* Task Title */}
      <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1 line-clamp-2 leading-snug">
        {task.title}
      </h4>

      {/* Task Description Preview */}
      {task.description && (
        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">
          {task.description}
        </p>
      )}

      {/* Footer Info */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800/80 mt-3 text-xs">
        {/* Due Date Indicator */}
        {task.dueDate ? (
          <div
            className={`flex items-center gap-1 font-medium ${
              isOverdue
                ? 'text-rose-600 dark:text-rose-400 font-bold'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>
              {new Date(task.dueDate).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>
        ) : (
          <div />
        )}

        {/* Assigned User Avatar */}
        <UserAvatar user={task.assignedTo} size="xs" />
      </div>
    </div>
  );
};

export default TaskCard;
