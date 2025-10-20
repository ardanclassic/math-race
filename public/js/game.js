// ===== GAME STATE =====
if (typeof gameState === 'undefined') {
  var gameState = {
    playerName: '',
    roomId: '',
    theme: 'dark',
    players: {},
    currentPlayer: null,
    scores: {},
    currentQuestion: null,
    currentRound: 0,
    totalRounds: 10,
    gameStarted: false,
    soundEnabled: true,
    currentAnswered: false,
    timerInterval: null
  };
}

// ===== SOUND MANAGER =====
class SoundManager {
  constructor() {
    try {
      this.synth = new Tone.Synth().toDestination();
      this.enabled = true;
    } catch (error) {
      console.warn('Tone.js not available:', error);
      this.enabled = false;
    }
  }

  playSound(frequency, duration = 0.1, volume = 0.3) {
    if (!this.enabled || !this.synth) return;

    try {
      this.synth.volume.value = -20 + (volume * 20);
      this.synth.triggerAttackRelease(frequency, duration);
    } catch (error) {
      console.warn('Sound playback error:', error);
    }
  }

  playCorrect() {
    this.playSound(523.25, 0.3, 0.4);
  }

  playWrong() {
    this.playSound(200, 0.2, 0.3);
  }

  playCountdown() {
    this.playSound(800, 0.1, 0.2);
  }

  playQuestion() {
    this.playSound(440, 0.15, 0.3);
  }

  playWin() {
    setTimeout(() => this.playSound(523.25, 0.2, 0.4), 0);
    setTimeout(() => this.playSound(659.25, 0.2, 0.4), 200);
    setTimeout(() => this.playSound(783.99, 0.4, 0.5), 400);
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}

const soundManager = new SoundManager();

// ===== TOAST MANAGER =====
class ToastManager {
  static show(message, type = 'success', duration = 3000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span>${this.getIcon(type)}</span>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  static getIcon(type) {
    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };
    return icons[type] || icons.info;
  }
}

// ===== UI MANAGER =====
class UIManager {
  static showScreen(screenId) {
    // Fade out current screen
    const currentScreen = document.querySelector('.screen.active');
    if (currentScreen) {
      currentScreen.style.opacity = '0';
      setTimeout(() => {
        currentScreen.classList.remove('active');
        currentScreen.style.opacity = '';
      }, 200);
    }

    // Fade in new screen
    setTimeout(() => {
      const newScreen = document.getElementById(screenId);
      if (newScreen) {
        newScreen.classList.add('active');
        newScreen.style.opacity = '0';
        requestAnimationFrame(() => {
          newScreen.style.transition = 'opacity 0.3s ease';
          newScreen.style.opacity = '1';
        });
      }
    }, 200);
  }

  static updatePlayersList(players) {
    const list = document.getElementById('playersList');
    if (!list) return;

    list.innerHTML = '';

    const playerArray = Object.values(players);
    const avatars = ['🎮', '👨', '👩', '🤖', '🦊', '🐼', '🐯', '🦁'];

    playerArray.forEach((player, index) => {
      const card = document.createElement('div');
      const isCurrent = player.id === socketClient.socket?.id;
      const statusText = player.isReady ? '✓ Siap' : '⏳ Menunggu';

      card.className = 'player-card' +
        (player.isReady ? ' ready' : '') +
        (isCurrent ? ' current' : '');

      card.innerHTML = `
        <div class="avatar">${avatars[index % avatars.length]}</div>
        <div class="name">${player.name}</div>
        <div class="status">${statusText}</div>
      `;

      list.appendChild(card);
    });
  }

