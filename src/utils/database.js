const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../../data');
const PLAYERS_FILE = path.join(DATA_DIR, 'players.json');
const CUSTOM_ROASTS_FILE = path.join(DATA_DIR, 'custom_roasts.json');
const CHALLENGES_FILE = path.join(DATA_DIR, 'challenges.json');

function ensureDataFiles() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  
  if (!fs.existsSync(PLAYERS_FILE)) {
    fs.writeFileSync(PLAYERS_FILE, JSON.stringify({}));
  }
  
  if (!fs.existsSync(CUSTOM_ROASTS_FILE)) {
    fs.writeFileSync(CUSTOM_ROASTS_FILE, JSON.stringify({ pending: [], approved: [] }));
  }
  
  if (!fs.existsSync(CHALLENGES_FILE)) {
    fs.writeFileSync(CHALLENGES_FILE, JSON.stringify({}));
  }
}

function loadPlayers() {
  ensureDataFiles();
  const data = fs.readFileSync(PLAYERS_FILE, 'utf-8');
  return JSON.parse(data);
}

function savePlayers(players) {
  ensureDataFiles();
  fs.writeFileSync(PLAYERS_FILE, JSON.stringify(players, null, 2));
}

function getPlayer(userId) {
  const players = loadPlayers();
  if (!players[userId]) {
    players[userId] = {
      id: userId,
      coins: 100,
      xp: 0,
      level: 1,
      totalWins: 0,
      totalDeaths: 0,
      fastestDeath: null,
      equippedCard: 'drama_queen',
      ownedCards: ['drama_queen'],
      powerups: {},
      dailyStreak: 0,
      lastDaily: null,
      currentChallenge: null,
      challengeProgress: 0
    };
    savePlayers(players);
  }
  return players[userId];
}

function updatePlayer(userId, updates) {
  const players = loadPlayers();
  players[userId] = { ...players[userId], ...updates };
  savePlayers(players);
  return players[userId];
}

function loadCustomRoasts() {
  ensureDataFiles();
  const data = fs.readFileSync(CUSTOM_ROASTS_FILE, 'utf-8');
  return JSON.parse(data);
}

function saveCustomRoasts(roasts) {
  ensureDataFiles();
  fs.writeFileSync(CUSTOM_ROASTS_FILE, JSON.stringify(roasts, null, 2));
}

function loadChallenges() {
  ensureDataFiles();
  const data = fs.readFileSync(CHALLENGES_FILE, 'utf-8');
  return JSON.parse(data);
}

function saveChallenges(challenges) {
  ensureDataFiles();
  fs.writeFileSync(CHALLENGES_FILE, JSON.stringify(challenges, null, 2));
}

function calculateLevel(xp) {
  return Math.floor(Math.sqrt(xp / 100)) + 1;
}

function getXPForNextLevel(level) {
  return (level * level) * 100;
}

module.exports = {
  ensureDataFiles,
  loadPlayers,
  savePlayers,
  getPlayer,
  updatePlayer,
  loadCustomRoasts,
  saveCustomRoasts,
  loadChallenges,
  saveChallenges,
  calculateLevel,
  getXPForNextLevel
};
