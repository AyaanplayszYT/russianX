const { CARDS } = require('../models/cards');
const { getRandomRoast, getRandomCompliment, getSurvivorMessage } = require('../utils/roasts');
const { getPlayer, updatePlayer, calculateLevel } = require('../utils/database');
const GIFS = require('../utils/gifs');

function updateChallengeProgress(userId, type, value) {
  const player = getPlayer(userId);
  
  if (!player.currentChallenge) return;
  
  const CHALLENGES = [
    { id: 'win_3', type: 'wins', target: 3 },
    { id: 'die_first', type: 'first_deaths', target: 2 },
    { id: 'survive_5', type: 'turns', target: 5 },
    { id: 'win_streak', type: 'win_streak', target: 2 }
  ];
  
  const challenge = CHALLENGES.find(c => c.id === player.currentChallenge);
  if (challenge && challenge.type === type) {
    player.challengeProgress += value;
    updatePlayer(userId, player);
  }
}

class RouletteGame {
  constructor(channelId) {
    this.channelId = channelId;
    this.players = [];
    this.teams = new Map();
    this.currentPlayerIndex = 0;
    this.chambers = [];
    this.bullets = 0;
    this.active = false;
    this.teamMode = false;
    this.deathCount = 0;
    this.playerAbilityUses = new Map();
    this.activePowerups = new Map();
    this.jamGunTarget = null;
    this.firstDeathUserId = null;
  }

  addPlayer(userId, username) {
    if (this.active) {
      return { success: false, message: 'Game already started!' };
    }
    
    if (this.players.find(p => p.userId === userId)) {
      return { success: false, message: 'You\'re already in the game!' };
    }
    
    const playerData = getPlayer(userId);
    this.players.push({
      userId,
      username,
      alive: true,
      turnCount: 0,
      equippedCard: playerData.equippedCard
    });
    
    this.playerAbilityUses.set(userId, 0);
    
    return { success: true, message: `${username} joined the game! Players: ${this.players.length}` };
  }

  createTeam(userId, teamName) {
    if (this.active) {
      return { success: false, message: 'Cannot create teams during an active game!' };
    }
    
    if (this.teams.has(teamName)) {
      return { success: false, message: 'Team already exists!' };
    }
    
    this.teams.set(teamName, [userId]);
    this.teamMode = true;
    return { success: true, message: `Team "${teamName}" created!` };
  }

  joinTeam(userId, username, teamName) {
    if (this.active) {
      return { success: false, message: 'Cannot join teams during an active game!' };
    }
    
    if (!this.teams.has(teamName)) {
      return { success: false, message: 'Team doesn\'t exist!' };
    }
    
    for (const [name, members] of this.teams.entries()) {
      if (members.includes(userId)) {
        return { success: false, message: 'You\'re already in a team!' };
      }
    }
    
    this.teams.get(teamName).push(userId);
    return { success: true, message: `${username} joined team "${teamName}"!` };
  }

  leaveTeam(userId) {
    for (const [teamName, members] of this.teams.entries()) {
      const index = members.indexOf(userId);
      if (index > -1) {
        members.splice(index, 1);
        if (members.length === 0) {
          this.teams.delete(teamName);
        }
        return { success: true, message: 'Left the team!' };
      }
    }
    return { success: false, message: 'You\'re not in a team!' };
  }

  start() {
    if (this.active) {
      return { success: false, message: 'A game is already in progress!' };
    }
    if (this.players.length < 2) {
      return { success: false, message: 'Need at least 2 players to start! Use !join to enter the game.' };
    }
    this.bullets = Math.floor(Math.random() * 2) + 1;
    this.chambers = Array(6).fill(false);
    for (let i = 0; i < this.bullets; i++) {
      let position;
      do {
        position = Math.floor(Math.random() * 6);
      } while (this.chambers[position]);
      this.chambers[position] = true;
    }
    this.active = true;
    this.currentPlayerIndex = 0;
    this.playerAbilityUses = new Map();
    this.activePowerups = new Map();
    this.jamGunTarget = null;
    this.deathCount = 0;
    this.teams = new Map();
    this.teamMode = false;
    this.firstDeathUserId = null;
    return {
      success: true,
      message: `🎯 Russian Roulette started!\n${this.bullets} bullet(s) loaded into the 6-chamber revolver.\nPlayers: ${this.players.map(p => p.username).join(', ')}\n\n${this.players[0].username}, you're up! Type !shoot`
    };
  }

