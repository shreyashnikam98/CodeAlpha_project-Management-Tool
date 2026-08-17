import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  ArrowUpRight,
  Activity,
  Calendar,
} from 'lucide-react';
import ProjectCard from '../components/ProjectCard';
import ProjectModal from '../components/ProjectModal';
import AddMemberModal from '../components/AddMemberModal';
import LoadingSpinner from '../components/LoadingSpinner';
import UserAvatar from '../components/UserAvatar';
import { useToast } from '../context/ToastContext';

export const Dashboard = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [projects, setProjects] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [projRes, taskRes] = await Promise.all([
        projectService.getProjects(),
        taskService.getMyTasks(),
      ]);

      if (projRes.success) setProjects(projRes.data);
      if (taskRes.success) setMyTasks(taskRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCreateProject = async (data) => {
    try {
      const res = await projectService.createProject(data);
      if (res.success) {
        toast.success('Project created successfully');
        setIsProjectModalOpen(false);
        fetchDashboardData();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to create project');
    }
  };

  const handleAddMember = async (memberData) => {
    if (!selectedProject) return;
    try {
      const res = await projectService.addMember(selectedProject._id, memberData);
      if (res.success) {
        toast.success('Member added successfully');
        setIsMemberModalOpen(false);
        fetchDashboardData();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to add member');
    }
  };

  // Metrics calculation
  const totalProjects = projects.length;
  const totalMyTasks = myTasks.length;
  const completedMyTasks = myTasks.filter((t) => t.status === 'DONE').length;
  const pendingMyTasks = totalMyTasks - completedMyTasks;

  const upcomingDeadlines = myTasks
    .filter((t) => t.dueDate && t.status !== 'DONE')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading dashboard metrics..." />;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-950 text-white shadow-xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-sm text-indigo-200 mt-1 max-w-xl">
            Here's a summary of your workspace, assigned tasks, and team activities.
          </p>
        </div>

        <button
          onClick={() => setIsProjectModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white text-indigo-950 font-bold text-sm shadow-lg hover:bg-indigo-50 active:scale-95 transition-all shrink-0"
        >
          <Plus className="w-5 h-5" />
          Create Project
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Projects */}
        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Total Projects
            </p>
            <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
              {totalProjects}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <FolderKanban className="w-6 h-6" />
          </div>
        </div>

        {/* My Assigned Tasks */}
        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              My Tasks
            </p>
            <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
              {totalMyTasks}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Completed Tasks
            </p>
            <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
              {completedMyTasks}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Pending Tasks
            </p>
            <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
              {pendingMyTasks}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Projects & Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2/3): Recent Projects */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-indigo-500" />
              Recent Projects
            </h2>
            <Link
              to="/projects"
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              View All
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {projects.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center text-gray-400">
              No projects created yet.{' '}
              <button
                onClick={() => setIsProjectModalOpen(true)}
                className="text-indigo-500 font-bold underline"
              >
                Create your first project!
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {projects.slice(0, 4).map((project) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  onAddMember={(p) => {
                    setSelectedProject(p);
                    setIsMemberModalOpen(true);
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Column (1/3): Upcoming Deadlines & Recent Assigned Tasks */}
        <div className="space-y-6">
          {/* Upcoming Deadlines */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-500" />
              Upcoming Deadlines
            </h3>

            {upcomingDeadlines.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">No pending deadlines 🎉</p>
            ) : (
              <div className="space-y-3">
                {upcomingDeadlines.map((task) => (
                  <div
                    key={task._id}
                    className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 flex items-center justify-between"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate">
                        {task.title}
                      </p>
                      <span className="text-[10px] text-gray-400 block truncate">
                        {task.project?.name || 'Project'}
                      </span>
                    </div>

                    <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 shrink-0">
                      {new Date(task.dueDate).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onSubmit={handleCreateProject}
        onClose={() => setIsProjectModalOpen(false)}
      />

      <AddMemberModal
        isOpen={isMemberModalOpen}
        project={selectedProject}
        onAddMember={handleAddMember}
        onClose={() => setIsMemberModalOpen(false)}
      />
    </div>
  );
};

export default Dashboard;
