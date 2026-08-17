import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Kanban,
  Users,
  UserPlus,
  Activity as ActivityIcon,
  Trash2,
  Calendar,
  ShieldAlert,
} from 'lucide-react';
import UserAvatar from '../components/UserAvatar';
import AddMemberModal from '../components/AddMemberModal';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';

export const ProjectDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const [projRes, actRes] = await Promise.all([
        projectService.getProjectById(id),
        projectService.getActivities(id),
      ]);

      if (projRes.success) setProject(projRes.data);
      if (actRes.success) setActivities(actRes.data);
    } catch (error) {
      toast.error(error.message || 'Failed to load project details');
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleAddMember = async (memberData) => {
    try {
      const res = await projectService.addMember(id, memberData);
      if (res.success) {
        toast.success('Member added successfully');
        setIsAddMemberOpen(false);
        fetchDetails();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async () => {
    if (!memberToRemove) return;
    try {
      const res = await projectService.removeMember(id, memberToRemove._id);
      if (res.success) {
        toast.success('Member removed');
        setMemberToRemove(null);
        fetchDetails();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to remove member');
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading project details..." />;
  }

  if (!project) return null;

  const isOwner = project.owner?._id === user?._id;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Banner Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {isOwner ? 'Project Owner' : 'Team Member'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              {project.name}
            </h1>
          </div>

          <Link
            to={`/projects/${id}/board`}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-500/20 active:scale-95 transition-all shrink-0"
          >
            <Kanban className="w-5 h-5" />
            Open Kanban Board
          </Link>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-300 max-w-3xl leading-relaxed">
          {project.description || 'No description provided for this project.'}
        </p>

        <div className="pt-4 border-t border-gray-200/60 dark:border-gray-800/60 flex flex-wrap items-center gap-6 text-xs text-gray-500 dark:text-gray-400 font-medium">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-700 dark:text-gray-300">Owner:</span>
            <UserAvatar user={project.owner} size="xs" />
            <span>{project.owner?.name}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span>
              Created on{' '}
              {new Date(project.createdAt).toLocaleDateString(undefined, {
                dateStyle: 'medium',
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Team Members & Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (1/3): Team Members */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" />
              Team Members ({project.members?.length || 0})
            </h2>

            {isOwner && (
              <button
                onClick={() => setIsAddMemberOpen(true)}
                className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors text-xs font-bold flex items-center gap-1"
              >
                <UserPlus className="w-4 h-4" />
                Add Member
              </button>
            )}
          </div>

          <div className="glass-card rounded-2xl p-4 divide-y divide-gray-100 dark:divide-gray-800">
            {project.members?.map((m) => {
              const memUser = m.user;
              const isMemOwner = memUser._id === project.owner?._id;

              return (
                <div
                  key={memUser._id}
                  className="py-3 flex items-center justify-between gap-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar user={memUser} size="md" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate">
                        {memUser.name}
                      </p>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                        {memUser.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isMemOwner
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                      }`}
                    >
                      {isMemOwner ? 'Owner' : 'Member'}
                    </span>

                    {isOwner && !isMemOwner && (
                      <button
                        onClick={() => setMemberToRemove(memUser)}
                        className="p-1 text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 rounded transition-colors"
                        title="Remove member"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (2/3): Activity History */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ActivityIcon className="w-5 h-5 text-indigo-500" />
            Activity Timeline
          </h2>

          <div className="glass-card rounded-2xl p-5">
            {activities.length === 0 ? (
              <p className="text-xs text-gray-400 py-8 text-center">
                No activity recorded yet for this project.
              </p>
            ) : (
              <div className="space-y-4 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200 dark:before:bg-gray-800">
                {activities.map((act) => (
                  <div key={act._id} className="relative pl-8 flex items-start gap-3">
                    <div className="absolute left-2.5 top-1 -translate-x-1/2 w-3 h-3 rounded-full bg-indigo-500 ring-4 ring-white dark:ring-gray-900"></div>

                    <UserAvatar user={act.user} size="xs" />

                    <div className="flex-1 text-xs">
                      <p className="text-gray-800 dark:text-gray-200">
                        <span className="font-bold text-gray-900 dark:text-white">
                          {act.user?.name || 'User'}
                        </span>{' '}
                        {act.details}
                      </p>
                      <span className="text-[10px] text-gray-400 mt-0.5 block">
                        {new Date(act.createdAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <AddMemberModal
        isOpen={isAddMemberOpen}
        project={project}
        onAddMember={handleAddMember}
        onClose={() => setIsAddMemberOpen(false)}
      />

      <ConfirmDialog
        isOpen={!!memberToRemove}
        title="Remove Member"
        message={`Are you sure you want to remove ${memberToRemove?.name} from this project?`}
        confirmText="Remove Member"
        onConfirm={handleRemoveMember}
        onCancel={() => setMemberToRemove(null)}
      />
    </div>
  );
};

export default ProjectDetails;
