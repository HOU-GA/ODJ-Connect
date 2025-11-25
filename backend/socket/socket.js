/********************Code Finis jusqua 18-11-2025********************** */
// socket/socket.js
/*const socketIO = require('socket.io');

let io; // Variable globale pour accéder à io depuis les contrôleurs

const configureSocket = (server) => {
  const allowedOrigins = process.env.ALLOWED_ORIGINS 
    ? process.env.ALLOWED_ORIGINS.split(',') 
    : [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://172.19.0.23:3000",      // VOTRE IP FRONTEND
        "http://10.2.49.216:3000",      // AUTRE IP RÉSEAU LOCAL
        "http://127.15.25.123:3000",    // EXISTANT
        "http://10.3.55.125:3000",      // EXISTANT
        "http://192.168.1.100:3000",    // IP RÉSEAU LOCAL TYPICAL
        "http://192.168.0.100:3000"     // AUTRE RÉSEAU LOCAL
      ];

  io = socketIO(server, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  // Stocker io globalement pour l'utiliser dans les contrôleurs
  global.io = io;

  console.log('🟢 Socket.IO server initialized');
  console.log('🌐 Réseaux autorisés:', allowedOrigins);

  // Middleware d'authentification Socket
  io.use(require('../middleware/socketAuth'));

  io.on('connection', (socket) => {
    console.log('✅ User connected via socket:', socket.userId, '| IP:', socket.handshake.address);
    
    // Rejoindre les rooms principales
    socket.join(`user_${socket.userId}`);
    socket.join(`notifications_${socket.userId}`);
    
    console.log(`✅ User ${socket.userId} joined personal rooms`);
    
    // Gestionnaires d'événements
    require('./messageHandlers')(io, socket);
    require('./notificationHandlers')(io, socket);
    
    // Rejoindre une conversation spécifique
    socket.on('join_conversation', (conversationId) => {
      socket.join(`conversation_${conversationId}`);
      console.log(`✅ User ${socket.userId} joined conversation ${conversationId}`);
    });
    
    // Quitter une conversation
    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conversation_${conversationId}`);
      console.log(`✅ User ${socket.userId} left conversation ${conversationId}`);
    });
    
    // Rejoindre plusieurs conversations
    socket.on('join_conversations', (conversationIds) => {
      conversationIds.forEach(conversationId => {
        socket.join(`conversation_${conversationId}`);
      });
      console.log(`✅ User ${socket.userId} joined ${conversationIds.length} conversations`);
    });
    
    // Gestion de la déconnexion
    socket.on('disconnect', (reason) => {
      console.log('❌ User disconnected:', socket.userId, 'Reason:', reason);
    });
    
    // Gestion des erreurs
    socket.on('error', (error) => {
      console.error('❌ Socket error for user', socket.userId, ':', error);
    });
  });

  return io;
};

module.exports = configureSocket;
*/

/**************************************************** */

// socket/socket.js
const socketIO = require('socket.io');

let io; // Variable globale pour accéder à io depuis les contrôleurs

const configureSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  // Stocker io globalement pour l'utiliser dans les contrôleurs
  global.io = io;

  console.log('🟢 Socket.IO server initialized');

  // Middleware d'authentification Socket
  io.use(require('../middleware/socketAuth'));

  io.on('connection', (socket) => {
    console.log('✅ User connected via socket:', socket.userId);
    
    // Rejoindre les rooms principales
    socket.join(`user_${socket.userId}`);
    socket.join(`notifications_${socket.userId}`);
    
    console.log(`✅ User ${socket.userId} joined personal rooms`);
    
    // Gestionnaires d'événements
    require('./messageHandlers')(io, socket);
    require('./notificationHandlers')(io, socket);
    
    // Rejoindre une conversation spécifique
    socket.on('join_conversation', (conversationId) => {
      socket.join(`conversation_${conversationId}`);
      console.log(`✅ User ${socket.userId} joined conversation ${conversationId}`);
    });
    
    // Quitter une conversation
    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conversation_${conversationId}`);
      console.log(`✅ User ${socket.userId} left conversation ${conversationId}`);
    });
    
    // Rejoindre plusieurs conversations
    socket.on('join_conversations', (conversationIds) => {
      conversationIds.forEach(conversationId => {
        socket.join(`conversation_${conversationId}`);
      });
      console.log(`✅ User ${socket.userId} joined ${conversationIds.length} conversations`);
    });
    
    // Gestion de la déconnexion
    socket.on('disconnect', (reason) => {
      console.log('❌ User disconnected:', socket.userId, 'Reason:', reason);
    });
    
    // Gestion des erreurs
    socket.on('error', (error) => {
      console.error('❌ Socket error for user', socket.userId, ':', error);
    });
  });

  return io;
};

module.exports = configureSocket;

