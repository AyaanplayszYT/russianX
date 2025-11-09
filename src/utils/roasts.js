const ROASTS = {
  early: [
    "That click was louder than your social life.",
    "You finally found something you're good at — dying.",
    "Luck left the chat. You didn't.",
    "Well, that was quick. Just like your lifespan.",
    "You died faster than your phone battery at 1%.",
    "F in the chat... Actually, never mind.",
    "Your aim in life is as good as your luck in this game.",
    "Even the bullet felt sorry for you.",
    "That was embarrassing to watch.",
    "You had one job. Well, you had none now."
  ],
  mid: [
    "Not bad, but still dead.",
    "You tried. That's what counts... right?",
    "Average performance, below average result.",
    "The bullet chose wisely.",
    "Mediocrity has never looked so fatal.",
    "You lasted longer than expected. Not saying much though.",
    "Somewhere between impressive and forgettable. Guess which.",
    "At least you made it to the middle. Of the coffin line.",
    "You died as you lived: adequately."
  ],
  late: [
    "So close, yet so dead.",
    "You were this close to greatness. Emphasis on 'were'.",
    "Second place is just first loser. You're not even second.",
    "The final stretch claimed another victim.",
    "You fought well. Keyword: fought.",
    "History will remember you... wait, no it won't.",
    "Almost made it. Story of your life.",
    "You can see the finish line from the grave.",
    "The universe said 'not today, champion'."
  ],
  dramaQueen: [
    "💅 And just like that, the drama ends... with a BANG! 💅",
    "💅 You lived dramatically, you died dramatically. 10/10 performance! 💅",
    "💅 *Oscar-worthy death scene* Unfortunately, the Academy isn't watching. 💅",
    "💅 That death had more drama than a soap opera finale! 💅",
    "💅 You died like the star you think you are! 💅"
  ]
};

const COMPLIMENTS = {
  standard: [
    "You took that like a champ.",
    "You died beautifully, like a movie scene.",
    "Gone but not forgotten (mostly forgotten though).",
    "Respect. You went out with style.",
    "That was actually impressive. RIP.",
    "A warrior's death. Honorable.",
    "You'll be remembered... until the next round.",
    "Not everyone can die with such grace.",
    "You were too good for this world. Or too unlucky.",
    "Legend status: pending approval."
  ],
  botLover: [
    "🤖 What a noble soul! You played with heart! 🤖",
    "🤖 Even in death, you shine bright! Well done! 🤖",
    "🤖 Your kindness will be remembered forever! 🤖",
    "🤖 A beautiful spirit, gone but never forgotten! 🤖",
    "🤖 You brought joy to everyone. Thank you! 🤖",
    "🤖 The world is a better place because of you! 🤖"
  ],
  survivor: [
    "Click. Another survivor.",
    "Luck is on your side... for now.",
    "The chamber was empty. Your head wasn't.",
    "You live to die another day.",
    "Survived, but the next chamber awaits.",
    "Not today, death. Not today.",
    "*Click* The sound of relief.",
    "Dodged the bullet. Literally."
  ]
};

function getRandomRoast(deathPosition, totalPlayers, cardId = null) {
  const { loadCustomRoasts } = require('./database');
  const customRoasts = loadCustomRoasts();
  
  if (cardId === 'drama_queen') {
    const roast1 = ROASTS.dramaQueen[Math.floor(Math.random() * ROASTS.dramaQueen.length)];
    const roast2 = ROASTS.dramaQueen[Math.floor(Math.random() * ROASTS.dramaQueen.length)];
    return `${roast1}\n${roast2}`;
  }

  const deathRatio = deathPosition / totalPlayers;
  let roastList;
  
  if (deathRatio < 0.33) {
    roastList = [...ROASTS.early];
  } else if (deathRatio < 0.67) {
    roastList = [...ROASTS.mid];
  } else {
    roastList = [...ROASTS.late];
  }
  
  if (customRoasts.approved.length > 0) {
    roastList.push(...customRoasts.approved.map(r => r.text));
  }
  
  return roastList[Math.floor(Math.random() * roastList.length)];
}

function getRandomCompliment(cardId = null) {
  const { loadCustomRoasts } = require('./database');
  const customRoasts = loadCustomRoasts();
  
  if (cardId === 'bot_lover') {
    return COMPLIMENTS.botLover[Math.floor(Math.random() * COMPLIMENTS.botLover.length)];
  }
  
  let complimentList = [...COMPLIMENTS.standard];
  
  if (customRoasts.approved.length > 0) {
    complimentList.push(...customRoasts.approved.map(r => r.text));
  }
  
  return complimentList[Math.floor(Math.random() * complimentList.length)];
}

function getSurvivorMessage() {
  return COMPLIMENTS.survivor[Math.floor(Math.random() * COMPLIMENTS.survivor.length)];
}

module.exports = {
  ROASTS,
  COMPLIMENTS,
  getRandomRoast,
  getRandomCompliment,
  getSurvivorMessage
};
