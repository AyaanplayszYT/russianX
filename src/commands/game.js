const { getGame } = require('../game/roulette');

async function handleSpin(message) {
  const game = getGame(message.channel.id);
  const result = game.start();
  await message.reply(result.message);
}

async function handleJoin(message) {
  const game = getGame(message.channel.id);
  const result = game.addPlayer(message.author.id, message.author.username);
  await message.reply(result.message);
}

async function handleShoot(message) {
  const game = getGame(message.channel.id);
  const result = await game.shoot(message.author.id);
  
  if (result.success) {
    await message.reply(result.message);
  } else {
    await message.reply(result.message);
  }
}

async function handleStatus(message) {
  const game = getGame(message.channel.id);
  const status = game.getStatus();
  await message.reply(status);
}

module.exports = {
  handleSpin,
  handleJoin,
  handleShoot,
  handleStatus
};
