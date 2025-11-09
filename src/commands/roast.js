const { loadCustomRoasts, saveCustomRoasts, getPlayer, updatePlayer } = require('../utils/database');

async function handleRoastAdd(message, args) {
  if (!args[0]) {
    return await message.reply('Usage: !roast add <your roast here>');
  }

  const roastText = args.join(' ');
  
  if (roastText.length < 10) {
    return await message.reply('Roast is too short! Make it at least 10 characters.');
  }

  if (roastText.length > 200) {
    return await message.reply('Roast is too long! Keep it under 200 characters.');
  }

  const roasts = loadCustomRoasts();
  roasts.pending.push({
    text: roastText,
    author: message.author.id,
    authorName: message.author.username,
    timestamp: new Date().toISOString()
  });
  saveCustomRoasts(roasts);

  await message.reply('✅ Your roast has been submitted for review!\nIf approved, you\'ll earn 50 coins!');
}

async function handleRoastList(message) {
  const roasts = loadCustomRoasts();
  
  if (roasts.approved.length === 0) {
    return await message.reply('No approved custom roasts yet! Use !roast add to submit one.');
  }

  const roastList = roasts.approved.slice(0, 10).map((r, i) => `${i + 1}. "${r.text}" - by ${r.authorName}`).join('\n');
  await message.reply(`**Approved Custom Roasts:**\n${roastList}`);
}

async function handleRoastPending(message) {
  const roasts = loadCustomRoasts();
  
  if (roasts.pending.length === 0) {
    return await message.reply('No pending roasts to review!');
  }

  const pendingList = roasts.pending.map((r, i) => `${i + 1}. "${r.text}" - by ${r.authorName}`).join('\n');
  await message.reply(`**Pending Roasts:**\n${pendingList}\n\nAdmins can use !roast approve <number> or !roast reject <number>`);
}

async function handleRoastApprove(message, args) {
  if (!message.member.permissions.has('ADMINISTRATOR')) {
    return await message.reply('Only admins can approve roasts!');
  }

  const index = parseInt(args[0]) - 1;
  const roasts = loadCustomRoasts();

  if (index < 0 || index >= roasts.pending.length) {
    return await message.reply('Invalid roast number!');
  }

  const approvedRoast = roasts.pending.splice(index, 1)[0];
  roasts.approved.push(approvedRoast);
  saveCustomRoasts(roasts);

  const author = getPlayer(approvedRoast.author);
  author.coins += 50;
  updatePlayer(approvedRoast.author, author);

  await message.reply(`✅ Roast approved! ${approvedRoast.authorName} earned 50 coins!`);
}

async function handleRoastReject(message, args) {
  if (!message.member.permissions.has('ADMINISTRATOR')) {
    return await message.reply('Only admins can reject roasts!');
  }

  const index = parseInt(args[0]) - 1;
  const roasts = loadCustomRoasts();

  if (index < 0 || index >= roasts.pending.length) {
    return await message.reply('Invalid roast number!');
  }

  const rejectedRoast = roasts.pending.splice(index, 1)[0];
  saveCustomRoasts(roasts);

  await message.reply(`❌ Roast by ${rejectedRoast.authorName} has been rejected.`);
}

async function handleRoast(message, args) {
  if (!args[0]) {
    return await message.reply('Roast Commands:\n!roast add <text> - Submit a custom roast\n!roast list - View approved roasts\n!roast pending - View pending roasts (admin)\n!roast approve <number> - Approve a roast (admin)\n!roast reject <number> - Reject a roast (admin)');
  }

  const subcommand = args[0].toLowerCase();
  const subArgs = args.slice(1);

  switch (subcommand) {
    case 'add':
      await handleRoastAdd(message, subArgs);
      break;
    case 'list':
      await handleRoastList(message);
      break;
    case 'pending':
      await handleRoastPending(message);
      break;
    case 'approve':
      await handleRoastApprove(message, subArgs);
      break;
    case 'reject':
      await handleRoastReject(message, subArgs);
      break;
    default:
      await message.reply('Unknown roast command. Use: add, list, pending, approve, or reject');
  }
}

module.exports = {
  handleRoast
};
