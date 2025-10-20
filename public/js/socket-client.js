// ===== SOCKET.IO CLIENT HANDLER =====
class SocketClient {
  constructor() {
    this.socket = null;
    this.listeners = {};
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  // Connect to server
  connect() {
    return new Promise((resolve, reject) => {
      if (this.socket && this.socket.connected) {
        console.log('✓ Already connected');
        resolve();
        return;
      }

      // Initialize socket connection
      this.socket = io({
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: this.maxReconnectAttempts,
        timeout: 10000
      });

      // Connection success
      this.socket.on('connect', () => {
        console.log('✓ Connected to server:', this.socket.id);
        this.reconnectAttempts = 0;
        resolve();
      });

      // Connection error
      this.socket.on('connect_error', (error) => {
        console.error('✕ Connection error:', error.message);
        this.reconnectAttempts++;

        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          reject(new Error('Gagal terhubung ke server setelah beberapa percobaan'));
        }
      });

      // Disconnection
      this.socket.on('disconnect', (reason) => {
        console.log('✕ Disconnected from server:', reason);

        if (reason === 'io server disconnect') {
          // Server disconnected, reconnect manually
          this.socket.connect();
        }
      });

      // Reconnection attempt
      this.socket.on('reconnect_attempt', (attemptNumber) => {
        console.log(`🔄 Reconnection attempt ${attemptNumber}...`);
      });

      // Reconnection success
      this.socket.on('reconnect', (attemptNumber) => {
        console.log(`✓ Reconnected after ${attemptNumber} attempts`);
        this.reconnectAttempts = 0;
      });

      // Reconnection failed
      this.socket.on('reconnect_failed', () => {
        console.error('✕ Reconnection failed');
        reject(new Error('Tidak dapat terhubung ke server'));
      });

      // Server errors
      this.socket.on('error', (error) => {
        console.error('✕ Socket error:', error);
      });
    });
  }

  // Join game room
  joinGame(playerName, roomId) {
    if (!this.socket || !this.socket.connected) {
      console.error('✕ Socket not connected');
      return false;
    }

    console.log(`→ Joining game: ${playerName} in ${roomId}`);
    this.socket.emit('joinGame', { playerName, roomId });
    return true;
  }

  // Player ready
  playerReady() {
    if (!this.socket || !this.socket.connected) {
      console.error('✕ Socket not connected');
      return false;
    }

    console.log('→ Player ready');
    this.socket.emit('playerReady');
    return true;
  }

  // Submit answer
  submitAnswer(answer) {
    if (!this.socket || !this.socket.connected) {
      console.error('✕ Socket not connected');
      return false;
    }

    console.log('→ Submitting answer:', answer);
    this.socket.emit('submitAnswer', { answer });
    return true;
  }

  // Leave game
  leaveGame() {
    if (!this.socket || !this.socket.connected) {
      console.warn('⚠ Socket not connected, cannot leave game');
      return false;
    }

    console.log('→ Leaving game');
    this.socket.emit('leaveGame');
    return true;
  }

  // Disconnect socket
  disconnect() {
    if (this.socket) {
      console.log('→ Disconnecting socket');
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // ===== EVENT LISTENERS =====

  // Player joined event
  onPlayerJoined(callback) {
    if (this.socket) {
      this.socket.on('playerJoined', (data) => {
        console.log('← Player joined event received');
        callback(data);
      });
    }
  }

  // Ready status update
  onReadyStatusUpdate(callback) {
    if (this.socket) {
      this.socket.on('readyStatusUpdate', (data) => {
        console.log('← Ready status update received');
        callback(data);
      });
    }
  }

  // Game starting
  onGameStarting(callback) {
    if (this.socket) {
      this.socket.on('gameStarting', (data) => {
        console.log('← Game starting event received');
        callback(data);
      });
    }
  }

  // Question show
  onQuestionShow(callback) {
    if (this.socket) {
      this.socket.on('questionShow', (data) => {
        console.log('← Question show event received');
        callback(data);
      });
    }
  }

  // Answer result
  onAnswerResult(callback) {
    if (this.socket) {
      this.socket.on('answerResult', (data) => {
        console.log('← Answer result received');
        callback(data);
      });
    }
  }

  // Scores update
  onScoresUpdate(callback) {
    if (this.socket) {
      this.socket.on('scoresUpdate', (data) => {
        console.log('← Scores update received');
        callback(data);
      });
    }
  }

  // Game complete
  onGameComplete(callback) {
    if (this.socket) {
      this.socket.on('gameComplete', (data) => {
        console.log('← Game complete event received');
        callback(data);
      });
    }
  }

  // Player left
  onPlayerLeft(callback) {
    if (this.socket) {
      this.socket.on('playerLeft', (data) => {
        console.log('← Player left event received');
        callback(data);
      });
    }
  }

  // Custom error handler
  onError(callback) {
    if (this.socket) {
      this.socket.on('error', (data) => {
        console.error('← Error event received:', data);
        callback(data);
      });
    }
  }

  // ===== UTILITY METHODS =====

  // Check if connected
  isConnected() {
    return this.socket && this.socket.connected;
  }

  // Get socket ID
  getSocketId() {
    return this.socket ? this.socket.id : null;
  }

  // Get connection state
  getConnectionState() {
    if (!this.socket) return 'not_initialized';
    if (this.socket.connected) return 'connected';
    if (this.socket.disconnected) return 'disconnected';
    return 'connecting';
  }

  // Remove all listeners
  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
      console.log('✓ All socket listeners removed');
    }
  }
}

// ===== GLOBAL INSTANCE =====
let socketClient = null;

// Initialize after DOM ready
document.addEventListener('DOMContentLoaded', () => {
  socketClient = new SocketClient();
  console.log('✓ Socket client initialized');

  // Global error handler for unhandled socket errors
  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason && event.reason.message && event.reason.message.includes('socket')) {
      console.error('Unhandled socket error:', event.reason);
      event.preventDefault();
    }
  });
});

// Export for modules (if needed)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SocketClient;
}