const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const gameLogic = require('./gameLogic');

const app = express();
const server = http.createServer(app);

// Socket.io dengan konfigurasi untuk Railway
const io = socketIo(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production'
      ? [
        process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : '*',
        process.env.RAILWAY_STATIC_URL || '*'
      ]
      : "*",
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling'],
  pingTimeout: 60000,
  pingInterval: 25000,
  allowEIO3: true
});

// Middleware
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Trust proxy untuk Railway
app.set('trust proxy', 1);

// Store rooms and players
const rooms = {};
const players = {};

// Health check endpoint untuk Railway
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    activeRooms: Object.keys(rooms).length,
    activePlayers: Object.keys(players).length,
    environment: process.env.NODE_ENV || 'development',
    railway: {
      domain: process.env.RAILWAY_PUBLIC_DOMAIN || 'not set',
      staticUrl: process.env.RAILWAY_STATIC_URL || 'not set'
    }
  });
});

// Root endpoint
app.get('/', (req, res) => {
  const filePath = path.join(__dirname, 'public', 'index.html');
  res.sendFile(filePath, (err) => {
    if (err) {
      console.error('❌ Error serving index.html:', err);
      res.status(500).send(`
        <h1>❌ Error Loading Page</h1>
        <p>File path: ${filePath}</p>
        <p>Error: ${err.message}</p>
      `);
    }
  });
});

// Info endpoint
app.get('/info', (req, res) => {
  res.json({
    name: 'Math Race',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    activeRooms: Object.keys(rooms).length,
    activePlayers: Object.keys(players).length,
    uptime: process.uptime()
  });
});

// Debug endpoint - disable di production
if (process.env.NODE_ENV !== 'production') {
  app.get('/debug', (req, res) => {
    const fs = require('fs');
    const publicPath = path.join(__dirname, 'public');
    const dataPath = path.join(__dirname, 'data');

    let output = '<h1>Debug Info</h1>';
    output += `<p>Root: ${__dirname}</p>`;
    output += `<p>Public folder exists: ${fs.existsSync(publicPath)}</p>`;
    output += `<p>Data folder exists: ${fs.existsSync(dataPath)}</p>`;

    if (fs.existsSync(publicPath)) {
      output += '<h2>Files in public/:</h2><ul>';
      fs.readdirSync(publicPath, { recursive: true }).forEach(file => {
        output += `<li>${file}</li>`;
      });
      output += '</ul>';
    }

    res.send(output);
  });
}

// Socket.io Events
io.on('connection', (socket) => {
  console.log(`✅ Player connected: ${socket.id}`);

  // Join room
  socket.on('joinGame', (data) => {
    const { playerName, roomId } = data;
    console.log(`📋 joinGame event received: ${playerName}, ${roomId}`);

    // Create room jika belum ada
    if (!rooms[roomId]) {
      rooms[roomId] = {
        id: roomId,
        players: {},
        gameState: 'lobby',
        currentRound: 0,
        totalRounds: 10,
        currentQuestion: null,
        questionIndex: 0,
        questions: [],
        scores: {},
        readyPlayers: 0,
        startTime: null
      };
      console.log(`🏢 Created new room: ${roomId}`);
    }

    // Check max players
    const playerCount = Object.keys(rooms[roomId].players).length;
    if (playerCount >= 4) {
      console.log(`❌ Room ${roomId} is full`);
      socket.emit('error', { message: 'Ruangan penuh!' });
      return;
    }

    // Add player to room
    rooms[roomId].players[socket.id] = {
      id: socket.id,
      name: playerName,
      isReady: false,
      score: 0,
      answered: false,
      currentAnswer: null
    };
    players[socket.id] = { roomId, playerName };

    socket.join(roomId);
    console.log(`✅ ${playerName} joined room ${roomId}`);

    // Broadcast update to all players in room
    const playersData = rooms[roomId].players;
    console.log(`📢 Broadcasting playerJoined to room ${roomId}, players:`, Object.keys(playersData).length);

    io.to(roomId).emit('playerJoined', {
      players: playersData,
      playerCount: Object.keys(playersData).length
    });

    console.log(`🎮 ${playerName} joined room ${roomId}, total players: ${Object.keys(playersData).length}`);
  });

  // Player ready
  socket.on('playerReady', () => {
    const { roomId } = players[socket.id];
    if (!rooms[roomId]) return;

    rooms[roomId].players[socket.id].isReady = true;
    const allReady = Object.values(rooms[roomId].players).every(p => p.isReady);

    io.to(roomId).emit('readyStatusUpdate', {
      players: rooms[roomId].players,
      canStart: allReady && Object.keys(rooms[roomId].players).length >= 2
    });

    if (allReady && Object.keys(rooms[roomId].players).length >= 2) {
      setTimeout(() => startGame(roomId), 1000);
    }
  });

  // Submit answer
  socket.on('submitAnswer', (data) => {
    const { answer } = data;
    const { roomId } = players[socket.id];
    if (!rooms[roomId]) return;

    const room = rooms[roomId];
    const player = room.players[socket.id];

    if (player.answered) return;

    player.answered = true;
    player.currentAnswer = answer;

    const isCorrect = answer === room.currentQuestion.correctAnswer;
    const timeRemaining = Math.max(0, 30 - Math.floor((Date.now() - room.startTime) / 1000));
    const points = isCorrect ? Math.max(5, 30 - (30 - timeRemaining)) * 10 : 0;

    player.score += points;
    room.scores[socket.id] = player.score;

    socket.emit('answerResult', {
      isCorrect,
      points,
      correctAnswer: room.currentQuestion.correctAnswer,
      yourAnswer: answer
    });

    io.to(roomId).emit('scoresUpdate', {
      scores: room.scores,
      playerAnswered: {
        playerId: socket.id,
        playerName: player.name,
        isCorrect
      }
    });

    const allAnswered = Object.values(room.players).every(p => p.answered);
    if (allAnswered) {
      room.questionIndex++;
      if (room.questionIndex < room.questions.length) {
        setTimeout(() => nextQuestion(roomId), 3000);
      } else {
        setTimeout(() => endGame(roomId), 3000);
      }
    }
  });

  // Leave game
  socket.on('leaveGame', () => {
    const playerData = players[socket.id];
    if (!playerData) return;

    const { roomId } = playerData;
    if (!rooms[roomId]) return;

    const playerName = rooms[roomId].players[socket.id]?.name;
    delete rooms[roomId].players[socket.id];
    delete players[socket.id];

    io.to(roomId).emit('playerLeft', {
      playerName,
      remainingPlayers: Object.keys(rooms[roomId].players).length
    });

    if (Object.keys(rooms[roomId].players).length === 0) {
      delete rooms[roomId];
    }

    socket.leave(roomId);
    console.log(`❌ ${playerName} left room ${roomId}`);
  });

  // Disconnect
  socket.on('disconnect', () => {
    const playerData = players[socket.id];
    if (!playerData) {
      console.log(`❌ Player disconnected: ${socket.id}`);
      return;
    }

    const { roomId } = playerData;
    if (!rooms[roomId]) return;

    const playerName = rooms[roomId].players[socket.id]?.name;
    delete rooms[roomId].players[socket.id];
    delete players[socket.id];

    io.to(roomId).emit('playerLeft', {
      playerName,
      remainingPlayers: Object.keys(rooms[roomId].players).length
    });

    if (Object.keys(rooms[roomId].players).length === 0) {
      delete rooms[roomId];
    }

    console.log(`❌ ${playerName} disconnected from ${roomId}`);
  });
});

