import React, { useState, useEffect } from 'react';
import { projectService } from '../services/projectService';
import { Plus, Search, FolderKanban } from 'lucide-react';
import ProjectCard from '../components/ProjectCard';
import ProjectModal from '../components/ProjectModal';
import AddMemberModal from '../components/AddMemberModal';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { useToast } from '../context/ToastContext';

export const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);
  const [projectToAddMember, setProjectToAddMember] = useState(null);
  const [projectToDelete, setProjectToDelete] = useState(null);

  const toast = useToast();

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await projectService.getProjects();
      if (res.success) {
        setProjects(res.data);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateOrUpdateProject = async (formData) => {
    try {
      if (projectToEdit) {
        const res = await projectService.updateProject(projectToEdit._id, formData);
        if (res.success) {
          toast.success('Project updated');
          setProjectToEdit(null);
          fetchProjects();
        }
      } else {
        const res = await projectService.createProject(formData);
        if (res.success) {
          toast.success('Project created');
          setIsCreateModalOpen(false);
          fetchProjects();
        }
      }
    } catch (error) {
      toast.error(error.message || 'Action failed');
    }
  };

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;
    try {
      const res = await projectService.deleteProject(projectToDelete._id);
      if (res.success) {
        toast.success('Project deleted');
        setProjectToDelete(null);
        fetchProjects();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to delete project');
    }
  };

  const handleAddMember = async (memberData) => {
    if (!projectToAddMember) return;
    try {
      const res = await projectService.addMember(projectToAddMember._id, memberData);
      if (res.success) {
        toast.success('Member added successfully');
        setProjectToAddMember(null);
        fetchProjects();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to add member');
    }
  };

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            My Projects
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Manage your project workspaces and team collaborations.
          </p>
        </div>

        <button
          onClick={() => {
            setProjectToEdit(null);
            setIsCreateModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-lg shadow-indigo-500/20 active:scale-95 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          Create Project
        </button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-xs font-medium text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        />
      </div>

      {/* Projects Grid */}
      {loading ? (
        <LoadingSpinner size="lg" text="Loading projects..." />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={search ? 'No matching projects found' : 'No projects yet'}
          description={
            search
              ? 'Try searching for another keyword.'
              : 'Create your first project to start collaborating with your team.'
          }
          actionLabel={search ? null : 'Create Project'}
          onAction={() => setIsCreateModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              onEdit={(p) => setProjectToEdit(p)}
              onDelete={(p) => setProjectToDelete(p)}
              onAddMember={(p) => setProjectToAddMember(p)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <ProjectModal
        isOpen={isCreateModalOpen || !!projectToEdit}
        projectToEdit={projectToEdit}
        onSubmit={handleCreateOrUpdateProject}
        onClose={() => {
          setIsCreateModalOpen(false);
          setProjectToEdit(null);
        }}
      />

      <AddMemberModal
        isOpen={!!projectToAddMember}
        project={projectToAddMember}
        onAddMember={handleAddMember}
        onClose={() => setProjectToAddMember(null)}
      />

      <ConfirmDialog
        isOpen={!!projectToDelete}
        title="Delete Project"
        message={`Are you sure you want to delete "${projectToDelete?.name}"? All tasks, comments, and activities will be permanently deleted.`}
        confirmText="Delete Project"
        onConfirm={handleDeleteProject}
        onCancel={() => setProjectToDelete(null)}
      />
    </div>
  );
};

export default Projects;
