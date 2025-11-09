const POWERUPS = {
  skip_turn: {
    id: 'skip_turn',
    name: 'Skip Turn',
    description: 'Skip your shot once',
    cost: 100,
    emoji: '⏭️'
  },
  jam_gun: {
    id: 'jam_gun',
    name: 'Jam Gun',
    description: 'Forces the next player to take 2 shots',
    cost: 150,
    emoji: '🔧'
  },
  pray: {
    id: 'pray',
    name: 'Pray',
    description: 'Slightly raises survival chance this turn (+5%)',
    cost: 50,
    emoji: '🙏'
  }
};

module.exports = { POWERUPS };