  static updateScoresDisplay(scores, currentPlayerId) {
    const display = document.getElementById('scoresDisplay');
    if (!display) return;

    display.innerHTML = '';

    // Sort by score descending
    const sortedScores = Object.entries(scores).sort((a, b) => b[1] - a[1]);

    sortedScores.forEach(([playerId, score]) => {
      const player = gameState.players[playerId];
      if (!player) return;

      const item = document.createElement('div');
      item.className = 'score-item' +
        (playerId === currentPlayerId ? ' player-current' : '');

      item.innerHTML = `
        <div class="name">${player.name}</div>
        <div class="score">${score}</div>
      `;

      display.appendChild(item);
    });
  }

  static displayQuestion(question, options, round, total) {
    const roundDisplay = document.getElementById('roundDisplay');
    const questionText = document.getElementById('questionText');
    const optionsGrid = document.getElementById('optionsDisplay');

    if (roundDisplay) roundDisplay.textContent = `Round ${round}/${total}`;
    if (questionText) questionText.textContent = question;

    if (optionsGrid) {
      optionsGrid.innerHTML = '';

      options.forEach((option) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        btn.onclick = () => selectAnswer(option);
        optionsGrid.appendChild(btn);
      });
    }
  }

  static startTimer(duration = 30, startTime = null) {
    const timerDisplay = document.getElementById('timerDisplay');
    if (!timerDisplay) return;

    // Clear existing interval
    if (gameState.timerInterval) {
      clearInterval(gameState.timerInterval);
    }

    const questionStartTime = startTime || Date.now();
    let lastCountdown = 0;

    gameState.timerInterval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - questionStartTime) / 1000);
      const remaining = Math.max(0, duration - elapsed);

      timerDisplay.textContent = remaining;

      // Warning state
      if (remaining <= 5 && remaining > 0) {
        timerDisplay.classList.add('warning');
        // Play sound once per second
        if (remaining !== lastCountdown) {
          soundManager.playCountdown();
          lastCountdown = remaining;
        }
      } else {
        timerDisplay.classList.remove('warning');
      }

      // Time's up
      if (remaining <= 0) {
        clearInterval(gameState.timerInterval);
        timerDisplay.classList.remove('warning');
      }
    }, 100);

    return gameState.timerInterval;
  }

  static showFeedback(isCorrect, correctAnswer, points) {
    const feedbackBox = document.getElementById('feedbackBox');
    const feedbackText = document.getElementById('feedbackText');

    if (!feedbackBox || !feedbackText) return;

    feedbackBox.classList.remove('hidden', 'error');

    if (isCorrect) {
      feedbackText.textContent = `✓ Benar! +${points} poin`;
      soundManager.playCorrect();
    } else {
      feedbackBox.classList.add('error');
      feedbackText.textContent = `✕ Salah! Jawaban: ${correctAnswer}`;
      soundManager.playWrong();
    }

    // Auto hide after 2.5 seconds
    setTimeout(() => {
      feedbackBox.classList.add('hidden');
    }, 2500);
  }

  static displayLeaderboard(results) {
    const leaderboard = document.getElementById('leaderboard');
    if (!leaderboard) return;

    leaderboard.innerHTML = '';

    results.forEach((player) => {
      const item = document.createElement('div');
      item.className = 'rank-item';

      const medals = {
        1: { class: 'first', icon: '🥇' },
        2: { class: 'second', icon: '🥈' },
        3: { class: 'third', icon: '🥉' }
      };

      const medal = medals[player.rank] || { class: '', icon: '🏅' };

      item.innerHTML = `
        <div class="rank-badge ${medal.class}">${medal.icon}</div>
        <div class="rank-info">
          <div class="name">${player.name}</div>
          <div class="score">Skor: ${player.score}</div>
        </div>
        <div class="rank-score">#${player.rank}</div>
      `;

      leaderboard.appendChild(item);
    });
  }

  static setLoadingState(button, isLoading) {
    if (!button) return;

    if (isLoading) {
      button.disabled = true;
      button.dataset.originalText = button.textContent;
      button.textContent = '⏳ Memuat...';
    } else {
      button.disabled = false;
      button.textContent = button.dataset.originalText || button.textContent;
    }
  }
}

