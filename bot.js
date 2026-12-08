
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder } = require('discord.js');
const crypto = require('crypto');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName('generate')
    .setDescription('Generate a new key'),

  new SlashCommandBuilder()
    .setName('redeem')
    .setDescription('Redeem a key')
    .addStringOption(option =>
      option.setName('key')
        .setDescription('Enter your key')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('check')
    .setDescription('Check key system')
];

const keys = new Set();

client.once('ready', async () => {
  console.log(`Online: ${client.user.tag}`);

  const rest = new REST({ version: '10' })
    .setToken(process.env.DISCORD_TOKEN);

  try {
    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID
      ),
      { body: commands.map(command => command.toJSON()) }
    );

    console.log('Commands registered!');
  } catch (error) {
    console.error(error);
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'generate') {
    if (!interaction.memberPermissions.has('Administrator')) {
      return interaction.reply({
        content: 'Admin only!',
        ephemeral: true
      });
    }

    const key = crypto.randomBytes(12).toString('hex');
    keys.add(key);

    return interaction.reply({
      content: `Your key: ${key}`,
      ephemeral: true
    });
  }

  if (interaction.commandName === 'redeem') {
    const key = interaction.options.getString('key');

    if (keys.has(key)) {
      keys.delete(key);
      return interaction.reply('Key redeemed successfully!');
    }

    return interaction.reply('Invalid or already used key!');
  }

  if (interaction.commandName === 'check') {
    return interaction.reply('Key system is online!');
  }
});

client.login(process.env.DISCORD_TOKEN);
