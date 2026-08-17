const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket Connected: ${socket.id}`);

    // Join user-specific notification room
    socket.on('joinUser', (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
        console.log(`Socket ${socket.id} joined user room: user:${userId}`);
      }
    });

    // Join project room for real-time Kanban board updates
    socket.on('joinProject', (projectId) => {
      if (projectId) {
        socket.join(`project:${projectId}`);
        console.log(`Socket ${socket.id} joined project room: project:${projectId}`);
      }
    });

    // Leave project room
    socket.on('leaveProject', (projectId) => {
      if (projectId) {
        socket.leave(`project:${projectId}`);
        console.log(`Socket ${socket.id} left project room: project:${projectId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket Disconnected: ${socket.id}`);
    });
  });
};

module.exports = initSocket;
