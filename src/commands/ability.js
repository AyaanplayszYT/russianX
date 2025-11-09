const { getGame } = require('../game/roulette');

async function handleAbility(message) {
  const game = getGame(message.channel.id);
  const result = game.useAbility(message.author.id);
  
  if (result.success) {
    await message.reply(result.message);
  } else {
    await message.reply(result.message);
  }
}

module.exports = { handleAbility };
