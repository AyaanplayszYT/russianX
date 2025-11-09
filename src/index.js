require('dotenv').config();  // Add this line first
const { Client, GatewayIntentBits } = require('discord.js');
const cron = require('node-cron');
const { ensureDataFiles } = require('./utils/database');
const { handleSpin, handleJoin, handleShoot, handleStatus } = require('./commands/game');
const { handleCards, handleMyCards, handleBuyCard, handleEquip } = require('./commands/cards');
const { handleProfile, handleLeaderboard, handleShop, handleBuyPower, handleUsePower } = require('./commands/economy');
const { handleDaily, handleChallenge } = require('./commands/daily');
const { handleTeam } = require('./commands/team');
const { handleRoast } = require('./commands/roast');
const { handleHelp } = require('./commands/help');
const { handleAbility } = require('./commands/ability');
const { handleBal } = require('./commands/bal');
const { handleEnd } = require('./commands/end');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

ensureDataFiles();

client.on('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  console.log(`🎯 Russian Roulette Bot is ready!`);
  console.log(`📊 Serving ${client.guilds.cache.size} servers`);
  
  client.user.setActivity('!help for commands', { type: 'PLAYING' });
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (!message.content.startsWith('!')) return;

  const args = message.content.slice(1).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  try {
    switch (command) {
      case 'help':
        await handleHelp(message);
        break;

      case 'spin':
        await handleSpin(message);
        break;
      case 'join':
        await handleJoin(message);
        break;
      case 'shoot':
        await handleShoot(message);
        break;
      case 'status':
        await handleStatus(message);
        break;

      case 'cards':
        await handleCards(message);
        break;
      case 'mycards':
        await handleMyCards(message);
        break;
      case 'buy':
        await handleBuyCard(message, args);
        break;
      case 'equip':
        await handleEquip(message, args);
        break;

      case 'profile':
      case 'stats':
        await handleProfile(message, args);
        break;
      case 'leaderboard':
      case 'lb':
        await handleLeaderboard(message);
        break;
      case 'shop':
        await handleShop(message);
        break;
      case 'buypower':
        await handleBuyPower(message, args);
        break;
      case 'use':
        await handleUsePower(message, args);
        break;

      case 'daily':
        await handleDaily(message);
        break;
      case 'challenge':
        await handleChallenge(message);
        break;

      case 'team':
        await handleTeam(message, args);
        break;

      case 'roast':
        await handleRoast(message, args);
        break;

      case 'ability':
        await handleAbility(message);
        break;

      case 'bal':
      case 'balance':
        await handleBal(message);
        break;
      case 'end':
        await handleEnd(message);
        break;
      case 'ping':
        await message.reply(`Pong! 🏓 Latency: ${client.ws.ping}ms`);
        break;

      default:
        break;
    }
  } catch (error) {
    console.error('Error handling command:', error);
    await message.reply('An error occurred while processing your command. Please try again.');
  }
});

cron.schedule('0 0 * * *', () => {
  console.log('🕐 Daily reset triggered');
});

const token = process.env.DISCORD_TOKEN;

if (!token) {
  console.error('❌ ERROR: DISCORD_TOKEN environment variable not found!');
  console.error('Please add your Discord bot token as a secret named DISCORD_TOKEN');
  process.exit(1);
}

client.login(token).catch(error => {
  console.error('❌ Failed to login:', error);
  console.error('Make sure your DISCORD_TOKEN is valid!');
  process.exit(1);
});
