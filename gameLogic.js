const fs = require('fs');
const path = require('path');

// Load questions from JSON
function loadQuestions() {
  try {
    const filePath = path.join(__dirname, 'data', 'questions.json');
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading questions:', error);
    return [];
  }
}

// Get random questions filtered by round difficulty
function getRandomQuestions(round) {
  const allQuestions = loadQuestions();

  // Difficulty progression: round 1-3 (easy), 4-7 (medium), 8-10 (hard)
  let minDifficulty = 1;
  let maxDifficulty = 1;

  if (round <= 3) {
    minDifficulty = 1;
    maxDifficulty = 2;
  } else if (round <= 6) {
    minDifficulty = 2;
    maxDifficulty = 3;
  } else if (round <= 9) {
    minDifficulty = 3;
    maxDifficulty = 4;
  } else {
    minDifficulty = 4;
    maxDifficulty = 5;
  }

  // Filter questions by difficulty
  const filtered = allQuestions.filter(
    q => q.difficulty >= minDifficulty && q.difficulty <= maxDifficulty
  );

  // Shuffle and return random questions
  return shuffleArray(filtered).slice(0, 10);
}

// Fisher-Yates shuffle
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Calculate score based on speed and accuracy
function calculateScore(isCorrect, timeRemaining) {
  if (!isCorrect) return 0;

  // Bonus untuk jawab cepat
  const speedBonus = Math.floor((timeRemaining / 30) * 100);
  const baseScore = 100;

  return baseScore + speedBonus;
}

// Get theme configuration
function getTheme(themeName = 'dark') {
  try {
    const filePath = path.join(__dirname, 'data', 'themes.json');
    const data = fs.readFileSync(filePath, 'utf8');
    const themes = JSON.parse(data);
    return themes[themeName] || themes['dark'];
  } catch (error) {
    console.error('Error loading theme:', error);
    return null;
  }
}

// Get sounds configuration
function getSounds() {
  try {
    const filePath = path.join(__dirname, 'data', 'sounds.json');
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading sounds:', error);
    return {};
  }
}

// Get game configuration
function getConfig() {
  try {
    const filePath = path.join(__dirname, 'data', 'config.json');
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading config:', error);
    return {
      maxPlayers: 4,
      totalRounds: 10,
      timerDuration: 30,
      minPlayers: 2
    };
  }
}

module.exports = {
  loadQuestions,
  getRandomQuestions,
  shuffleArray,
  calculateScore,
  getTheme,
  getSounds,
  getConfig
};