const { getPlayer } = require('../utils/database');

async function handleBal(message) {
  const userId = message.author.id;
  const player = getPlayer(userId);
  if (!player) {
    await message.reply('You do not have a profile yet. Join a game to create one!');
    return;
  }
  await message.reply(`💰 **${message.author.username}'s Balance:** ${player.coins} coins`);
}

module.exports = { handleBal };
