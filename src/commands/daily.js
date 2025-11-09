const { getPlayer, updatePlayer } = require('../utils/database');

const CHALLENGES = [
  { id: 'win_3', description: 'Win 3 games', target: 3, type: 'wins', reward: 100 },
  { id: 'die_first', description: 'Die first 2 times in a row', target: 2, type: 'first_deaths', reward: 150 },
  { id: 'survive_5', description: 'Survive 5 turns in one game', target: 5, type: 'turns', reward: 80 },
  { id: 'win_streak', description: 'Win 2 games in a row', target: 2, type: 'win_streak', reward: 200 }
];

async function handleDaily(message) {
  const player = getPlayer(message.author.id);
  const now = new Date();
  const lastDaily = player.lastDaily ? new Date(player.lastDaily) : null;

  if (lastDaily && now.getDate() === lastDaily.getDate() && 
      now.getMonth() === lastDaily.getMonth() && 
      now.getFullYear() === lastDaily.getFullYear()) {
    const tomorrow = new Date(lastDaily);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const hoursLeft = Math.ceil((tomorrow - now) / (1000 * 60 * 60));
    return await message.reply(`You've already claimed your daily reward! Come back in ${hoursLeft} hours.`);
  }

  let wasStreak = false;
  if (lastDaily) {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (lastDaily.getDate() === yesterday.getDate() && 
        lastDaily.getMonth() === yesterday.getMonth() && 
        lastDaily.getFullYear() === yesterday.getFullYear()) {
      player.dailyStreak++;
      wasStreak = true;
    } else {
      player.dailyStreak = 1;
    }
  } else {
    player.dailyStreak = 1;
  }

  const baseCoins = 50;
  const streakBonus = player.dailyStreak * 10;
  const totalCoins = baseCoins + streakBonus;
  const xpGain = 25;

  player.coins += totalCoins;
  player.xp += xpGain;
  player.lastDaily = now.toISOString();
  updatePlayer(message.author.id, player);

  let streakMessage = wasStreak ? `\n🔥 Streak: ${player.dailyStreak} days! (+${streakBonus} bonus coins)` : '';

  await message.reply(`🎁 Daily Reward Claimed!\n+${totalCoins} coins\n+${xpGain} XP${streakMessage}`);
}

async function handleChallenge(message) {
  const player = getPlayer(message.author.id);

  if (!player.currentChallenge) {
    const randomChallenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
    player.currentChallenge = randomChallenge.id;
    player.challengeProgress = 0;
    updatePlayer(message.author.id, player);

    const challenge = CHALLENGES.find(c => c.id === randomChallenge.id);
    await message.reply(`🎯 New Challenge: ${challenge.description}\nReward: ${challenge.reward} coins\nProgress: 0/${challenge.target}`);
  } else {
    const challenge = CHALLENGES.find(c => c.id === player.currentChallenge);
    if (player.challengeProgress >= challenge.target) {
      player.coins += challenge.reward;
      player.currentChallenge = null;
      player.challengeProgress = 0;
      updatePlayer(message.author.id, player);
      await message.reply(`✅ Challenge Completed!\n${challenge.description}\n+${challenge.reward} coins!`);
    } else {
      await message.reply(`Current Challenge: ${challenge.description}\nProgress: ${player.challengeProgress}/${challenge.target}\nReward: ${challenge.reward} coins`);
    }
  }
}

module.exports = {
  handleDaily,
  handleChallenge
};