  usePowerup(userId, powerupType) {
    const player = this.players[this.currentPlayerIndex];
    if (player.userId !== userId) {
      return { success: false, message: 'It\'s not your turn!' };
    }
    
    const playerData = getPlayer(userId);
    if (!playerData.powerups[powerupType] || playerData.powerups[powerupType] <= 0) {
      return { success: false, message: 'You don\'t have this powerup!' };
    }
    
    if (powerupType === 'jam_gun') {
      let nextIndex = (this.currentPlayerIndex + 1) % this.players.length;
      let attempts = 0;
      while (!this.players[nextIndex].alive && attempts < this.players.length) {
        nextIndex = (nextIndex + 1) % this.players.length;
        attempts++;
      }
      
      if (this.players[nextIndex].alive) {
        this.jamGunTarget = nextIndex;
        playerData.powerups[powerupType]--;
        updatePlayer(userId, { powerups: playerData.powerups });
        return { success: true, powerupType, message: `🔧 Jam Gun activated! ${this.players[nextIndex].username} must shoot twice!` };
      } else {
        return { success: false, message: 'No valid target for Jam Gun!' };
      }
    }
    
    this.activePowerups.set(userId, powerupType);
    
    playerData.powerups[powerupType]--;
    updatePlayer(userId, { powerups: playerData.powerups });
    
    return { success: true, powerupType };
  }

  useAbility(userId) {
    if (!this.active) {
      return { success: false, message: 'No active game! Use !spin to start.' };
    }
    
    const player = this.players[this.currentPlayerIndex];
    if (!player) {
      return { success: false, message: 'No active game! Use !spin to start.' };
    }
    
    if (player.userId !== userId) {
      return { success: false, message: 'It\'s not your turn!' };
    }
    
    const card = CARDS[player.equippedCard];
    
    if (card.id === 'the_thinker' && this.playerAbilityUses.get(userId) === 0) {
      this.playerAbilityUses.set(userId, 1);
      this.nextTurn();
      const nextPlayer = this.players[this.currentPlayerIndex];
      return {
        success: true,
        message: `🧠 ${player.username} used Predict! (The Thinker ability)\n\n${nextPlayer.username}, you're up! Type !shoot`
      };
    }
    
    return { success: false, message: 'You don\'t have an ability to use, or you\'ve already used it!' };
  }

