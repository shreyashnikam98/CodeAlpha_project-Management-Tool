const Project = require('../models/Project');
const User = require('../models/User');
const Task = require('../models/Task');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');

// @desc    Create new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Project name is required',
      });
    }

    const project = await Project.create({
      name,
      description: description || '',
      owner: req.user._id,
      members: [
        {
          user: req.user._id,
          role: 'OWNER',
        },
      ],
    });

    const populatedProject = await Project.findById(project._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    // Create activity
    await Activity.create({
      project: project._id,
      user: req.user._id,
      action: 'CREATED_PROJECT',
      details: `created project "${name}"`,
    });

    return res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: populatedProject,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all projects for logged-in user
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id },
      ],
    })
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Projects retrieved',
      data: projects,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Check membership
    const userIdStr = req.user._id.toString();
    const isMember =
      project.owner._id.toString() === userIdStr ||
      project.members.some((m) => m.user._id.toString() === userIdStr);

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not a member of this project',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Project details retrieved',
      data: project,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Owner/Admin)
const updateProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only project owner can update project details',
      });
    }

    if (name) project.name = name;
    if (description !== undefined) project.description = description;

    const updatedProject = await project.save();

    const populatedProject = await Project.findById(updatedProject._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    // Create activity
    await Activity.create({
      project: project._id,
      user: req.user._id,
      action: 'UPDATED_PROJECT',
      details: `updated project details`,
    });

    // Real-time broadcast
    if (req.io) {
      req.io.to(`project:${project._id}`).emit('projectUpdated', populatedProject);
    }

    return res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: populatedProject,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Owner)
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only project owner can delete project',
      });
    }

    // Clean up related tasks & comments & activities
    const tasks = await Task.find({ project: project._id });
    const taskIds = tasks.map((t) => t._id);

    await Comment.deleteMany({ task: { $in: taskIds } });
    await Task.deleteMany({ project: project._id });
    await Activity.deleteMany({ project: project._id });
    await Notification.deleteMany({ relatedProject: project._id });
    await Project.findByIdAndDelete(project._id);

    // Real-time broadcast
    if (req.io) {
      req.io.to(`project:${project._id}`).emit('projectDeleted', { projectId: project._id });
    }

    return res.status(200).json({
      success: true,
      message: 'Project and all related data deleted successfully',
      data: { id: project._id },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private (Owner)
const addMember = async (req, res) => {
  try {
    const { email, userId } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only project owner can add team members',
      });
    }

    let targetUser;
    if (userId) {
      targetUser = await User.findById(userId);
    } else if (email) {
      targetUser = await User.findOne({ email: email.toLowerCase() });
    }

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User with this email/ID not found',
      });
    }

    const alreadyMember = project.members.some(
      (m) => m.user.toString() === targetUser._id.toString()
    );

    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: 'User is already a member of this project',
      });
    }

    project.members.push({ user: targetUser._id, role: 'MEMBER' });
    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    // Create Notification
    const notif = await Notification.create({
      user: targetUser._id,
      sender: req.user._id,
      message: `${req.user.name} added you to project "${project.name}"`,
      type: 'MEMBER_ADDED',
      relatedProject: project._id,
    });

    // Create Activity
    await Activity.create({
      project: project._id,
      user: req.user._id,
      action: 'ADDED_MEMBER',
      details: `added ${targetUser.name} to the project`,
    });

    // Real-time broadcast
    if (req.io) {
      req.io.to(`project:${project._id}`).emit('memberAdded', populatedProject);
      req.io.to(`user:${targetUser._id}`).emit('notificationCreated', notif);
    }

    return res.status(200).json({
      success: true,
      message: 'Member added successfully',
      data: populatedProject,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private (Owner)
const removeMember = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only project owner can remove members',
      });
    }

    if (project.owner.toString() === userId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove the project owner',
      });
    }

    const memberUser = await User.findById(userId);

    project.members = project.members.filter(
      (m) => m.user.toString() !== userId
    );
    await project.save();

    // Reassign tasks assigned to removed user back to unassigned
    await Task.updateMany(
      { project: project._id, assignedTo: userId },
      { assignedTo: null }
    );

    const populatedProject = await Project.findById(project._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    // Create Activity
    await Activity.create({
      project: project._id,
      user: req.user._id,
      action: 'REMOVED_MEMBER',
      details: `removed ${memberUser ? memberUser.name : 'a member'} from project`,
    });

    // Real-time broadcast
    if (req.io) {
      req.io.to(`project:${project._id}`).emit('memberRemoved', populatedProject);
    }

    return res.status(200).json({
      success: true,
      message: 'Member removed successfully',
      data: populatedProject,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get project activity history
// @route   GET /api/projects/:id/activities
// @access  Private
const getProjectActivities = async (req, res) => {
  try {
    const activities = await Activity.find({ project: req.params.id })
      .populate('user', 'name email avatar')
      .populate('task', 'title')
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      message: 'Project activities retrieved',
      data: activities,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  getProjectActivities,
};
