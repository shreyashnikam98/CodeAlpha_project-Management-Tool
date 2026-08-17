import React, { useState, useEffect } from 'react';
import { taskService } from '../services/taskService';
import { CheckSquare, Calendar, Folder, Clock, CheckCircle2 } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { useToast } from '../context/ToastContext';
import TaskDetailsModal from '../components/TaskDetailsModal';
import { Link } from 'react-router-dom';

const statusBadges = {
  TODO: 'bg-slate-100 text-slate-700 dark:bg-slate-950 dark:text-slate-300',
  IN_PROGRESS: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  REVIEW: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  DONE: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
};

const priorityBadges = {
  LOW: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  MEDIUM: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  HIGH: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
  URGENT: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
};

export const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const toast = useToast();

  const fetchMyTasks = async () => {
    setLoading(true);
    try {
      const res = await taskService.getMyTasks();
      if (res.success) {
        setTasks(res.data);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTasks();
  }, []);

  const handleStatusChange = async (taskId, status) => {
    try {
      const res = await taskService.updateTaskStatus(taskId, status);
      if (res.success) {
        toast.success('Task status updated');
        setTasks((prev) =>
          prev.map((t) => (t._id === taskId ? { ...t, status } : t))
        );
        if (selectedTask?._id === taskId) {
          setSelectedTask(res.data);
        }
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading assigned tasks..." />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
          <CheckSquare className="w-6 h-6 text-indigo-500" />
          My Assigned Tasks ({tasks.length})
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          All tasks assigned to you across your projects.
        </p>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks assigned to you"
          description="When team members assign tasks to you, they will show up here."
        />
      ) : (
        <div className="glass-card rounded-2xl divide-y divide-gray-100 dark:divide-gray-800 overflow-hidden">
          {tasks.map((task) => (
            <div
              key={task._id}
              onClick={() => setSelectedTask(task)}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors cursor-pointer"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      priorityBadges[task.priority] || priorityBadges.MEDIUM
                    }`}
                  >
                    {task.priority}
                  </span>

                  {task.project && (
                    <Link
                      to={`/projects/${task.project._id}/board`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      <Folder className="w-3 h-3" />
                      {task.project.name}
                    </Link>
                  )}
                </div>

                <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">
                  {task.title}
                </h3>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {/* Due Date */}
                {task.dueDate && (
                  <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {new Date(task.dueDate).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                )}

                {/* Status Selector */}
                <select
                  value={task.status}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => handleStatusChange(task._id, e.target.value)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl border border-transparent focus:outline-none cursor-pointer ${
                    statusBadges[task.status] || statusBadges.TODO
                  }`}
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="REVIEW">In Review</option>
                  <option value="DONE">Done</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Task Details Modal */}
      <TaskDetailsModal
        isOpen={!!selectedTask}
        task={selectedTask}
        onUpdateStatus={handleStatusChange}
        onAssignUser={() => {}}
        onClose={() => setSelectedTask(null)}
      />
    </div>
  );
};

export default Tasks;
