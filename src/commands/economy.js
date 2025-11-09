const { EmbedBuilder } = require('discord.js');
const { getPlayer, updatePlayer, loadPlayers, getXPForNextLevel } = require('../utils/database');
const { POWERUPS } = require('../models/powerups');

async function handleProfile(message, args) {
  const targetUser = message.mentions.users.first() || message.author;
  const player = getPlayer(targetUser.id);
  const xpNeeded = getXPForNextLevel(player.level);

  const embed = new EmbedBuilder()
    .setColor('#ff00ff')
    .setTitle(`${targetUser.username}'s Profile`)
    .addFields(
      { name: 'Level', value: `${player.level}`, inline: true },
      { name: 'XP', value: `${player.xp} / ${xpNeeded}`, inline: true },
      { name: 'Coins', value: `${player.coins}`, inline: true },
      { name: 'Wins', value: `${player.totalWins}`, inline: true },
      { name: 'Deaths', value: `${player.totalDeaths}`, inline: true },
      { name: 'Fastest Death', value: `${player.fastestDeath || 'N/A'} turns`, inline: true }
    );

  await message.reply({ embeds: [embed] });
}

async function handleLeaderboard(message) {
  const players = loadPlayers();
  const playerArray = Object.values(players);

  const topWins = playerArray.sort((a, b) => b.totalWins - a.totalWins).slice(0, 5);
  const topCoins = playerArray.sort((a, b) => b.coins - a.coins).slice(0, 5);
  const topLevel = playerArray.sort((a, b) => b.level - a.level).slice(0, 5);

  const embed = new EmbedBuilder()
    .setColor('#ffd700')
    .setTitle('🏆 Leaderboards');

  let winsText = topWins.map((p, i) => `${i + 1}. <@${p.id}> - ${p.totalWins} wins`).join('\n') || 'No data';
  let coinsText = topCoins.map((p, i) => `${i + 1}. <@${p.id}> - ${p.coins} coins`).join('\n') || 'No data';
  let levelText = topLevel.map((p, i) => `${i + 1}. <@${p.id}> - Level ${p.level}`).join('\n') || 'No data';

  embed.addFields(
    { name: 'Top Wins', value: winsText, inline: false },
    { name: 'Top Coins', value: coinsText, inline: false },
    { name: 'Top Level', value: levelText, inline: false }
  );

  await message.reply({ embeds: [embed] });
}

async function handleShop(message) {
  const embed = new EmbedBuilder()
    .setColor('#00ffff')
    .setTitle('🛒 Power-up Shop')
    .setDescription('Buy power-ups to use in games!');

  for (const powerup of Object.values(POWERUPS)) {
    embed.addFields({
      name: `${powerup.emoji} ${powerup.name} - ${powerup.cost} coins`,
      value: powerup.description,
      inline: false
    });
  }

  embed.setFooter({ text: 'Use !buypower <powerup_id> to purchase' });

  await message.reply({ embeds: [embed] });
}

async function handleBuyPower(message, args) {
  if (!args[0]) {
    return await message.reply('Usage: !buypower <powerup_id>\nExample: !buypower skip_turn');
  }

  const powerupId = args[0].toLowerCase();
  const powerup = POWERUPS[powerupId];

  if (!powerup) {
    return await message.reply('Power-up not found! Use !shop to see available power-ups.');
  }

  const player = getPlayer(message.author.id);

  if (player.coins < powerup.cost) {
    return await message.reply(`Not enough coins! You need ${powerup.cost} coins but only have ${player.coins}.`);
  }

  player.coins -= powerup.cost;
  player.powerups[powerupId] = (player.powerups[powerupId] || 0) + 1;
  updatePlayer(message.author.id, player);

  await message.reply(`✅ Purchased ${powerup.emoji} ${powerup.name} for ${powerup.cost} coins!\nUse !use ${powerupId} during your turn to activate it.`);
}

async function handleUsePower(message, args) {
  if (!args[0]) {
    return await message.reply('Usage: !use <powerup_id>\nExample: !use skip_turn');
  }

  const powerupId = args[0].toLowerCase();
  const { getGame } = require('../game/roulette');
  const game = getGame(message.channel.id);
  
  const result = game.usePowerup(message.author.id, powerupId);
  
  if (result.success) {
    if (result.message) {
      await message.reply(result.message);
    } else {
      const powerup = POWERUPS[result.powerupType];
      await message.reply(`${powerup.emoji} ${powerup.name} activated!`);
    }
  } else {
    await message.reply(result.message);
  }
}

module.exports = {
  handleProfile,
  handleLeaderboard,
  handleShop,
  handleBuyPower,
  handleUsePower
};
