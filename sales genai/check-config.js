const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, 'config.js');
if (!fs.existsSync(configPath)) {
  console.error('config.js not found');
  process.exit(2);
}

const content = fs.readFileSync(configPath, 'utf8');

// Try to detect HARDCODED_KEY value (simple regex)
const match = content.match(/HARDCODED_KEY:\s*(null|['"]([^'"]+)['"])/);
if (!match) {
  console.error('Could not detect HARDCODED_KEY in config.js');
  process.exit(3);
}

const value = match[1] === 'null' ? null : match[2];
if (value === null) {
  console.log('CONFIG.API.HARDCODED_KEY is null in config.js (good)');
} else {
  console.log('CONFIG.API.HARDCODED_KEY contains a value (masked):', value.length > 10 ? `${value.slice(0,6)}...${value.slice(-4)}` : value);
}

// Check .env for GROQ key
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const envText = fs.readFileSync(envPath, 'utf8');
  const envMatch = envText.match(/GROQ_API_KEY=(.+)/);
  if (envMatch) {
    const groq = envMatch[1].trim();
    console.log('Found GROQ_API_KEY in .env:', groq.length > 10 ? `${groq.slice(0,6)}...${groq.slice(-4)}` : groq);
    // Check if config.applyEnv would map it
    const applyEnvMatch = content.match(/CONFIG.applyEnv[\s\S]*?if \(env.GROQ_API_KEY\) \{[\s\S]*?CONFIG.API.HARDCODED_KEY = env.GROQ_API_KEY;[\s\S]*?\}/);
    if (applyEnvMatch) {
      console.log('config.js applyEnv maps GROQ_API_KEY into CONFIG.API.HARDCODED_KEY.');
      process.exit(0);
    } else {
      console.warn('config.js does not map GROQ_API_KEY into CONFIG.API.HARDCODED_KEY.');
      process.exit(4);
    }
  } else {
    console.warn('No GROQ_API_KEY found in .env');
    process.exit(5);
  }
} else {
  console.warn('.env file not found');
  process.exit(6);
}
