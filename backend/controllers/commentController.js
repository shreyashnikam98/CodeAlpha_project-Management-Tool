const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');

// @desc    Add comment to task
// @route   POST /api/comments
// @access  Private
const addComment = async (req, res) => {
  try {
    const { taskId, text } = req.body;

    if (!taskId || !text) {
      return res.status(400).json({
        success: false,
        message: 'Task ID and comment text are required',
      });
    }

    const task = await Task.findById(taskId).populate('project');
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const comment = await Comment.create({
      task: taskId,
      user: req.user._id,
      text,
    });

    const populatedComment = await Comment.findById(comment._id).populate(
      'user',
      'name email avatar'
    );

    // Activity log
    await Activity.create({
      project: task.project._id,
      user: req.user._id,
      action: 'ADDED_COMMENT',
      details: `commented on task "${task.title}"`,
      task: task._id,
    });

    // Notify task assignee if different
    if (task.assignedTo && task.assignedTo.toString() !== req.user._id.toString()) {
      const notif = await Notification.create({
        user: task.assignedTo,
        sender: req.user._id,
        message: `${req.user.name} commented on "${task.title}"`,
        type: 'COMMENT_ADDED',
        relatedProject: task.project._id,
        relatedTask: task._id,
      });

      if (req.io) {
        req.io.to(`user:${task.assignedTo}`).emit('notificationCreated', notif);
      }
    }

    // Real-time broadcast to project room
    if (req.io) {
      req.io.to(`project:${task.project._id}`).emit('commentAdded', {
        taskId,
        comment: populatedComment,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: populatedComment,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all comments for a task
// @route   GET /api/comments/task/:taskId
// @access  Private
const getTaskComments = async (req, res) => {
  try {
    const { taskId } = req.params;

    const comments = await Comment.find({ task: taskId })
      .populate('user', 'name email avatar')
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      message: 'Comments retrieved',
      data: comments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update comment
// @route   PUT /api/comments/:id
// @access  Private
const updateComment = async (req, res) => {
  try {
    const { text } = req.body;
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the comment author can edit this comment',
      });
    }

    if (text) comment.text = text;
    await comment.save();

    const populatedComment = await Comment.findById(comment._id).populate(
      'user',
      'name email avatar'
    );

    const task = await Task.findById(comment.task);

    if (req.io && task) {
      req.io.to(`project:${task.project}`).emit('commentUpdated', {
        taskId: task._id,
        comment: populatedComment,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Comment updated successfully',
      data: populatedComment,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    const task = await Task.findById(comment.task).populate('project');
    const isCommentAuthor = comment.user.toString() === req.user._id.toString();
    const isProjectOwner =
      task && task.project && task.project.owner.toString() === req.user._id.toString();

    if (!isCommentAuthor && !isProjectOwner) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment',
      });
    }

    await Comment.findByIdAndDelete(comment._id);

    if (req.io && task) {
      req.io.to(`project:${task.project._id}`).emit('commentDeleted', {
        taskId: task._id,
        commentId: comment._id,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
      data: { id: comment._id },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addComment,
  getTaskComments,
  updateComment,
  deleteComment,
};
