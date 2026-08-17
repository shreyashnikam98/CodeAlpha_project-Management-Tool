const Project = require('../models/Project');

const isProjectMember = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.params.id || req.body.project;
    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: 'Project ID is required for access check',
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const userIdStr = req.user._id.toString();
    const isOwner = project.owner.toString() === userIdStr;
    const isMember = project.members.some(
      (m) => m.user.toString() === userIdStr
    );

    if (!isOwner && !isMember) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not a member of this project',
      });
    }

    req.project = project;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const isProjectOwner = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.params.id || req.body.project;
    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: 'Project ID is required for authorization check',
      });
    }

    const project = req.project || (await Project.findById(projectId));
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Action prohibited: Only the project owner can perform this task',
      });
    }

    req.project = project;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { isProjectMember, isProjectOwner };
