const CARDS = {
  lucky_luke: {
    id: 'lucky_luke',
    name: '🎩 Lucky Luke',
    rarity: 'Rare',
    ovr: 82,
    luck: 15,
    charm: 10,
    xpBonus: 1.2,
    ability: 'Dodge Chance',
    abilityDescription: '10% chance to avoid death',
    price: 500
  },
  the_thinker: {
    id: 'the_thinker',
    name: '🧠 The Thinker',
    rarity: 'Epic',
    ovr: 90,
    luck: 12,
    charm: 15,
    xpBonus: 1.5,
    ability: 'Predict',
    abilityDescription: '1 use per game to skip a turn',
    price: 800
  },
  drama_queen: {
    id: 'drama_queen',
    name: '💅 Drama Queen',
    rarity: 'Common',
    ovr: 75,
    luck: 8,
    charm: 20,
    xpBonus: 1.1,
    ability: 'Overkill Roast',
    abilityDescription: 'Generates a double roast when killed',
    price: 200
  },
  vampire: {
    id: 'vampire',
    name: '🧛 Vampire',
    rarity: 'Epic',
    ovr: 88,
    luck: 10,
    charm: 12,
    xpBonus: 1.4,
    ability: 'Vengeful',
    abilityDescription: 'Steals 10% of coins from previous survivor',
    price: 750
  },
  bot_lover: {
    id: 'bot_lover',
    name: '🤖 Bot Lover',
    rarity: 'Rare',
    ovr: 80,
    luck: 11,
    charm: 18,
    xpBonus: 1.3,
    ability: 'Kind Soul',
    abilityDescription: 'Only compliments others, +20 coins per compliment given',
    price: 600
  }
};

const STARTER_CARD = 'drama_queen';

module.exports = { CARDS, STARTER_CARD };
