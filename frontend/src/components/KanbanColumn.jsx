import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import TaskCard from './TaskCard';

const columnMeta = {
  TODO: {
    title: 'To Do',
    color: 'bg-slate-500',
    headerBg: 'bg-slate-100 dark:bg-slate-900/50',
    badgeBg: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  IN_PROGRESS: {
    title: 'In Progress',
    color: 'bg-blue-500',
    headerBg: 'bg-blue-50/50 dark:bg-blue-950/30',
    badgeBg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300',
  },
  REVIEW: {
    title: 'In Review',
    color: 'bg-purple-500',
    headerBg: 'bg-purple-50/50 dark:bg-purple-950/30',
    badgeBg: 'bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300',
  },
  DONE: {
    title: 'Done',
    color: 'bg-emerald-500',
    headerBg: 'bg-emerald-50/50 dark:bg-emerald-950/30',
    badgeBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300',
  },
};

export const KanbanColumn = ({
  status,
  tasks = [],
  onAddTask,
  onTaskClick,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  const meta = columnMeta[status] || columnMeta.TODO;
  const taskIds = tasks.map((t) => t._id);

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col w-80 shrink-0 bg-gray-100/70 dark:bg-gray-900/40 border rounded-2xl max-h-full transition-colors ${
        isOver
          ? 'border-indigo-500/80 bg-indigo-50/20 dark:bg-indigo-950/20 shadow-inner'
          : 'border-gray-200/80 dark:border-gray-800/80'
      }`}
    >
      {/* Column Header */}
      <div className={`flex items-center justify-between p-4 rounded-t-2xl border-b border-gray-200/60 dark:border-gray-800/60 ${meta.headerBg}`}>
        <div className="flex items-center gap-2.5">
          <span className={`w-2.5 h-2.5 rounded-full ${meta.color}`}></span>
          <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100">
            {meta.title}
          </h3>
          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${meta.badgeBg}`}>
            {tasks.length}
          </span>
        </div>

        <button
          onClick={() => onAddTask(status)}
          className="p-1 rounded-lg text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-gray-800 transition-colors"
          title="Add Task"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Task List */}
      <div className="flex-1 p-3 overflow-y-auto space-y-3 min-h-[150px]">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task._id} task={task} onClick={onTaskClick} />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="h-28 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-xl flex items-center justify-center text-xs text-gray-400">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;
