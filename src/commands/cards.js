const { EmbedBuilder } = require('discord.js');
const { CARDS } = require('../models/cards');
const { getPlayer, updatePlayer } = require('../utils/database');

async function handleCards(message) {
  const embed = new EmbedBuilder()
    .setColor('#0099ff')
    .setTitle('🃏 Available Character Cards')
    .setDescription('Each card has unique abilities and stats!');

  for (const card of Object.values(CARDS)) {
    embed.addFields({
      name: `${card.name} - ${card.rarity} (OVR: ${card.ovr})`,
      value: `**Ability:** ${card.ability}\n${card.abilityDescription}\n**Stats:** Luck ${card.luck} | Charm ${card.charm} | XP Bonus ${card.xpBonus}x\n**Price:** ${card.price} coins`,
      inline: false
    });
  }

  await message.reply({ embeds: [embed] });
}

async function handleMyCards(message) {
  const player = getPlayer(message.author.id);
  const ownedCards = player.ownedCards.map(id => CARDS[id]);
  
  const embed = new EmbedBuilder()
    .setColor('#00ff00')
    .setTitle(`${message.author.username}'s Card Collection`)
    .setDescription(`Equipped: ${CARDS[player.equippedCard].name}`);

  for (const card of ownedCards) {
    const equipped = card.id === player.equippedCard ? '⭐' : '';
    embed.addFields({
      name: `${card.name} ${equipped}`,
      value: `${card.rarity} | OVR: ${card.ovr}\n${card.abilityDescription}`,
      inline: true
    });
  }

  await message.reply({ embeds: [embed] });
}

async function handleBuyCard(message, args) {
  if (!args[0]) {
    return await message.reply('Usage: !buy <card_id>\nExample: !buy lucky_luke');
  }

  const cardId = args[0].toLowerCase();
  const card = CARDS[cardId];

  if (!card) {
    return await message.reply('Card not found! Use !cards to see available cards.');
  }

  const player = getPlayer(message.author.id);

  if (player.ownedCards.includes(cardId)) {
    return await message.reply('You already own this card!');
  }

  if (player.coins < card.price) {
    return await message.reply(`Not enough coins! You need ${card.price} coins but only have ${player.coins}.`);
  }

  player.coins -= card.price;
  player.ownedCards.push(cardId);
  updatePlayer(message.author.id, player);

  await message.reply(`✅ Purchased ${card.name} for ${card.price} coins!\nUse !equip ${cardId} to use this card.`);
}

async function handleEquip(message, args) {
  if (!args[0]) {
    return await message.reply('Usage: !equip <card_id>\nExample: !equip lucky_luke');
  }

  const cardId = args[0].toLowerCase();
  const card = CARDS[cardId];

  if (!card) {
    return await message.reply('Card not found!');
  }

  const player = getPlayer(message.author.id);

  if (!player.ownedCards.includes(cardId)) {
    return await message.reply('You don\'t own this card! Use !buy to purchase it.');
  }

  player.equippedCard = cardId;
  updatePlayer(message.author.id, player);

  await message.reply(`✅ Equipped ${card.name}!`);
}

module.exports = {
  handleCards,
  handleMyCards,
  handleBuyCard,
  handleEquip
};