// Game Logic Functions
function startGame(roomId) {
  const room = rooms[roomId];
  if (!room) return;

  console.log(`🎮 Game starting in room ${roomId}`);

  room.gameState = 'playing';
  room.currentRound = 1;
  room.questions = gameLogic.getRandomQuestions(room.currentRound);
  room.questionIndex = 0;

  Object.values(room.players).forEach(p => p.isReady = false);

  io.to(roomId).emit('gameStarting', {
    message: 'Game dimulai dalam 3 detik...',
    totalRounds: room.totalRounds
  });

  setTimeout(() => nextQuestion(roomId), 3000);
}

function nextQuestion(roomId) {
  const room = rooms[roomId];
  if (!room || room.questionIndex >= room.questions.length) return;

  room.currentRound = room.questionIndex + 1;
  room.currentQuestion = room.questions[room.questionIndex];
  room.startTime = Date.now();

  Object.values(room.players).forEach(p => p.answered = false);

  io.to(roomId).emit('questionShow', {
    round: room.currentRound,
    totalRounds: room.totalRounds,
    question: room.currentQuestion.question,
    options: room.currentQuestion.options,
    difficulty: room.currentQuestion.difficulty,
    serverTime: room.startTime
  });

  setTimeout(() => {
    if (room.questionIndex === room.currentQuestion.id) {
      room.questionIndex++;
      if (room.questionIndex < room.questions.length) {
        nextQuestion(roomId);
      } else {
        endGame(roomId);
      }
    }
  }, 30000);
}

function endGame(roomId) {
  const room = rooms[roomId];
  if (!room) return;

  room.gameState = 'completed';

  const ranked = Object.values(room.players)
    .sort((a, b) => b.score - a.score)
    .map((p, index) => ({
      rank: index + 1,
      ...p
    }));

  console.log(`🏆 Game completed in room ${roomId}`);

  io.to(roomId).emit('gameComplete', {
    finalResults: ranked,
    message: 'Game selesai!'
  });
}

// Start server
const PORT = process.env.PORT || 8000;
const HOST = '0.0.0.0';

server.listen(PORT, HOST, () => {
  console.log(`🚀 Math Race server running on ${HOST}:${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🎮 Server ready to accept connections...`);

  if (process.env.RAILWAY_PUBLIC_DOMAIN) {
    console.log(`🔗 Public URL: https://${process.env.RAILWAY_PUBLIC_DOMAIN}`);
  }
  if (process.env.RAILWAY_STATIC_URL) {
    console.log(`🔗 Static URL: ${process.env.RAILWAY_STATIC_URL}`);
  }
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} already in use!`);
    console.log(`💡 Try another port: PORT=9000 npm start`);
    process.exit(1);
  } else {
    console.error('❌ Server error:', err);
    throw err;
  }
});