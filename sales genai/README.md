# Sales Lead Qualification Bot

A professional web application that automates sales lead qualification through structured forms and AI-powered conversational interaction.

## 🌟 Features

### Lead Application Form
- **Dynamic Form Generation**: Professionally designed form with comprehensive qualification questions
- **Real-time Validation**: Client-side validation for all input fields
- **Local Data Storage**: Secure localStorage for lead data persistence
- **Priority Scoring**: Automatic lead prioritization based on experience, budget, and timeline

### Admin Panel
- **Secure Authentication**: Password-protected admin access (default: `admin123`)
- **Lead Management**: View, filter, and review all submitted leads
- **Advanced Filtering**: Search by name/email/company, filter by experience and timeline
- **Data Export**: Export leads to CSV for external analysis
- **Statistics Dashboard**: Real-time stats showing total leads and priority distribution

### AI-Powered Chatbot
- **Dual-Mode Operation**:
  - 🎯 **Lead Qualification Mode**: Structured questions about business needs, budget, timeline, and decision-making
  - 💬 **Companion Mode**: General conversational assistant for sales-related questions
- **OpenAI Integration**: Uses GPT-3.5-turbo for intelligent conversations
- **Secure API Key Management**: Encrypted storage with user-provided API key
- **Conversation History**: Persistent chat history during session
- **Responsive UI**: Fixed-position chat interface with smooth scrolling

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- An OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Installation

1. **Download/Clone the project** to your local machine

2. **Open the application**:
   - Simply open `index.html` in your web browser
   - No server setup required - it's a fully client-side application!

3. **Set up your API key** (for chatbot functionality):
   - Navigate to the chatbot page
   - Enter your OpenAI API key when prompted
   - The key will be encrypted and stored securely in your browser

### File Structure

```
sales-lead-qualification-bot/
├── index.html          # Main page with lead form and admin panel
├── chatbot.html        # AI chatbot interface
├── styles.css          # Complete design system and styling
├── config.js           # Application configuration and settings
├── app.js              # Main application logic
├── chatbot.js          # Chatbot functionality and AI integration
└── README.md           # This file
```

## 📖 Usage Guide

### For Applicants

1. **Fill Out the Application Form**:
   - Open `index.html`
   - Complete all required fields (marked with *)
   - Submit your application

2. **Chat with the AI Assistant**:
   - Click "Continue to Chatbot" or navigate to `chatbot.html`
   - Enter your OpenAI API key (first time only)
   - Choose between Lead Qualification or Companion mode
   - Start chatting!

### For Administrators

1. **Access Admin Panel**:
   - Click the "🔐 Admin" button in the top-right corner
   - Enter password: `admin123` (change this in production!)

2. **Manage Leads**:
   - View all submitted leads with priority badges
   - Use filters to find specific leads
   - Export data to CSV for further analysis

3. **Change Admin Password**:
   - Open `config.js`
   - Update `ADMIN_PASSWORD_HASH` with a new hash
   - Use the `simpleHash()` function to generate a hash

## 🔒 Security Considerations

### Current Implementation (Academic/Demo)
- **API Key**: Encrypted using XOR cipher and stored in localStorage
- **Admin Password**: Simple hash comparison (MD5-style)
- **Data Storage**: Client-side localStorage

### For Production Use
⚠️ **Important**: This application is designed for academic demonstration. For production deployment:

1. **Backend Required**:
   - Move API key to server-side environment variables
   - Implement proper authentication (JWT, OAuth)
   - Use a real database (PostgreSQL, MongoDB)

2. **Enhanced Security**:
   - Use bcrypt or Argon2 for password hashing
   - Implement HTTPS/TLS
   - Add rate limiting and CSRF protection
   - Sanitize all inputs server-side

3. **API Key Management**:
   - Never expose API keys in client-side code
   - Use server-side proxy for OpenAI API calls
   - Implement usage monitoring and limits

## 🎨 Customization

### Changing Colors
Edit the CSS custom properties in `styles.css`:
```css
:root {
  --color-primary: hsl(240, 75%, 60%);
  --color-secondary: hsl(280, 70%, 55%);
  /* ... more colors */
}
```

### Modifying Form Fields
Edit the `QUALIFICATION_QUESTIONS` array in `config.js`:
```javascript
QUALIFICATION_QUESTIONS: [
  {
    id: 'fieldName',
    label: 'Field Label',
    type: 'text',
    required: true,
    // ... more options
  }
]
```

### Changing Chatbot Behavior
Modify the system prompts in `config.js`:
```javascript
CHATBOT_PROMPTS: {
  QUALIFICATION_SYSTEM: 'Your custom prompt...',
  COMPANION_SYSTEM: 'Your custom prompt...'
}
```

### Updating Admin Password
```javascript
// In config.js
// 1. Choose a new password
// 2. Run simpleHash('your-new-password') in browser console
// 3. Update ADMIN_PASSWORD_HASH with the result
```

## 🛠️ Technical Details

### Technologies Used
- **HTML5**: Semantic markup
- **CSS3**: Modern design with custom properties, gradients, animations
- **Vanilla JavaScript**: No frameworks, pure ES6+
- **OpenAI API**: GPT-3.5-turbo for conversational AI
- **LocalStorage**: Client-side data persistence
- **SessionStorage**: Temporary session data

### Browser Compatibility
- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- IE11: ❌ Not supported (uses modern ES6+ features)

### API Usage
The chatbot uses OpenAI's Chat Completions API:
- **Model**: gpt-3.5-turbo
- **Max Tokens**: 500 per response
- **Temperature**: 0.7 (balanced creativity)
- **Context**: Last 10 messages maintained

## 📊 Lead Priority Scoring

Leads are automatically scored based on:
- **Experience**: 0-40 points (more experience = higher score)
- **Budget**: 0-75 points (higher budget = higher score)
- **Timeline**: 0-50 points (more urgent = higher score)

**Priority Levels**:
- 🟢 **High**: Score ≥ 60 (immediate attention)
- 🟡 **Medium**: Score 35-59 (follow up soon)
- ⚪ **Low**: Score < 35 (nurture campaign)

## 🐛 Troubleshooting

### Chatbot Not Working
- ✅ Verify your API key is correct
- ✅ Check browser console for errors
- ✅ Ensure you have internet connectivity
- ✅ Verify OpenAI API status

### Admin Panel Not Showing Leads
- ✅ Submit a test lead first
- ✅ Check browser localStorage isn't disabled
- ✅ Try clearing filters

### Form Validation Errors
- ✅ Ensure all required fields are filled
- ✅ Check email format (must include @)
- ✅ Verify phone number contains only digits/symbols

## 📝 License

This project is created for academic/educational purposes. Feel free to use and modify as needed.

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the code comments for implementation details
3. Consult OpenAI documentation for API-related issues

## 🎓 Academic Note

This application demonstrates:
- Modern web development practices
- Client-side form validation and data management
- AI integration with external APIs
- Responsive design and UX principles
- Security considerations (with noted limitations)

**Remember**: This is a demonstration project. Production applications require additional security measures, backend infrastructure, and proper data handling practices.

---

**Built with ❤️ for demonstrating modern web application development**
