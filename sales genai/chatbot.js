// ============================================
// SALES LEAD QUALIFICATION BOT - CHATBOT LOGIC
// ============================================

// Chatbot State
const ChatbotState = {
    apiKey: null,
    currentMode: 'qualification',
    messages: [],
    isProcessing: false,
    conversationContext: []
};

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeChatbot();
});


async function initializeChatbot() {
    // Load .env (browser .env loader may be available)
    try {
        if (typeof loadEnvFile === 'function') {
            const env = await loadEnvFile();
            if (typeof CONFIG.applyEnv === 'function') CONFIG.applyEnv(env);
        } else if (window && window.__ENV__) {
            // env-loader may have already set window.__ENV__
            if (typeof CONFIG.applyEnv === 'function') CONFIG.applyEnv(window.__ENV__);
        }
    } catch (e) {
        console.warn('Env load skipped or failed:', e);
    }

    // Expose GROQ key to chatbot state and (at user's request) use it as the app API key
    if (CONFIG.GROQ && CONFIG.GROQ.API_KEY) {
        ChatbotState.groqKey = CONFIG.GROQ.API_KEY;
        // Per request: replace OpenAI key source with GROQ key where applicable
        ChatbotState.apiKey = CONFIG.GROQ.API_KEY;
        console.info('GROQ API key loaded and set as `ChatbotState.apiKey` (may not work for OpenAI endpoints).');
    }

    // FORCE SYNC: Use hardcoded key from config if available (Overrides storage)
    // This ensures specific keys set in config.js are always active
    if (CONFIG.API.HARDCODED_KEY) {
        ChatbotState.apiKey = CONFIG.API.HARDCODED_KEY;
        try {
            const encrypted = ENCRYPTION.encrypt(ChatbotState.apiKey);
            localStorage.setItem(CONFIG.STORAGE_KEYS.API_KEY, encrypted);
            console.log('API Key synced from config');
        } catch (e) {
            console.error('Failed to sync API key:', e);
        }
    } else {
        // Only load from storage if no hardcoded key exists
        loadApiKey();
    }

    // Restore listeners and history
    loadConversationHistory();
    attachChatbotEventListeners();

    if (ChatbotState.apiKey) {
        enableChat();
        if (ChatbotState.messages.length === 0) {
            sendGreeting();
        } else {
            renderMessages();
        }
    } else {
        showApiKeyPrompt();
    }
}


// ============================================
// EVENT LISTENERS
// ============================================
function attachChatbotEventListeners() {
    // API Key Management
    document.getElementById('saveApiKeyBtn').addEventListener('click', handleSaveApiKey);
    document.getElementById('apiKeyInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSaveApiKey();
    });

    // Only attach if the button exists (it may be removed when using hardcoded key)
    const changeKeyBtn = document.getElementById('changeApiKeyBtn');
    if (changeKeyBtn) {
        changeKeyBtn.addEventListener('click', handleChangeApiKey);
    }

    // Mode Toggle
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', handleModeChange);
    });

    // Chat Input
    document.getElementById('sendBtn').addEventListener('click', handleSendMessage);
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !ChatbotState.isProcessing) {
            handleSendMessage();
        }
    });

    // Clear Chat
    document.getElementById('clearChatBtn').addEventListener('click', handleClearChat);
}


// ============================================
// API KEY MANAGEMENT
// ============================================
function showApiKeyPrompt() {
    document.getElementById('apiKeyPrompt').classList.remove('hidden');
    document.getElementById('apiKeyInput').focus();
}

function hideApiKeyPrompt() {
    document.getElementById('apiKeyPrompt').classList.add('hidden');
    document.getElementById('apiKeyInput').value = '';
}

function handleSaveApiKey() {
    const apiKeyInput = document.getElementById('apiKeyInput');
    const apiKey = apiKeyInput.value.trim();

    if (!apiKey) {
        showChatAlert('Please enter a valid API key', 'error');
        return;
    }

    // Accept Groq Keys (gsk_) ONLY
    if (!apiKey.startsWith('gsk_')) {
        showChatAlert('Invalid Key. Please enter a valid Groq API key (starts with gsk_)', 'error');
        return;
    }

    // Encrypt and store API key
    try {
        const encrypted = ENCRYPTION.encrypt(apiKey);
        localStorage.setItem(CONFIG.STORAGE_KEYS.API_KEY, encrypted);
        ChatbotState.apiKey = apiKey;

        hideApiKeyPrompt();
        enableChat();
        sendGreeting();
        showChatAlert('API key saved securely!', 'success');
    } catch (e) {
        console.error('Failed to save API key:', e);
        showChatAlert('Failed to save API key. Please try again.', 'error');
    }
}

