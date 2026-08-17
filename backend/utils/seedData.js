const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/project_management';
    await mongoose.connect(mongoUri);
    console.log('MongoDB Connected for Seeding');
  } catch (err) {
    console.error(`MongoDB Connection Error: ${err.message}`);
    process.exit(1);
  }
};

const seedData = async () => {
  await connectDB();

  try {
    console.log('Clearing existing database collections...');
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    await Comment.deleteMany({});
    await Notification.deleteMany({});
    await Activity.deleteMany({});

    console.log('Creating sample users...');
    const user1 = await User.create({
      name: 'Rahul Sharma',
      email: 'rahul@example.com',
      password: 'password123',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Rahul',
    });

    const user2 = await User.create({
      name: 'Amit Kumar',
      email: 'amit@example.com',
      password: 'password123',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Amit',
    });

    const user3 = await User.create({
      name: 'Shreyash Nikam',
      email: 'shreyash@example.com',
      password: 'password123',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Shreyash',
    });

    console.log('Creating sample project...');
    const project = await Project.create({
      name: 'Website Development',
      description: 'Full-stack web application development including design, backend APIs, and real-time collaboration.',
      owner: user1._id,
      members: [
        { user: user1._id, role: 'OWNER' },
        { user: user2._id, role: 'MEMBER' },
        { user: user3._id, role: 'MEMBER' },
      ],
    });

    console.log('Creating sample tasks...');
    const task1 = await Task.create({
      title: 'Database Setup & Schema Design',
      description: 'Configure MongoDB Atlas and design schemas for Users, Projects, Tasks, Comments, and Notifications.',
      project: project._id,
      assignedTo: user1._id,
      createdBy: user1._id,
      status: 'DONE',
      priority: 'HIGH',
      dueDate: new Date(Date.now() + 86400000 * 2),
      order: 0,
    });

    const task2 = await Task.create({
      title: 'Implement JWT Authentication API',
      description: 'Create register, login, and current user endpoints with bcrypt password hashing and auth middleware.',
      project: project._id,
      assignedTo: user2._id,
      createdBy: user1._id,
      status: 'DONE',
      priority: 'URGENT',
      dueDate: new Date(Date.now() + 86400000 * 3),
      order: 1,
    });

    const task3 = await Task.create({
      title: 'Kanban Board Drag and Drop UI',
      description: 'Integrate @dnd-kit to enable drag-and-drop task movement across TODO, IN PROGRESS, REVIEW, and DONE columns.',
      project: project._id,
      assignedTo: user3._id,
      createdBy: user1._id,
      status: 'IN_PROGRESS',
      priority: 'URGENT',
      dueDate: new Date(Date.now() + 86400000 * 5),
      order: 0,
    });

    const task4 = await Task.create({
      title: 'Socket.IO Real-Time Updates',
      description: 'Broadcast taskCreated, taskMoved, commentAdded, and notification events to project members without page refresh.',
      project: project._id,
      assignedTo: user1._id,
      createdBy: user2._id,
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: new Date(Date.now() + 86400000 * 6),
      order: 1,
    });

    const task5 = await Task.create({
      title: 'Dark Mode & SaaS UI Polish',
      description: 'Implement dark/light mode toggle with Tailwind CSS and sleek SaaS cards, hover effects, and responsive navigation.',
      project: project._id,
      assignedTo: user2._id,
      createdBy: user1._id,
      status: 'REVIEW',
      priority: 'MEDIUM',
      dueDate: new Date(Date.now() + 86400000 * 4),
      order: 0,
    });

    const task6 = await Task.create({
      title: 'Automated Testing & End-to-End Flow Verification',
      description: 'Test complete user journey: Register -> Login -> Create Project -> Drag Tasks -> Comment -> Notifications.',
      project: project._id,
      assignedTo: user3._id,
      createdBy: user1._id,
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: new Date(Date.now() + 86400000 * 8),
      order: 0,
    });

    console.log('Creating sample comments...');
    await Comment.create({
      task: task2._id,
      user: user1._id,
      text: 'Great progress on authentication! Make sure to validate email regex properly.',
    });

    await Comment.create({
      task: task2._id,
      user: user2._id,
      text: 'Thanks Rahul! JWT tokens and bcrypt hashing are fully implemented.',
    });

    await Comment.create({
      task: task3._id,
      user: user3._id,
      text: 'Working on column drag-and-drop state persistence with @dnd-kit now.',
    });

    console.log('Creating sample activities...');
    await Activity.create({
      project: project._id,
      user: user1._id,
      action: 'CREATED_PROJECT',
      details: 'created project "Website Development"',
    });
    await Activity.create({
      project: project._id,
      user: user1._id,
      action: 'CREATED_TASK',
      details: 'created task "Kanban Board Drag and Drop UI"',
      task: task3._id,
    });
    await Activity.create({
      project: project._id,
      user: user3._id,
      action: 'MOVED_TASK',
      details: 'moved "Kanban Board Drag and Drop UI" to IN PROGRESS',
      task: task3._id,
    });
    await Activity.create({
      project: project._id,
      user: user3._id,
      action: 'ADDED_COMMENT',
      details: 'commented on task "Kanban Board Drag and Drop UI"',
      task: task3._id,
    });

    console.log('Creating sample notifications...');
    await Notification.create({
      user: user3._id,
      sender: user1._id,
      message: 'Rahul Sharma assigned you a new task: "Kanban Board Drag and Drop UI"',
      type: 'TASK_ASSIGNED',
      relatedProject: project._id,
      relatedTask: task3._id,
    });

    await Notification.create({
      user: user1._id,
      sender: user2._id,
      message: 'Amit Kumar completed "Implement JWT Authentication API"',
      type: 'TASK_MOVED',
      relatedProject: project._id,
      relatedTask: task2._id,
    });

    console.log('--- Sample Data Seeded Successfully ---');
    console.log('Demo Credentials:');
    console.log('1. User: rahul@example.com / password123');
    console.log('2. User: amit@example.com / password123');
    console.log('3. User: shreyash@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error.message);
    process.exit(1);
  }
};

seedData();
