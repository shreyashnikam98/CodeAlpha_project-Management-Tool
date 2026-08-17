import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Kanban, Users, UserPlus, MoreVertical, Edit3, Trash2, Calendar } from 'lucide-react';
import UserAvatar from './UserAvatar';

export const ProjectCard = ({ project, onEdit, onDelete, onAddMember }) => {
  const { user } = useAuth();
  const [showMenu, setShowMenu] = React.useState(false);

  const isOwner =
    project.owner?._id === user?._id || project.owner === user?._id;

  const memberList = project.members || [];
  const displayMembers = memberList.slice(0, 4);
  const extraMembersCount = Math.max(0, memberList.length - 4);

  return (
    <div className="glass-card rounded-2xl p-6 relative flex flex-col justify-between group hover:border-indigo-500/40 hover:shadow-indigo-500/5 transition-all">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <Link
            to={`/projects/${project._id}/board`}
            className="group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors"
          >
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 line-clamp-1">
              {project.name}
            </h3>
          </Link>

          {/* Action Menu dropdown */}
          <div className="relative shrink-0">
            <button
              onClick={() => setShowMenu((prev) => !prev)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <div
                className="absolute right-0 mt-1 w-44 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl z-20 py-1 text-xs"
                onMouseLeave={() => setShowMenu(false)}
              >
                {isOwner && onEdit && (
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onEdit(project);
                    }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Project
                  </button>
                )}

                {isOwner && onAddMember && (
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onAddMember(project);
                    }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Add Team Member
                  </button>
                )}

                {isOwner && onDelete && (
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onDelete(project);
                    }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Project
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-4 h-8">
          {project.description || 'No description provided.'}
        </p>
      </div>

      {/* Footer Details */}
      <div className="pt-4 border-t border-gray-100 dark:border-gray-800/80 space-y-4">
        {/* Member Avatars */}
        <div className="flex items-center justify-between">
          <div className="flex items-center -space-x-2">
            {displayMembers.map((m, idx) => (
              <UserAvatar key={m.user?._id || idx} user={m.user} size="sm" />
            ))}
            {extraMembersCount > 0 && (
              <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-bold text-xs flex items-center justify-center border-2 border-white dark:border-gray-900">
                +{extraMembersCount}
              </div>
            )}
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            {isOwner ? 'Owner' : 'Member'}
          </span>
        </div>

        {/* Buttons to Board or Project Details */}
        <div className="flex items-center gap-2">
          <Link
            to={`/projects/${project._id}/board`}
            className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-all active:scale-95"
          >
            <Kanban className="w-3.5 h-3.5" />
            Kanban Board
          </Link>
          <Link
            to={`/projects/${project._id}`}
            className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-medium transition-colors"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