function handleChangeApiKey() {
    if (confirm('Are you sure you want to change your API key? This will clear your current conversation.')) {
        localStorage.removeItem(CONFIG.STORAGE_KEYS.API_KEY);
        ChatbotState.apiKey = null;
        handleClearChat();
        showApiKeyPrompt();
        disableChat();
    }
}

function loadApiKey() {
    try {
        const encrypted = localStorage.getItem(CONFIG.STORAGE_KEYS.API_KEY);
        if (encrypted) {
            const decrypted = ENCRYPTION.decrypt(encrypted);
            if (decrypted) {
                ChatbotState.apiKey = decrypted;
            }
        }
    } catch (e) {
        console.error('Failed to load API key:', e);
    }
}

// ============================================
// MODE MANAGEMENT
// ============================================
function handleModeChange(e) {
    const mode = e.target.dataset.mode;

    if (mode === ChatbotState.currentMode) return;

    // Update UI
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    e.target.classList.add('active');

    // Update state
    ChatbotState.currentMode = mode;

    // Clear conversation and start fresh
    ChatbotState.messages = [];
    ChatbotState.conversationContext = [];
    saveConversationHistory();
    renderMessages();
    sendGreeting();
}

// ============================================
// MESSAGE HANDLING
// ============================================
function handleSendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();

    if (!message || ChatbotState.isProcessing) return;

    // Add user message
    addMessage('user', message);
    input.value = '';

    // Get AI response
    getAIResponse(message);
}

function addMessage(role, content) {
    const message = {
        role,
        content,
        timestamp: new Date().toISOString()
    };

    ChatbotState.messages.push(message);
    ChatbotState.conversationContext.push({ role, content });

    saveConversationHistory();
    renderMessages();
    scrollToBottom();
}

function renderMessages() {
    const container = document.getElementById('chatMessages');
    container.innerHTML = '';

    ChatbotState.messages.forEach(msg => {
        const messageEl = createMessageElement(msg);
        container.appendChild(messageEl);
    });

    scrollToBottom();
}

function createMessageElement(message) {
    const div = document.createElement('div');
    div.className = `message ${message.role}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = message.role === 'user' ? 'U' : '🤖';

    const content = document.createElement('div');
    content.className = 'message-content';
    content.textContent = message.content;

    div.appendChild(avatar);
    div.appendChild(content);

    return div;
}

function showTypingIndicator() {
    const container = document.getElementById('chatMessages');

    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot';
    typingDiv.id = 'typingIndicator';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = '🤖';

    const indicator = document.createElement('div');
    indicator.className = 'message-content typing-indicator';
    indicator.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';

    typingDiv.appendChild(avatar);
    typingDiv.appendChild(indicator);
    container.appendChild(typingDiv);

    scrollToBottom();
}

function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

function scrollToBottom() {
    const container = document.getElementById('chatMessages');
    container.scrollTop = container.scrollHeight;
}

// ============================================
// AI INTEGRATION
// ============================================
async function getAIResponse(userMessage) {
    ChatbotState.isProcessing = true;
    disableChatInput();
    showTypingIndicator();

    try {
        const systemPrompt = ChatbotState.currentMode === 'qualification'
            ? CONFIG.CHATBOT_PROMPTS.QUALIFICATION_SYSTEM
            : CONFIG.CHATBOT_PROMPTS.COMPANION_SYSTEM;

        // Build messages array for OpenAI
        const messages = [
            { role: 'system', content: systemPrompt },
            ...ChatbotState.conversationContext.slice(-10) // Keep last 10 messages for context
        ];

        // Retry logic parameters
        const MAX_RETRIES = 3;
        const INITIAL_BACKOFF = 1000; // 1 second

        let response;
        let lastError;

        for (let i = 0; i <= MAX_RETRIES; i++) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

                response = await fetch(CONFIG.API.ENDPOINT, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${ChatbotState.apiKey}`
                    },
                    body: JSON.stringify({
                        model: CONFIG.API.MODEL,
                        messages: messages,
                        max_tokens: CONFIG.API.MAX_TOKENS,
                        temperature: CONFIG.API.TEMPERATURE
                    }),
                    signal: controller.signal
                });

                clearTimeout(timeoutId);

                if (response.ok) break; // Success!

                // If rate limited, wait and retry
                if (response.status === 429) {
                    console.warn(`Rate limit hit (attempt ${i + 1}/${MAX_RETRIES + 1}). Retrying...`);
                    if (i < MAX_RETRIES) {
                        const waitTime = INITIAL_BACKOFF * Math.pow(2, i);
                        await new Promise(resolve => setTimeout(resolve, waitTime));
                        continue;
                    }
                }

                // For other errors, throw immediately to stop retrying
                if (response.status !== 429) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(errorData.error?.message || `API Error: ${response.status}`);
                }

            } catch (err) {
                lastError = err;
                console.warn(`Attempt ${i + 1} failed:`, err);

                if (i < MAX_RETRIES) {
                    const waitTime = INITIAL_BACKOFF * Math.pow(2, i);
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                }
            }
        }

        if (!response || !response.ok) {
            if (response && response.status === 429) {
                throw new Error('Rate limit exceeded. Please wait a moment and try again.');
            } else if (response && response.status === 401) {
                throw new Error('Invalid API key. Please check your API key.');
            } else {
                throw lastError || new Error('Failed to connect to OpenAI API.');
            }
        }

        const data = await response.json();
        const aiMessage = data.choices[0].message.content;

        hideTypingIndicator();
        addMessage('assistant', aiMessage);

    } catch (error) {
        console.error('AI Error:', error);
        hideTypingIndicator();

        let errorMessage = `Failed to get response: ${error.message}`;

        if (error.message.includes('Invalid API key')) errorMessage = 'Invalid Groq API key (401). Check your key.';
        if (error.message.includes('Rate limit')) errorMessage = 'Groq rate limit (429). Wait a moment.';
        if (error.message.includes('fetch') || error.name === 'AbortError') errorMessage = 'Connection timeout/Network Error.';

        showChatAlert(errorMessage, 'error');
    } finally {
        ChatbotState.isProcessing = false;
        enableChatInput();
    }
}

