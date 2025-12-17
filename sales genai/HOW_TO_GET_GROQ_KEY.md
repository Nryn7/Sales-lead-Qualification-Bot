# How to Get a Free Groq API Key (Recommended)

**Groq** is the best alternative for your project.
- **⚡ Super Fast:** It is the fastest AI inference chip in the world.
- **💸 Free Tier:** Currently offers a very generous free tier for models like LLaMA 3.
- **✅ Compatible:** Works with your existing OpenAI-styled code.

## Step 1: Create a Groq Account

1. Go to [https://console.groq.com/login](https://console.groq.com/login)
2. Sign up with your email or Google/GitHub account.

## Step 2: Create an API Key

1. Once logged in, go to the **"API Keys"** section in the left sidebar.
2. Click **"Create API Key"**.
3. Name it (e.g., "SalesBot").
4. Click **"Submit"**.
5. **Copy the key** (it starts with `gsk_`).
   - *Note: Do not confuse this with Google's `gsk_` keys, they just share a prefix!*

## Step 3: Update Your App

1. Open `d:\sales genai\config.js`.
2. Find the API configuration section.
3. Replace the key with your new Groq key:

```javascript
  API: {
    ENDPOINT: 'https://api.groq.com/openai/v1/chat/completions', // Already updated for you!
    MODEL: 'llama3-8b-8192', // Already updated for you!
    // ...
    HARDCODED_KEY: 'gsk_YOUR_NEW_KEY_HERE' // <--- PASTE HERE
  },
```

## Step 4: Test

1. Refresh your chatbot page.
2. Send a message.
3. Enjoy blazing fast responses! 🚀
