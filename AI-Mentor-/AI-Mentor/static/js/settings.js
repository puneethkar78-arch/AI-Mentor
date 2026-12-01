/**
 * Settings Page JavaScript
 */

let selectedAvatarColor = '#7c3aed';

document.addEventListener('DOMContentLoaded', async () => {
    loadProfileSettings();
    loadApiStatus();
    loadThemeSettings();
});

function loadProfileSettings() {
    if (!APP.user) return;

    const nameEl = document.getElementById('settingsName');
    const emailEl = document.getElementById('settingsEmail');
    const bioEl = document.getElementById('settingsBio');
    const avatarEl = document.getElementById('avatarPreview');

    if (nameEl) nameEl.value = APP.user.name || '';
    if (emailEl) emailEl.value = APP.user.email || '';
    if (bioEl) bioEl.value = APP.user.bio || '';

    const initials = APP.user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    if (avatarEl) {
        avatarEl.textContent = initials;
        selectedAvatarColor = APP.user.avatar_color || '#7c3aed';
        avatarEl.style.background = selectedAvatarColor;
    }

    // Highlight active swatch
    document.querySelectorAll('.swatch').forEach(s => {
        s.classList.toggle('active', s.style.background === selectedAvatarColor);
    });
}

async function saveProfile() {
    const name = document.getElementById('settingsName')?.value.trim();
    const bio = document.getElementById('settingsBio')?.value;

    if (!name) { showToast('Name cannot be empty', 'error'); return; }

    try {
        const data = await apiPost('/auth/update-profile', {
            name, bio, avatar_color: selectedAvatarColor
        });
        APP.user = data.user;
        updateUserUI();
        showToast('Profile saved! ✅', 'success');
    } catch (e) {
        showToast('Failed to save profile: ' + e.message, 'error');
    }
}

function setAvatarColor(color) {
    selectedAvatarColor = color;
    const preview = document.getElementById('avatarPreview');
    if (preview) preview.style.background = color;
    document.querySelectorAll('.swatch').forEach(s => {
        s.classList.toggle('active', s.style.background === color);
    });
}

// ---- API Config ----
async function loadApiStatus() {
    try {
        const data = await apiGet('/api/chat/api-status');
        updateApiStatusUI(data.configured, data.provider, data.model);
    } catch (e) {}
}

function updateApiStatusUI(configured, provider, model) {
    const dot = document.getElementById('configStatusDot');
    const text = document.getElementById('configStatusText');

    if (dot) dot.className = `status-dot-lg ${configured ? 'active' : ''}`;
    if (text) text.textContent = configured
        ? `✅ ${provider?.toUpperCase()} AI Active${model ? ' · ' + model : ''}`
        : '⚠️ Demo Mode – No API key configured';

    // Set provider radio
    if (provider) {
        const radio = document.querySelector(`input[name=provider][value="${provider}"]`);
        if (radio) radio.checked = true;
        updateModelOptions();
    }
}

function updateModelOptions() {
    const provider = document.querySelector('input[name=provider]:checked')?.value;
    const select = document.getElementById('modelSelect');
    if (!select) return;

    if (provider === 'gemini') {
        select.innerHTML = `
            <option value="">Auto-select (recommended)</option>
            <option value="gemini-1.5-flash">Gemini 1.5 Flash (Fast, Free)</option>
            <option value="gemini-1.5-pro">Gemini 1.5 Pro (Powerful)</option>
            <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash (Latest)</option>
        `;
    } else {
        select.innerHTML = `
            <option value="">Auto-select (recommended)</option>
            <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Fast)</option>
            <option value="gpt-4">GPT-4 (Most Capable)</option>
            <option value="gpt-4o">GPT-4o (Latest)</option>
        `;
    }
}

