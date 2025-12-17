# How to Get a Valid OpenAI API Key

Follow these steps to obtain a working OpenAI API key for your Sales Lead Qualification Bot:

## Step 1: Create an OpenAI Account

1. Go to [https://platform.openai.com/signup](https://platform.openai.com/signup)
2. Sign up with your email address or use Google/Microsoft account
3. Verify your email address
4. Complete the registration process

## Step 2: Add Payment Method

⚠️ **Important:** OpenAI requires a payment method to use the API, even for small usage.

1. Log in to [https://platform.openai.com](https://platform.openai.com)
2. Click on your profile icon (top right)
3. Select **"Billing"** from the dropdown
4. Click **"Add payment method"**
5. Enter your credit/debit card details
6. Set up a usage limit (recommended: start with $5-10)

## Step 3: Generate API Key

1. Navigate to [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Click **"+ Create new secret key"**
3. Give your key a name (e.g., "Sales Bot")
4. Click **"Create secret key"**
5. **IMPORTANT:** Copy the key immediately - you won't be able to see it again!
   - The key will start with `sk-` or `sk-proj-`
   - Example format: `sk-proj-abc123def456...`

## Step 4: Add API Key to Your Application

1. Open `d:\sales genai\config.js` in a text editor
2. Find line 21 where it says `HARDCODED_KEY:`
3. Replace the existing key with your new OpenAI key:

```javascript
HARDCODED_KEY: 'sk-proj-YOUR_NEW_KEY_HERE'
```

4. Save the file
5. Refresh your chatbot page (`chatbot.html`)
6. The chatbot should now work!

## Step 5: Test Your Chatbot

1. Open `chatbot.html` in your browser
2. Type a test message like "Hello"
3. You should receive a response from the AI

## Pricing Information

OpenAI charges based on usage:

- **GPT-3.5-Turbo:** ~$0.002 per 1,000 tokens
- **Average conversation:** ~500-1,000 tokens
- **Estimated cost:** $0.001-$0.002 per conversation

**Example:** $5 credit = approximately 2,500-5,000 conversations

## Troubleshooting

### Error: "Invalid API key"
- Make sure you copied the entire key (starts with `sk-`)
- Check for extra spaces before/after the key
- Verify your OpenAI account has billing enabled

### Error: "Insufficient quota"
- Add credits to your OpenAI account
- Check your usage limits in the billing section

### Error: "Rate limit exceeded"
- You're making too many requests too quickly
- Wait a few seconds and try again
- Consider upgrading your plan for higher limits

## Security Best Practices

⚠️ **Never share your API key publicly!**

- Don't commit the key to GitHub or public repositories
- The `.gitignore` file is already set up to protect your `.env` file
- For production, move the API key to server-side code

## Alternative: Free Testing

If you want to test without paying:

1. OpenAI offers **$5 free credit** for new accounts (expires after 3 months)
2. This is enough for testing your chatbot
3. After testing, you can add a payment method for continued use

## Need Help?

- OpenAI Documentation: [https://platform.openai.com/docs](https://platform.openai.com/docs)
- OpenAI Community: [https://community.openai.com](https://community.openai.com)
- Pricing Details: [https://openai.com/pricing](https://openai.com/pricing)

---

**Once you have a valid API key, your chatbot will work perfectly!** 🚀
