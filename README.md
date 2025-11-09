# 🎯 Russian Roulette Discord Bot

A feature-rich Discord bot that brings the thrill of Russian Roulette to your server with character cards, economy system, and team modes!

## Features

### 🎮 Core Gameplay
- **Russian Roulette**: 6-chamber revolver with 1-2 random bullets
- Players join with `!join` and take turns with `!shoot`
- Last player standing wins coins and XP!

### 🃏 Character Cards
- **Lucky Luke** (Rare): 10% dodge chance
- **The Thinker** (Epic): Predict ability to skip a turn
- **Drama Queen** (Common): Double roast when killed
- **Vampire** (Epic): Steals 10% coins from previous survivor
- **Bot Lover** (Rare): Only gives compliments, earns bonus coins

### 💰 Economy System
- Earn coins by winning, surviving, and completing challenges
- XP and leveling system with progression rewards
- Purchase new cards and power-ups

### 🧨 Power-Ups
- **Skip Turn**: Avoid your shot once
- **Jam Gun**: Force next player to take 2 shots
- **Pray**: +5% survival chance for one turn

### ⚔️ Team Mode
- Create teams and compete together
- Team buffs for card combinations
- Last team standing wins!

### 📊 Stats & Leaderboards
- Track wins, deaths, coins, and levels
- Leaderboards for top players
- Personal fastest death records

### 🎁 Daily Rewards
- Claim daily coins and XP
- Streak bonuses for consecutive days
- Challenge system with special rewards

### 💬 Roast & Compliment Engine
- Context-aware messages based on death timing
- Card-specific roasts and compliments
- Player-submitted custom roasts (admin approval)

## Commands

### Game Commands
- `!spin` - Start a new game
- `!join` - Join the current game
- `!shoot` - Take your shot
- `!status` - Check game status

### Card Commands
- `!cards` - View available cards
- `!mycards` - View your collection
- `!buy <card_id>` - Purchase a card
- `!equip <card_id>` - Equip a card

### Economy Commands
- `!profile [@user]` - View profile
- `!leaderboard` - View rankings
- `!shop` - View power-up shop
- `!buypower <id>` - Buy power-up
- `!use <id>` - Use power-up

### Team Commands
- `!team create <name>` - Create team
- `!team join <name>` - Join team
- `!team leave` - Leave team

### Other Commands
- `!daily` - Claim daily rewards
- `!challenge` - View challenge
- `!roast add <text>` - Submit roast
- `!help` - Show all commands

## Setup

1. **Create a Discord Bot**:
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application
   - Go to "Bot" section and create a bot
   - Enable "Message Content Intent" under Privileged Gateway Intents
   - Copy your bot token

2. **Add Bot Token**:
   - Add your Discord bot token as a secret named `DISCORD_TOKEN`

3. **Invite Bot to Server**:
   - Go to OAuth2 > URL Generator
   - Select scopes: `bot`
   - Select permissions: `Send Messages`, `Read Messages`, `Embed Links`
   - Use the generated URL to invite the bot

4. **Run the Bot**:
   - The bot will start automatically
   - Type `!help` in any channel to get started!

## Technologies

- Node.js
- Discord.js v14
- Node-cron for scheduled tasks
- JSON file storage for data persistence

## License

MIT
