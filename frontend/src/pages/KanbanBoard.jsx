import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCorners,
} from '@dnd-kit/core';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { KanbanColumn } from '../components/KanbanColumn';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import TaskDetailsModal from '../components/TaskDetailsModal';
import SearchBar from '../components/SearchBar';
import FilterDropdown from '../components/FilterDropdown';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import { Plus, ArrowLeft, Users, Kanban as KanbanIcon } from 'lucide-react';
import UserAvatar from '../components/UserAvatar';

const COLUMNS = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];

export const KanbanBoard = () => {
  const { id: projectId } = useParams();
  const toast = useToast();
  const { socket, joinProject, leaveProject } = useSocket();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');

  // Drag state
  const [activeTask, setActiveTask] = useState(null);

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskModalInitialStatus, setTaskModalInitialStatus] = useState('TODO');
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const fetchBoardData = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, tasksRes] = await Promise.all([
        projectService.getProjectById(projectId),
        taskService.getTasksByProject(projectId),
      ]);

      if (projRes.success) setProject(projRes.data);
      if (tasksRes.success) setTasks(tasksRes.data);
    } catch (error) {
      toast.error(error.message || 'Failed to load Kanban board');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchBoardData();
  }, [fetchBoardData]);

  // Join Socket.IO Project Room & listen to real-time events
  useEffect(() => {
    joinProject(projectId);

    if (!socket) return;

    const handleTaskCreated = (newTask) => {
      setTasks((prev) => {
        if (prev.some((t) => t._id === newTask._id)) return prev;
        return [...prev, newTask];
      });
      toast.info(`New task added: "${newTask.title}"`);
    };

    const handleTaskUpdated = (updatedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
      );
      setSelectedTask((prev) => (prev?._id === updatedTask._id ? updatedTask : prev));
    };

    const handleTaskMoved = (movedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === movedTask._id ? movedTask : t))
      );
      setSelectedTask((prev) => (prev?._id === movedTask._id ? movedTask : prev));
    };

    const handleTaskDeleted = ({ taskId }) => {
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      setSelectedTask((prev) => (prev?._id === taskId ? null : prev));
    };

    socket.on('taskCreated', handleTaskCreated);
    socket.on('taskUpdated', handleTaskUpdated);
    socket.on('taskMoved', handleTaskMoved);
    socket.on('taskDeleted', handleTaskDeleted);

    return () => {
      leaveProject(projectId);
      socket.off('taskCreated', handleTaskCreated);
      socket.off('taskUpdated', handleTaskUpdated);
      socket.off('taskMoved', handleTaskMoved);
      socket.off('taskDeleted', handleTaskDeleted);
    };
  }, [socket, projectId, joinProject, leaveProject, toast]);

  // Handle Drag Start
  const handleDragStart = (event) => {
    const { active } = event;
    const task = tasks.find((t) => t._id === active.id);
    setActiveTask(task || null);
  };

  // Handle Drag Over / Drop End
  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    // Find the task object being dragged
    const task = tasks.find((t) => t._id === activeId);
    if (!task) return;

    // Determine target status column
    let newStatus = task.status;
    if (COLUMNS.includes(overId)) {
      newStatus = overId;
    } else {
      const overTask = tasks.find((t) => t._id === overId);
      if (overTask) {
        newStatus = overTask.status;
      }
    }

    if (task.status !== newStatus) {
      // Optimistic state update
      setTasks((prev) =>
        prev.map((t) => (t._id === activeId ? { ...t, status: newStatus } : t))
      );

      try {
        const res = await taskService.updateTaskStatus(activeId, newStatus);
        if (!res.success) {
          fetchBoardData(); // Rollback on error
        }
      } catch (err) {
        toast.error('Failed to save task move');
        fetchBoardData();
      }
    }
  };

  // Create or Update task
  const handleSaveTask = async (taskData) => {
    try {
      if (taskToEdit) {
        const res = await taskService.updateTask(taskToEdit._id, taskData);
        if (res.success) {
          toast.success('Task updated');
          setTaskToEdit(null);
          setIsTaskModalOpen(false);
          setTasks((prev) =>
            prev.map((t) => (t._id === res.data._id ? res.data : t))
          );
        }
      } else {
        const res = await taskService.createTask({
          ...taskData,
          project: projectId,
        });
        if (res.success) {
          toast.success('Task created');
          setIsTaskModalOpen(false);
          setTasks((prev) => [...prev, res.data]);
        }
      }
    } catch (error) {
      toast.error(error.message || 'Failed to save task');
    }
  };

  // Delete task
  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      const res = await taskService.deleteTask(taskToDelete._id);
      if (res.success) {
        toast.success('Task deleted');
        setTasks((prev) => prev.filter((t) => t._id !== taskToDelete._id));
        setTaskToDelete(null);
        setSelectedTask(null);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to delete task');
    }
  };

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchesPriority = priorityFilter ? t.priority === priorityFilter : true;
    const matchesAssignee = assigneeFilter
      ? (t.assignedTo?._id || t.assignedTo) === assigneeFilter
      : true;
    return matchesSearch && matchesPriority && matchesAssignee;
  });

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading Kanban board..." />;
  }

  const projectMembers = project?.members || [];

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-6rem)] animate-fade-in">
      {/* Board Top Navigation & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              to={`/projects/${projectId}`}
              className="text-xs font-bold text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {project?.name || 'Project'}
            </Link>
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <KanbanIcon className="w-6 h-6 text-indigo-500" />
            Project Board
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Member avatars list */}
          <div className="flex items-center -space-x-2 shrink-0">
            {projectMembers.slice(0, 5).map((m, idx) => (
              <UserAvatar key={m.user?._id || idx} user={m.user} size="sm" />
            ))}
          </div>

          <button
            onClick={() => {
              setTaskToEdit(null);
              setTaskModalInitialStatus('TODO');
              setIsTaskModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-lg shadow-indigo-500/20 active:scale-95 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-3 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm shrink-0">
        <SearchBar value={search} onChange={setSearch} />
        <FilterDropdown
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
          members={projectMembers}
          assigneeFilter={assigneeFilter}
          onAssigneeChange={setAssigneeFilter}
          onReset={() => {
            setSearch('');
            setPriorityFilter('');
            setAssigneeFilter('');
          }}
        />
      </div>

      {/* Kanban Drag-and-Drop Columns Area */}
      <div className="flex-1 overflow-x-auto min-h-0 pb-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6 h-full min-w-max">
            {COLUMNS.map((status) => {
              const columnTasks = filteredTasks.filter((t) => t.status === status);
              return (
                <KanbanColumn
                  key={status}
                  status={status}
                  tasks={columnTasks}
                  onAddTask={(colStatus) => {
                    setTaskToEdit(null);
                    setTaskModalInitialStatus(colStatus);
                    setIsTaskModalOpen(true);
                  }}
                  onTaskClick={(task) => setSelectedTask(task)}
                />
              );
            })}
          </div>

          {/* Drag Overlay Ghost element */}
          <DragOverlay>
            {activeTask ? (
              <div className="w-80 rotate-2 scale-105 opacity-90 shadow-2xl">
                <TaskCard task={activeTask} onClick={() => {}} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Task Create / Edit Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        initialStatus={taskModalInitialStatus}
        taskToEdit={taskToEdit}
        projectMembers={projectMembers}
        onSubmit={handleSaveTask}
        onClose={() => {
          setIsTaskModalOpen(false);
          setTaskToEdit(null);
        }}
      />

      {/* Task Details View Modal */}
      <TaskDetailsModal
        isOpen={!!selectedTask}
        task={selectedTask}
        projectMembers={projectMembers}
        onUpdateStatus={async (taskId, status) => {
          const res = await taskService.updateTaskStatus(taskId, status);
          if (res.success) {
            setSelectedTask(res.data);
            setTasks((prev) =>
              prev.map((t) => (t._id === taskId ? res.data : t))
            );
          }
        }}
        onAssignUser={async (taskId, assignedTo) => {
          const res = await taskService.assignTask(taskId, assignedTo);
          if (res.success) {
            setSelectedTask(res.data);
            setTasks((prev) =>
              prev.map((t) => (t._id === taskId ? res.data : t))
            );
          }
        }}
        onEditTask={(t) => {
          setSelectedTask(null);
          setTaskToEdit(t);
          setIsTaskModalOpen(true);
        }}
        onDeleteTask={(t) => setTaskToDelete(t)}
        onClose={() => setSelectedTask(null)}
      />

      {/* Confirm Delete Task Dialog */}
      <ConfirmDialog
        isOpen={!!taskToDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${taskToDelete?.title}"? All comments will be deleted.`}
        confirmText="Delete Task"
        onConfirm={handleDeleteTask}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
};

export default KanbanBoard;