  async shoot(userId) {
    if (!this.active) {
      return { success: false, message: 'No active game! Use !spin to start.' };
    }
    // If only one player is alive, end the game immediately
    if (this.players.filter(p => p.alive).length <= 1) {
      return this.endGame();
    }
    const currentPlayer = this.players[this.currentPlayerIndex];
    if (currentPlayer.userId !== userId) {
      return { success: false, message: `Not your turn! It's ${currentPlayer.username}'s turn.` };
    }
    if (!currentPlayer.alive) {
      return { success: false, message: 'You\'re already dead!' };
    }
    const playerData = getPlayer(userId);
    const card = CARDS[currentPlayer.equippedCard];
    const activePowerup = this.activePowerups.get(userId);
    if (activePowerup === 'skip_turn') {
      this.activePowerups.delete(userId);
      this.nextTurn();
      // If only one player is alive after skip, end the game
      if (this.players.filter(p => p.alive).length <= 1) {
        return this.endGame();
      }
      const nextPlayer = this.players[this.currentPlayerIndex];
      return {
        success: true,
        survived: true,
        message: `⏭️ ${currentPlayer.username} used Skip Turn!\n\n${nextPlayer.username}, you're up! Type !shoot`
      };
    }
    const chamberIndex = currentPlayer.turnCount % 6;
    let survived = !this.chambers[chamberIndex];
    let dodgeChance = 0;
    if (card.id === 'lucky_luke') {
      dodgeChance = 0.10;
    }
    if (activePowerup === 'pray') {
      dodgeChance += 0.05;
      this.activePowerups.delete(userId);
    }
    if (!survived && Math.random() < dodgeChance) {
      survived = true;
      this.chambers[chamberIndex] = false;
    }
    currentPlayer.turnCount++;
    if (currentPlayer.turnCount === 5) {
      updateChallengeProgress(userId, 'turns', 5);
    }
    if (survived) {
      const xpGain = Math.floor(10 * card.xpBonus);
      const coinGain = 5;
      playerData.xp += xpGain;
      playerData.coins += coinGain;
      const newLevel = calculateLevel(playerData.xp);
      let levelUpMessage = '';
      if (newLevel > playerData.level) {
        playerData.level = newLevel;
        levelUpMessage = `\n🎊 Level Up! You're now level ${newLevel}!`;
      }
      updatePlayer(userId, playerData);
      const jamGunMessage = this.jamGunTarget === this.currentPlayerIndex ? '🔧 Jam Gun active! You must shoot again!' : '';
      // Pick a random survive GIF
      const surviveGifs = GIFS.survive;
      const surviveGif = surviveGifs[Math.floor(Math.random() * surviveGifs.length)];
      if (this.jamGunTarget === this.currentPlayerIndex) {
        this.jamGunTarget = null;
        const surviveMessage = getSurvivorMessage();
        return {
          success: true,
          survived: true,
          message: `*Click* 🔫\n${surviveMessage}\n+${xpGain} XP | +${coinGain} coins${levelUpMessage}\n\n${jamGunMessage}\n${currentPlayer.username}, shoot again! Type !shoot\n${surviveGif}`
        };
      }
      this.nextTurn();
      // If only one player is alive after turn, end the game
      if (this.players.filter(p => p.alive).length <= 1) {
        return this.endGame();
      }
      const nextPlayer = this.players[this.currentPlayerIndex];
      const surviveMessage = getSurvivorMessage();
      return {
        success: true,
        survived: true,
        message: `*Click* 🔫\n${surviveMessage}\n+${xpGain} XP | +${coinGain} coins${levelUpMessage}\n\n${nextPlayer.username}, you're up! Type !shoot\n${surviveGif}`
      };
    } else {
      currentPlayer.alive = false;
      this.deathCount++;
      playerData.totalDeaths++;
      if (!playerData.fastestDeath || currentPlayer.turnCount < playerData.fastestDeath) {
        playerData.fastestDeath = currentPlayer.turnCount;
      }
      if (this.deathCount === 1) {
        updateChallengeProgress(userId, 'first_deaths', 1);
      }
      updatePlayer(userId, playerData);
      const roast = getRandomRoast(this.deathCount, this.players.length, card.id);
      let vampireMessage = '';
      if (card.id === 'vampire' && this.deathCount > 1) {
        const previousAlivePlayer = this.findPreviousAlivePlayer();
        if (previousAlivePlayer) {
          const victimData = getPlayer(previousAlivePlayer.userId);
          const stolenCoins = Math.floor(victimData.coins * 0.1);
          victimData.coins -= stolenCoins;
          playerData.coins += stolenCoins;
          updatePlayer(previousAlivePlayer.userId, victimData);
          updatePlayer(userId, playerData);
          vampireMessage = `\n🧛 Vampire ability activated! Stole ${stolenCoins} coins from ${previousAlivePlayer.username}!`;
        }
      }
      // Pick a random death GIF
      const deathGifs = GIFS.death;
      const deathGif = deathGifs[Math.floor(Math.random() * deathGifs.length)];
      if (card.id === 'bot_lover') {
        const compliment = getRandomCompliment('bot_lover');
        playerData.coins += 20;
        updatePlayer(userId, playerData);
        this.nextTurn();
        // If only one player is alive after turn, end the game
        if (this.players.filter(p => p.alive).length <= 1) {
          return this.endGame();
        }
        const nextPlayer = this.players[this.currentPlayerIndex];
        return {
          success: true,
          survived: false,
          message: `💀 BANG! 💀\n${compliment}${vampireMessage}\n+20 coins for being kind!\n\n${nextPlayer.username}, you're up! Type !shoot\n${deathGif}`
        };
      }
      this.nextTurn();
      // If only one player is alive after turn, end the game
      if (this.players.filter(p => p.alive).length <= 1) {
        return this.endGame();
      }
      const nextPlayer = this.players[this.currentPlayerIndex];
      return {
        success: true,
        survived: false,
        message: `💀 BANG! 💀\n${roast}${vampireMessage}\n\n${nextPlayer.username}, you're up! Type !shoot\n${deathGif}`
      };
    }
  }