async function saveApiConfig() {
    const apiKey = document.getElementById('apiKeyInput')?.value.trim();
    const provider = document.querySelector('input[name=provider]:checked')?.value || 'gemini';
    const model = document.getElementById('modelSelect')?.value || '';

    try {
        const data = await apiPost('/api/chat/save-api-config', { api_key: apiKey, provider, model });
        showToast(data.message, 'success');
        loadApiStatus();
        checkAIStatus(); // Update topbar status
    } catch (e) {
        showToast('Failed to save config: ' + e.message, 'error');
    }
}

async function clearApiConfig() {
    if (!confirm('Clear API configuration? AI will return to Demo Mode.')) return;
    document.getElementById('apiKeyInput').value = '';
    await saveApiConfig();
    showToast('API configuration cleared', 'info');
}

async function testApiConnection() {
    const apiKey = document.getElementById('apiKeyInput')?.value.trim();
    const provider = document.querySelector('input[name=provider]:checked')?.value || 'gemini';
    const resultEl = document.getElementById('apiTestResult');

    if (!apiKey) {
        showToast('Please enter an API key first', 'error');
        return;
    }

    if (resultEl) { resultEl.style.display = 'block'; resultEl.className = 'api-test-result'; resultEl.textContent = '⏳ Testing connection...'; }

    try {
        // Save temporarily and test with a simple message
        await apiPost('/api/chat/save-api-config', { api_key: apiKey, provider, model: '' });
        const data = await apiPost('/api/chat/send', { message: 'Say "Connection successful!" in exactly 3 words.' });

        if (resultEl) {
            resultEl.className = 'api-test-result success';
            resultEl.innerHTML = `<i class="fas fa-check-circle"></i> <strong>Connection successful!</strong> AI responded: "${data.message.content.slice(0, 100)}"`;
        }
        showToast('API connection successful! 🎉', 'success');
    } catch (e) {
        if (resultEl) {
            resultEl.className = 'api-test-result error';
            resultEl.innerHTML = `<i class="fas fa-times-circle"></i> Connection failed: ${e.message}`;
        }
        showToast('API connection failed', 'error');
    }
}

// ---- Appearance ----
function loadThemeSettings() {
    const theme = localStorage.getItem('theme') || 'dark';
    applyTheme(theme, false);
}

// applyTheme is in app.js

function applyFontSize(size) {
    document.documentElement.style.fontSize = size + 'px';
    localStorage.setItem('fontSize', size);
}

// ---- Preferences ----
function savePreferences() {
    const mode = document.getElementById('defaultMode')?.value;
    const goal = document.getElementById('dailyGoal')?.value;
    if (mode) localStorage.setItem('defaultMode', mode);
    if (goal) localStorage.setItem('dailyGoal', goal);
    showToast('Preferences saved!', 'success');
}

// ---- Data Export ----
async function exportAllChats() {
    try {
        const data = await apiGet('/api/chat/conversations');
        const conversations = data.conversations || [];

        if (!conversations.length) { showToast('No conversations to export', 'info'); return; }

        const blob = new Blob([JSON.stringify(conversations, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `ai-mentor-chats-${Date.now()}.json`;
        a.click();
        showToast('Chats exported!', 'success');
    } catch (e) {
        showToast('Export failed: ' + e.message, 'error');
    }
}

async function exportProgress() {
    try {
        const data = await apiGet('/api/progress/');
        const progress = data.progress || [];

        let csv = 'Subject,Progress (%),Topics Completed,Total Topics,Quiz Avg Score,Last Studied\n';
        progress.forEach(p => {
            csv += `"${p.subject_id}",${Math.round(p.progress)},${p.topics_completed},${p.total_topics},${Math.round(p.quiz_avg_score || 0)},"${p.last_studied || ''}"\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `ai-mentor-progress-${Date.now()}.csv`;
        a.click();
        showToast('Progress exported!', 'success');
    } catch (e) {
        showToast('Export failed: ' + e.message, 'error');
    }
}

function clearAllData() {
    if (!confirm('⚠️ This will permanently delete ALL your conversations, quiz history, and progress. Are you absolutely sure?')) return;
    if (!confirm('Last warning! This cannot be undone. Continue?')) return;
    showToast('Feature requires backend implementation for safety', 'info');
}
