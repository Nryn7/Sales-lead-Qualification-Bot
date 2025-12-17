const fs = require('fs');
const path = require('path');

function parseDotEnv(content) {
  const env = {};
  content.split(/\r?\n/).forEach(line => {
    line = line.trim();
    if (!line || line.startsWith('#')) return;
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      const value = match[2].trim();
      env[key] = value;
    }
  });
  return env;
}

try {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) {
    console.error('.env file not found at', envPath);
    process.exit(2);
  }

  const text = fs.readFileSync(envPath, 'utf8');
  const env = parseDotEnv(text);
  const key = env.GROQ_API_KEY;
  if (!key) {
    console.error('GROQ_API_KEY not found in .env');
    process.exit(3);
  }

  // Mask key for display: show first 6 and last 4
  const show = key.length > 10 ? `${key.slice(0,6)}...${key.slice(-4)}` : key;
  console.log('GROQ_API_KEY found:', show);
  process.exit(0);
} catch (err) {
  console.error('Error checking .env:', err.message);
  process.exit(1);
}