// ===== GAME LOGIC =====
function selectAnswer(answer) {
  if (gameState.currentAnswered) return;

  gameState.currentAnswered = true;

  // Disable all buttons
  const buttons = document.querySelectorAll('.option-btn');
  buttons.forEach(btn => {
    btn.disabled = true;
    if (btn.textContent === answer) {
      btn.style.transform = 'scale(0.95)';
      btn.style.opacity = '0.8';
    } else {
      btn.style.opacity = '0.4';
    }
  });

  // Submit answer
  socketClient.submitAnswer(answer);

  // Visual feedback
  ToastManager.show('Jawaban terkirim!', 'info', 1500);
}

function resetGameUI() {
  gameState.currentAnswered = false;

  const feedbackBox = document.getElementById('feedbackBox');
  if (feedbackBox) {
    feedbackBox.classList.add('hidden');
  }

  const buttons = document.querySelectorAll('.option-btn');
  buttons.forEach(btn => {
    btn.disabled = false;
    btn.style.opacity = '';
    btn.style.transform = '';
    btn.classList.remove('correct', 'incorrect');
  });
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) {
    console.error('Login form not found');
    return;
  }

  // Login Form
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const playerNameInput = document.getElementById('playerName');
    const roomIdInput = document.getElementById('roomId');
    const themeSelect = document.getElementById('theme');
    const submitBtn = loginForm.querySelector('.btn-primary');

    gameState.playerName = playerNameInput.value.trim();
    gameState.roomId = roomIdInput.value.trim();
    gameState.theme = themeSelect.value;

    // Validation
    if (gameState.playerName.length < 2) {
      ToastManager.show('Nama minimal 2 karakter!', 'error');
      return;
    }

    if (gameState.roomId.length < 3) {
      ToastManager.show('Kode ruangan minimal 3 karakter!', 'error');
      return;
    }

    // Apply theme
    document.body.className = `theme-${gameState.theme}`;

    // Loading state
    UIManager.setLoadingState(submitBtn, true);

    try {
      await socketClient.connect();
      setupSocketEvents();
      socketClient.joinGame(gameState.playerName, gameState.roomId);
      ToastManager.show('Terhubung ke server!', 'success');
    } catch (error) {
      console.error('Connection error:', error);
      ToastManager.show('Gagal terhubung ke server!', 'error');
      UIManager.setLoadingState(submitBtn, false);
    }
  });

  // Ready Button
  const readyBtn = document.getElementById('readyBtn');
  if (readyBtn) {
    readyBtn.addEventListener('click', () => {
      socketClient.playerReady();
      readyBtn.disabled = true;
      readyBtn.textContent = '✓ Menunggu pemain lain...';
      ToastManager.show('Anda siap bermain!', 'success');
    });
  }

  // Leave Button
  const leaveBtn = document.getElementById('leaveBtn');
  if (leaveBtn) {
    leaveBtn.addEventListener('click', () => {
      if (confirm('Yakin ingin keluar dari ruangan?')) {
        socketClient.leaveGame();
        socketClient.disconnect();
        location.reload();
      }
    });
  }

  // Play Again Button
  const playAgainBtn = document.getElementById('playAgainBtn');
  if (playAgainBtn) {
    playAgainBtn.addEventListener('click', () => {
      socketClient.disconnect();
      location.reload();
    });
  }

  // Exit Button
  const exitBtn = document.getElementById('exitBtn');
  if (exitBtn) {
    exitBtn.addEventListener('click', () => {
      socketClient.leaveGame();
      socketClient.disconnect();
      location.reload();
    });
  }
}

