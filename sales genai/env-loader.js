// ============================================
// ENVIRONMENT LOADER
// ============================================
// Simple .env file parser for browser environment
// This loads environment variables from .env file

async function loadEnvFile() {
    try {
        const response = await fetch('.env');
        if (!response.ok) {
            console.warn('.env file not found, using default configuration');
            return {};
        }

        const text = await response.text();
        const env = {};

        // Parse .env file
        text.split('\n').forEach(line => {
            line = line.trim();

            // Skip comments and empty lines
            if (!line || line.startsWith('#')) return;

            // Parse KEY=VALUE
            const match = line.match(/^([^=]+)=(.*)$/);
            if (match) {
                const key = match[1].trim();
                const value = match[2].trim();
                env[key] = value;
            }
        });

        // Expose loaded env for other scripts (browser global)
        try { window.__ENV__ = env; } catch (e) { /* ignore if not in browser */ }
        return env;
    } catch (error) {
        console.error('Error loading .env file:', error);
        return {};
    }
}

// Export for use in other files
window.loadEnvFile = loadEnvFile;
