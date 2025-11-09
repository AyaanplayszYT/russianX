const { getGame } = require('../game/roulette');

async function handleEnd(message) {
  const game = getGame(message.channel.id);
  if (!game.active) {
    await message.reply('No active game to end!');
    return;
  }
  game.active = false;
  await message.reply('Game has been forcefully ended. Use !spin to start a new game.');
}

module.exports = { handleEnd };