  findPreviousAlivePlayer() {
    for (let i = this.players.length - 1; i >= 0; i--) {
      if (this.players[i].alive && i !== this.currentPlayerIndex) {
        return this.players[i];
      }
    }
    return null;
  }

  nextTurn() {
    let attempts = 0;
    do {
      this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
      attempts++;
      if (attempts > this.players.length) break;
    } while (!this.players[this.currentPlayerIndex].alive);
  }

  checkWinner() {
    const alivePlayers = this.players.filter(p => p.alive);
    return alivePlayers.length <= 1;
  }

  endGame() {
    this.active = false; // Ensure game is marked as ended
    // Reset players for next match
    this.players = [];
    const winner = this.players.find(p => p.alive);
    // Pick a random win GIF
    const winGifs = GIFS.win;
    const winGif = winGifs[Math.floor(Math.random() * winGifs.length)];
    if (winner) {
      const winnerData = getPlayer(winner.userId);
      const card = CARDS[winner.equippedCard];
      const xpGain = Math.floor(100 * card.xpBonus);
      const coinGain = 50;
      winnerData.xp += xpGain;
      winnerData.coins += coinGain;
      winnerData.totalWins++;
      const newLevel = calculateLevel(winnerData.xp);
      let levelUpMessage = '';
      if (newLevel > winnerData.level) {
        winnerData.level = newLevel;
        levelUpMessage = `\n🎊 Level Up! You're now level ${newLevel}!`;
      }
      updateChallengeProgress(winner.userId, 'wins', 1);
      updatePlayer(winner.userId, winnerData);
      return {
        success: true,
        gameOver: true,
        message: `🏆 ${winner.username} WINS! 🏆\n+${xpGain} XP | +${coinGain} coins${levelUpMessage}\n\nUse !join then !spin to start a new game!\n${winGif}`
      };
    }
    return {
      success: true,
      gameOver: true,
      message: `Everyone died! No winners this time.\n\nUse !join then !spin to start a new game!\n${winGif}`
    };
  }

  getStatus() {
    if (!this.active) {
      return 'No active game. Use !spin to start!';
    }
    
    const alivePlayers = this.players.filter(p => p.alive).map(p => `✅ ${p.username}`);
    const deadPlayers = this.players.filter(p => !p.alive).map(p => `💀 ${p.username}`);
    
    return `**Game Status**\nBullets: ${this.bullets}\nAlive: ${alivePlayers.join(', ')}\nDead: ${deadPlayers.join(', ') || 'None yet'}\nCurrent Turn: ${this.players[this.currentPlayerIndex].username}`;
  }
}

const games = new Map();

function getGame(channelId) {
  if (!games.has(channelId)) {
    games.set(channelId, new RouletteGame(channelId));
  }
  return games.get(channelId);
}

module.exports = { RouletteGame, getGame };
