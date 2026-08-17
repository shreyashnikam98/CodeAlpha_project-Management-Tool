import React from 'react';
import {
  X,
  Calendar,
  User,
  Flag,
  Clock,
  Trash2,
  Edit3,
  CheckCircle2,
  Folder,
} from 'lucide-react';
import UserAvatar from './UserAvatar';
import CommentSection from './CommentSection';

const priorityColors = {
  LOW: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  MEDIUM: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400',
  HIGH: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400',
  URGENT: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400',
};

const statusLabels = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  REVIEW: 'In Review',
  DONE: 'Done',
};

export const TaskDetailsModal = ({
  isOpen,
  task,
  projectMembers = [],
  onUpdateStatus,
  onAssignUser,
  onEditTask,
  onDeleteTask,
  onClose,
}) => {
  if (!isOpen || !task) return null;

  const projectOwnerId = task.project?.owner;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl animate-scale-up overflow-y-auto max-h-[90vh]">
        {/* Top Header Controls */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
              <Folder className="w-3 h-3" />
              {task.project?.name || 'Project'}
            </span>

            <span
              className={`text-xs font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                priorityColors[task.priority] || priorityColors.MEDIUM
              }`}
            >
              {task.priority} Priority
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onEditTask && (
              <button
                onClick={() => onEditTask(task)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                title="Edit Task"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}

            {onDeleteTask && (
              <button
                onClick={() => onDeleteTask(task)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                title="Delete Task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Task Title */}
        <h2 className="text-xl font-extrabold text-gray-900 dark:text-gray-100 mt-4 mb-2">
          {task.title}
        </h2>

        {/* Status & Assignee Quick Actions Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
          {/* Status Change Selector */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
              Status
            </label>
            <select
              value={task.status}
              onChange={(e) => onUpdateStatus(task._id, e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-semibold text-gray-900 dark:text-gray-100 focus:outline-none"
            >
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="REVIEW">In Review</option>
              <option value="DONE">Done</option>
            </select>
          </div>

          {/* Assigned User Selector */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
              Assigned To
            </label>
            <select
              value={task.assignedTo?._id || task.assignedTo || ''}
              onChange={(e) => onAssignUser(task._id, e.target.value || null)}
              className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-semibold text-gray-900 dark:text-gray-100 focus:outline-none"
            >
              <option value="">Unassigned</option>
              {projectMembers.map((m) => {
                const memUser = m.user || m;
                return (
                  <option key={memUser._id} value={memUser._id}>
                    {memUser.name}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Task Description */}
        <div className="mb-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
            Description
          </h4>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
            {task.description || 'No description available.'}
          </p>
        </div>

        {/* Metadata Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6 text-xs text-gray-500 dark:text-gray-400">
          <div>
            <span className="block text-[10px] uppercase font-semibold text-gray-400">Created By</span>
            <div className="flex items-center gap-1.5 mt-1 font-medium text-gray-800 dark:text-gray-200">
              <UserAvatar user={task.createdBy} size="xs" />
              <span>{task.createdBy?.name || 'Unknown'}</span>
            </div>
          </div>

          <div>
            <span className="block text-[10px] uppercase font-semibold text-gray-400">Due Date</span>
            <div className="flex items-center gap-1 mt-1 font-medium text-gray-800 dark:text-gray-200">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <span>
                {task.dueDate
                  ? new Date(task.dueDate).toLocaleDateString(undefined, {
                      dateStyle: 'medium',
                    })
                  : 'No due date'}
              </span>
            </div>
          </div>

          <div>
            <span className="block text-[10px] uppercase font-semibold text-gray-400">Created At</span>
            <div className="flex items-center gap-1 mt-1 font-medium text-gray-800 dark:text-gray-200">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              <span>
                {new Date(task.createdAt).toLocaleDateString(undefined, {
                  dateStyle: 'medium',
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
          <CommentSection taskId={task._id} projectOwnerId={projectOwnerId} />
        </div>
      </div>
    </div>
  );
};

export default TaskDetailsModal;