// ===== SOCKET EVENTS =====
function setupSocketEvents() {
  // Player Joined
  socketClient.onPlayerJoined((data) => {
    console.log('👥 Players joined:', data);
    gameState.players = data.players;

    const roomDisplay = document.getElementById('roomDisplay');
    if (roomDisplay) {
      const strong = roomDisplay.querySelector('strong');
      if (strong) strong.textContent = gameState.roomId;
    }

    UIManager.updatePlayersList(data.players);

    const readyBtn = document.getElementById('readyBtn');
    if (readyBtn) readyBtn.disabled = false;

    if (!gameState.gameStarted) {
      UIManager.showScreen('lobbyScreen');
    }

    ToastManager.show(`${data.playerCount} pemain di ruangan`, 'info');
  });

  // Ready Status Update
  socketClient.onReadyStatusUpdate((data) => {
    gameState.players = data.players;
    UIManager.updatePlayersList(data.players);

    const readyBtn = document.getElementById('readyBtn');
    if (data.canStart && readyBtn) {
      readyBtn.textContent = '🎮 Memulai permainan...';
      readyBtn.disabled = true;
    }
  });

  // Game Starting
  socketClient.onGameStarting((data) => {
    gameState.gameStarted = true;
    gameState.totalRounds = data.totalRounds;

    ToastManager.show('Game dimulai! 🎮', 'success');
    soundManager.playQuestion();

    UIManager.showScreen('gameScreen');
  });

  // Question Show
  socketClient.onQuestionShow((data) => {
    gameState.currentQuestion = data;
    gameState.currentRound = data.round;
    gameState.currentAnswered = false;

    resetGameUI();
    UIManager.displayQuestion(
      data.question,
      data.options,
      data.round,
      data.totalRounds
    );
    UIManager.startTimer(30, data.serverTime);

    soundManager.playQuestion();
  });

  // Answer Result
  socketClient.onAnswerResult((data) => {
    console.log('📊 Answer result:', data);
    gameState.currentAnswered = true;

    UIManager.showFeedback(data.isCorrect, data.correctAnswer, data.points);

    // Highlight correct/incorrect answers
    const buttons = document.querySelectorAll('.option-btn');
    buttons.forEach(btn => {
      if (btn.textContent === data.correctAnswer) {
        btn.classList.add('correct');
      }
      if (!data.isCorrect && btn.textContent === data.yourAnswer) {
        btn.classList.add('incorrect');
      }
    });
  });

  // Scores Update
  socketClient.onScoresUpdate((data) => {
    console.log('🏆 Scores updated:', data);
    gameState.scores = data.scores;
    UIManager.updateScoresDisplay(data.scores, socketClient.socket?.id);
  });

  // Game Complete
  socketClient.onGameComplete((data) => {
    console.log('🎉 Game complete:', data);
    gameState.gameStarted = false;

    // Clear timer
    if (gameState.timerInterval) {
      clearInterval(gameState.timerInterval);
    }

    UIManager.displayLeaderboard(data.finalResults);

    setTimeout(() => {
      UIManager.showScreen('resultsScreen');
      soundManager.playWin();

      // Show winner toast
      const winner = data.finalResults[0];
      if (winner) {
        ToastManager.show(`🏆 Pemenang: ${winner.name}!`, 'success', 5000);
      }
    }, 1500);
  });

  // Player Left
  socketClient.onPlayerLeft((data) => {
    console.log('👋 Player left:', data);
    ToastManager.show(`${data.playerName} keluar`, 'warning');

    if (data.remainingPlayers < 2 && gameState.gameStarted) {
      ToastManager.show('Pemain tidak cukup. Game dihentikan.', 'error');
      setTimeout(() => {
        socketClient.disconnect();
        location.reload();
      }, 3000);
    }
  });
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
  console.log('🎮 Math Race initialized');

  // Wait for socket client
  const initTimeout = setTimeout(() => {
    if (!socketClient) {
      console.error('Socket client not ready');
      ToastManager.show('Error: Socket tidak tersedia', 'error');
      return;
    }

    setupEventListeners();
    UIManager.showScreen('loginScreen');
  }, 100);
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (socketClient) {
    socketClient.leaveGame();
    socketClient.disconnect();
  }

  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
  }
});