function sendGreeting() {
    const greeting = ChatbotState.currentMode === 'qualification'
        ? CONFIG.CHATBOT_PROMPTS.QUALIFICATION_GREETING
        : CONFIG.CHATBOT_PROMPTS.COMPANION_GREETING;

    setTimeout(() => {
        addMessage('assistant', greeting);
    }, 500);
}

// ============================================
// CHAT CONTROLS
// ============================================
function enableChat() {
    enableChatInput();
}

function disableChat() {
    disableChatInput();
}

function enableChatInput() {
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');

    input.disabled = false;
    sendBtn.disabled = false;
    input.placeholder = 'Type your message...';
}

function disableChatInput() {
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');

    input.disabled = true;
    sendBtn.disabled = true;
    input.placeholder = 'Please wait...';
}

function handleClearChat() {
    if (ChatbotState.messages.length === 0) return;

    if (confirm('Are you sure you want to clear the conversation history?')) {
        ChatbotState.messages = [];
        ChatbotState.conversationContext = [];
        saveConversationHistory();
        renderMessages();
        sendGreeting();
    }
}

// ============================================
// STORAGE
// ============================================
function saveConversationHistory() {
    try {
        const data = {
            mode: ChatbotState.currentMode,
            messages: ChatbotState.messages,
            context: ChatbotState.conversationContext
        };
        sessionStorage.setItem('chatbot_conversation', JSON.stringify(data));
    } catch (e) {
        console.error('Failed to save conversation:', e);
    }
}

function loadConversationHistory() {
    try {
        const stored = sessionStorage.getItem('chatbot_conversation');
        if (stored) {
            const data = JSON.parse(stored);
            ChatbotState.currentMode = data.mode || 'qualification';
            ChatbotState.messages = data.messages || [];
            ChatbotState.conversationContext = data.context || [];

            // Update mode UI
            document.querySelectorAll('.mode-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.mode === ChatbotState.currentMode) {
                    btn.classList.add('active');
                }
            });
        }
    } catch (e) {
        console.error('Failed to load conversation:', e);
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function showChatAlert(message, type = 'info') {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    alert.style.cssText = 'position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; min-width: 300px; max-width: 500px; animation: slideIn 0.3s ease-out;';

    document.body.appendChild(alert);

    setTimeout(() => {
        alert.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => alert.remove(), 300);
    }, 4000);
}

// ============================================
// EXPORT FOR LEAD QUALIFICATION DATA
// ============================================
// This function can be called to export qualification conversation data
function exportQualificationData() {
    if (ChatbotState.currentMode !== 'qualification') {
        return null;
    }

    return {
        mode: 'qualification',
        conversationLength: ChatbotState.messages.length,
        messages: ChatbotState.messages,
        timestamp: new Date().toISOString()
    };
}

// Make it available globally if needed
window.exportQualificationData = exportQualificationData;
