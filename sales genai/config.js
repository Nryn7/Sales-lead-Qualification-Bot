// ============================================
// SALES LEAD QUALIFICATION BOT - CONFIGURATION
// ============================================

const CONFIG = {
  // Application Info
  APP_NAME: 'Sales Lead Qualification Bot',
  APP_VERSION: '1.0.0',

  // Admin Credentials (Simple hash for demo purposes)
  // Default password: admin123
  ADMIN_PASSWORD_HASH: '39c43b7d', // Simple hash for demo

  // API Configuration - Groq (Strict Mode)
  API: {
    // Groq OpenAI-Compatible Endpoint
    ENDPOINT: 'https://api.groq.com/openai/v1/chat/completions',
    // Ultra-fast LLaMA 3.1 Model
    MODEL: 'llama-3.1-8b-instant',
    MAX_TOKENS: 1024,
    TEMPERATURE: 0.7,
    // Default Key (User provided)
    HARDCODED_KEY: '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'
  },

  // GROQ (Sanity) Configuration
  GROQ: {
    API_KEY: null // will be set from .env via env-loader
  },

  // LocalStorage Keys
  STORAGE_KEYS: {
    LEADS: 'sales_leads',
    ADMIN_SESSION: 'admin_session',
    API_KEY: 'chatbot_api_key_encrypted'
  },

  // Form Configuration
  QUALIFICATION_QUESTIONS: [
    {
      id: 'fullName',
      label: 'Full Name',
      type: 'text',
      required: true,
      placeholder: 'Enter your full name',
      validation: { minLength: 2 }
    },
    {
      id: 'email',
      label: 'Email Address',
      type: 'email',
      required: true,
      placeholder: 'your.email@example.com',
      validation: { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ }
    },
    {
      id: 'phone',
      label: 'Phone Number',
      type: 'tel',
      required: true,
      placeholder: '+1 (555) 123-4567',
      validation: { pattern: /^[\d\s\-\+\(\)]+$/, minLength: 10 }
    },
    {
      id: 'company',
      label: 'Company Name',
      type: 'text',
      required: true,
      placeholder: 'Your Company Inc.'
    },
    {
      id: 'role',
      label: 'Role/Position',
      type: 'text',
      required: true,
      placeholder: 'Sales Manager'
    },
    {
      id: 'experience',
      label: 'Sales/Business Experience',
      type: 'select',
      required: true,
      options: [
        { value: '', label: 'Select experience level' },
        { value: 'beginner', label: 'Less than 2 years' },
        { value: 'intermediate', label: '2-5 years' },
        { value: 'experienced', label: '5-10 years' },
        { value: 'expert', label: '10+ years' }
      ]
    },
    {
      id: 'interest',
      label: 'Area of Interest',
      type: 'select',
      required: true,
      options: [
        { value: '', label: 'Select area of interest' },
        { value: 'b2b', label: 'B2B Sales' },
        { value: 'b2c', label: 'B2C Sales' },
        { value: 'saas', label: 'SaaS Sales' },
        { value: 'retail', label: 'Retail Sales' },
        { value: 'other', label: 'Other' }
      ]
    },
    {
      id: 'budget',
      label: 'Estimated Budget Range',
      type: 'select',
      required: true,
      options: [
        { value: '', label: 'Select budget range' },
        { value: 'small', label: 'Under $10,000' },
        { value: 'medium', label: '$10,000 - $50,000' },
        { value: 'large', label: '$50,000 - $100,000' },
        { value: 'enterprise', label: '$100,000+' }
      ]
    },
    {
      id: 'timeline',
      label: 'Expected Timeline',
      type: 'select',
      required: true,
      options: [
        { value: '', label: 'Select timeline' },
        { value: 'immediate', label: 'Immediate (Within 1 month)' },
        { value: 'short', label: 'Short-term (1-3 months)' },
        { value: 'medium', label: 'Medium-term (3-6 months)' },
        { value: 'long', label: 'Long-term (6+ months)' }
      ]
    },
    {
      id: 'additionalInfo',
      label: 'Additional Information',
      type: 'textarea',
      required: false,
      placeholder: 'Tell us more about your needs...',
      validation: { maxLength: 500 }
    }
  ],

  // Chatbot Configuration
  CHATBOT_PROMPTS: {
    QUALIFICATION_SYSTEM: `You are a professional sales qualification assistant. Your goal is to gather information about potential leads in a conversational, friendly manner. Ask targeted questions about:
- Their business needs and pain points
- Budget considerations (tactfully)
- Decision-making authority
- Timeline for implementation
- Success metrics they're looking for

Be empathetic, professional, and adapt your questions based on their responses. Don't ask all questions at once - make it feel like a natural conversation.`,

    COMPANION_SYSTEM: `You are a helpful sales assistant. Answer questions about sales processes, best practices, and general business topics. Be friendly, professional, and provide actionable advice. If asked about specific products or services, provide general guidance rather than making specific recommendations.`,

    QUALIFICATION_GREETING: "Hello! 👋 I'm here to learn more about your business needs and see how we can help. To get started, could you tell me a bit about the main challenge you're looking to solve?",

    COMPANION_GREETING: "Hi there! 👋 I'm your sales assistant. I'm here to answer any questions you might have about our services, sales processes, or anything else. How can I help you today?"
  },

  // UI Messages
  MESSAGES: {
    FORM_SUCCESS: 'Thank you! Your application has been submitted successfully.',
    FORM_ERROR: 'Please fill in all required fields correctly.',
    ADMIN_LOGIN_SUCCESS: 'Welcome back, Admin!',
    ADMIN_LOGIN_ERROR: 'Invalid password. Please try again.',
    NO_LEADS: 'No leads submitted yet.',
    EXPORT_SUCCESS: 'Leads exported successfully!'
  }
};

// Apply environment values into CONFIG (call after `loadEnvFile()` resolves)
CONFIG.applyEnv = function (env) {
  if (!env || typeof env !== 'object') return;

  // 1. Check for Groq API Key
  if (env.GROQ_API_KEY) {
    CONFIG.GROQ.API_KEY = env.GROQ_API_KEY;
    CONFIG.API.HARDCODED_KEY = env.GROQ_API_KEY;

    // Switch Endpoint and Model to Groq automatically
    CONFIG.API.ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
    CONFIG.API.MODEL = 'llama-3.1-8b-instant'; // Updated to LLaMA 3.1 (Faster & Supported)
    CONFIG.API.MAX_TOKENS = 500; // Groq allows more tokens freely
    console.info('Config switched to GROQ (LLaMA 3.1) via .env');
  }
};


// ============================================
// UTILITY FUNCTIONS
// ============================================

// Simple hash function for password (for demo purposes only)
function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16);
}

// Basic XOR encryption for API key storage (for demo purposes)
const ENCRYPTION = {
  key: 'sales-bot-2024',

  encrypt: function (text) {
    let result = '';
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(text.charCodeAt(i) ^ this.key.charCodeAt(i % this.key.length));
    }
    return btoa(result);
  },

  decrypt: function (encoded) {
    try {
      const text = atob(encoded);
      let result = '';
      for (let i = 0; i < text.length; i++) {
        result += String.fromCharCode(text.charCodeAt(i) ^ this.key.charCodeAt(i % this.key.length));
      }
      return result;
    } catch (e) {
      return null;
    }
  }
};
