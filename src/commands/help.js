const { EmbedBuilder } = require('discord.js');

async function handleHelp(message) {
  const embed = new EmbedBuilder()
    .setColor('#ff6b6b')
    .setTitle('🎯 Russian Roulette Bot - Commands')
    .setDescription('Welcome to Russian Roulette! Here are all available commands:')
    .addFields(
      {
        name: '🎮 Game Commands',
        value: '`!spin` - Start a new Russian Roulette game\n`!join` - Join the current game\n`!shoot` - Take your shot (during your turn)\n`!status` - Check game status',
        inline: false
      },
      {
        name: '🃏 Card Commands',
        value: '`!cards` - View all available cards\n`!mycards` - View your card collection\n`!buy <card_id>` - Purchase a card\n`!equip <card_id>` - Equip a card\n`!ability` - Use your card\'s special ability (The Thinker only)',
        inline: false
      },
      {
        name: '💰 Economy Commands',
        value: '`!profile [@user]` - View player profile\n`!leaderboard` - View top players\n`!shop` - View power-up shop\n`!buypower <powerup_id>` - Buy a power-up\n`!use <powerup_id>` - Use a power-up (during your turn)',
        inline: false
      },
      {
        name: '⚔️ Team Commands',
        value: '`!team create <name>` - Create a team\n`!team join <name>` - Join a team\n`!team leave` - Leave your team',
        inline: false
      },
      {
        name: '🎁 Daily & Challenges',
        value: '`!daily` - Claim daily rewards\n`!challenge` - View/claim current challenge',
        inline: false
      },
      {
        name: '💬 Custom Roasts',
        value: '`!roast add <text>` - Submit a custom roast\n`!roast list` - View approved roasts\n`!roast pending` - View pending roasts (admin)\n`!roast approve <number>` - Approve roast (admin)\n`!roast reject <number>` - Reject roast (admin)',
        inline: false
      }
    )
    .setFooter({ text: 'Have fun and may the odds be ever in your favor!' });

  await message.reply({ embeds: [embed] });
}

module.exports = { handleHelp };
