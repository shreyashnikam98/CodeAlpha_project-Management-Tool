const Task = require('../models/Task');
const Project = require('../models/Project');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, project, assignedTo, priority, status, dueDate } = req.body;

    if (!title || !project) {
      return res.status(400).json({
        success: false,
        message: 'Task title and project ID are required',
      });
    }

    // Verify project exists and user is member
    const projectDoc = await Project.findById(project);
    if (!projectDoc) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const userIdStr = req.user._id.toString();
    const isMember =
      projectDoc.owner.toString() === userIdStr ||
      projectDoc.members.some((m) => m.user.toString() === userIdStr);

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'You must be a member of this project to create tasks',
      });
    }

    const task = await Task.create({
      title,
      description: description || '',
      project,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      priority: priority || 'MEDIUM',
      status: status || 'TODO',
      dueDate: dueDate || null,
    });

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name');

    // Notify assigned user if different from creator
    if (assignedTo && assignedTo.toString() !== userIdStr) {
      const notif = await Notification.create({
        user: assignedTo,
        sender: req.user._id,
        message: `${req.user.name} assigned you a new task: "${title}"`,
        type: 'TASK_ASSIGNED',
        relatedProject: project,
        relatedTask: task._id,
      });

      if (req.io) {
        req.io.to(`user:${assignedTo}`).emit('notificationCreated', notif);
      }
    }

    // Log Activity
    await Activity.create({
      project,
      user: req.user._id,
      action: 'CREATED_TASK',
      details: `created task "${title}"`,
      task: task._id,
    });

    // Real-time broadcast to project room
    if (req.io) {
      req.io.to(`project:${project}`).emit('taskCreated', populatedTask);
    }

    return res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: populatedTask,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all tasks for a project with search & filter
// @route   GET /api/tasks/project/:projectId
// @access  Private
const getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { search, status, priority, assignedTo } = req.query;

    const query = { project: projectId };

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }
    if (status) {
      query.status = status;
    }
    if (priority) {
      query.priority = priority;
    }
    if (assignedTo) {
      query.assignedTo = assignedTo;
    }

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ order: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Project tasks retrieved',
      data: tasks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get tasks assigned to current user across all projects
// @route   GET /api/tasks/my-tasks
// @access  Private
const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .populate('project', 'name')
      .populate('createdBy', 'name email avatar')
      .sort({ dueDate: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'My tasks retrieved',
      data: tasks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single task details
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name owner members');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Task details retrieved',
      data: task,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update task details
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const { title, description, assignedTo, priority, status, dueDate } = req.body;
    const oldAssignee = task.assignedTo ? task.assignedTo.toString() : null;

    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (assignedTo !== undefined) task.assignedTo = assignedTo || null;
    if (priority) task.priority = priority;
    if (status) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate || null;

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name');

    const newAssigneeStr = assignedTo ? assignedTo.toString() : null;
    if (newAssigneeStr && newAssigneeStr !== oldAssignee && newAssigneeStr !== req.user._id.toString()) {
      const notif = await Notification.create({
        user: newAssigneeStr,
        sender: req.user._id,
        message: `${req.user.name} assigned you task: "${task.title}"`,
        type: 'TASK_ASSIGNED',
        relatedProject: task.project._id,
        relatedTask: task._id,
      });

      if (req.io) {
        req.io.to(`user:${newAssigneeStr}`).emit('notificationCreated', notif);
      }
    }

    // Activity log
    await Activity.create({
      project: task.project._id,
      user: req.user._id,
      action: 'UPDATED_TASK',
      details: `updated task "${task.title}"`,
      task: task._id,
    });

    if (req.io) {
      req.io.to(`project:${task.project._id}`).emit('taskUpdated', populatedTask);
    }

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: populatedTask,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const projectId = task.project;

    await Comment.deleteMany({ task: task._id });
    await Notification.deleteMany({ relatedTask: task._id });
    await Task.findByIdAndDelete(task._id);

    await Activity.create({
      project: projectId,
      user: req.user._id,
      action: 'DELETED_TASK',
      details: `deleted task "${task.title}"`,
    });

    if (req.io) {
      req.io.to(`project:${projectId}`).emit('taskDeleted', { taskId: task._id, projectId });
    }

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: { id: task._id },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update task status (drag & drop)
// @route   PUT /api/tasks/:id/status
// @access  Private
const updateTaskStatus = async (req, res) => {
  try {
    const { status, order } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const oldStatus = task.status;
    if (status) task.status = status;
    if (order !== undefined) task.order = order;

    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name');

    // Notify assignee if status moved to DONE or moved by someone else
    if (oldStatus !== status) {
      await Activity.create({
        project: task.project._id,
        user: req.user._id,
        action: 'MOVED_TASK',
        details: `moved "${task.title}" from ${oldStatus.replace('_', ' ')} to ${status.replace('_', ' ')}`,
        task: task._id,
      });

      if (task.assignedTo && task.assignedTo._id.toString() !== req.user._id.toString()) {
        const notif = await Notification.create({
          user: task.assignedTo._id,
          sender: req.user._id,
          message: `${req.user.name} moved "${task.title}" to ${status.replace('_', ' ')}`,
          type: 'TASK_MOVED',
          relatedProject: task.project._id,
          relatedTask: task._id,
        });

        if (req.io) {
          req.io.to(`user:${task.assignedTo._id}`).emit('notificationCreated', notif);
        }
      }
    }

    if (req.io) {
      req.io.to(`project:${task.project._id}`).emit('taskMoved', populatedTask);
    }

    return res.status(200).json({
      success: true,
      message: 'Task status updated',
      data: populatedTask,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Assign task to user
// @route   PUT /api/tasks/:id/assign
// @access  Private
const assignTask = async (req, res) => {
  try {
    const { assignedTo } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    task.assignedTo = assignedTo || null;
    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name');

    if (assignedTo && assignedTo.toString() !== req.user._id.toString()) {
      const notif = await Notification.create({
        user: assignedTo,
        sender: req.user._id,
        message: `${req.user.name} assigned you to "${task.title}"`,
        type: 'TASK_ASSIGNED',
        relatedProject: task.project._id,
        relatedTask: task._id,
      });

      if (req.io) {
        req.io.to(`user:${assignedTo}`).emit('notificationCreated', notif);
      }
    }

    if (req.io) {
      req.io.to(`project:${task.project._id}`).emit('taskUpdated', populatedTask);
    }

    return res.status(200).json({
      success: true,
      message: 'Task assignment updated',
      data: populatedTask,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createTask,
  getTasksByProject,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
  assignTask,
};
