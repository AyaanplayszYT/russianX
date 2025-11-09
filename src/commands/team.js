const { getGame } = require('../game/roulette');

async function handleTeamCreate(message, args) {
  if (!args[0]) {
    return await message.reply('Usage: !team create <team_name>');
  }

  const teamName = args.slice(0).join(' ');
  const game = getGame(message.channel.id);
  const result = game.createTeam(message.author.id, teamName);
  await message.reply(result.message);
}

async function handleTeamJoin(message, args) {
  if (!args[0]) {
    return await message.reply('Usage: !team join <team_name>');
  }

  const teamName = args.slice(0).join(' ');
  const game = getGame(message.channel.id);
  const result = game.joinTeam(message.author.id, message.author.username, teamName);
  await message.reply(result.message);
}

async function handleTeamLeave(message) {
  const game = getGame(message.channel.id);
  const result = game.leaveTeam(message.author.id);
  await message.reply(result.message);
}

async function handleTeam(message, args) {
  if (!args[0]) {
    return await message.reply('Team Commands:\n!team create <name> - Create a team\n!team join <name> - Join a team\n!team leave - Leave your team');
  }

  const subcommand = args[0].toLowerCase();
  const subArgs = args.slice(1);

  switch (subcommand) {
    case 'create':
      await handleTeamCreate(message, subArgs);
      break;
    case 'join':
      await handleTeamJoin(message, subArgs);
      break;
    case 'leave':
      await handleTeamLeave(message);
      break;
    default:
      await message.reply('Unknown team command. Use: create, join, or leave');
  }
}

module.exports = {
  handleTeam
};
