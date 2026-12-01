/**
 * AI Mentor - Core App JS
 * Handles authentication, navigation, global state
 */

// ---- Global State ----
window.APP = {
    user: null,
    theme: localStorage.getItem('theme') || 'dark',
    sidebarCollapsed: localStorage.getItem('sidebarCollapsed') === 'true',
};

// ---- Init ----
document.addEventListener('DOMContentLoaded', async () => {
    applyTheme(APP.theme, false);

    // Hide loading screen
    setTimeout(() => {
        const ls = document.getElementById('loadingScreen');
        if (ls) { ls.style.opacity = '0'; setTimeout(() => ls.remove(), 400); }
    }, 1200);

    // Check auth
    await checkAuth();
    updateNavActive();
    checkAIStatus();

    // Sidebar state
    if (APP.sidebarCollapsed && window.innerWidth > 768) {
        document.querySelector('.sidebar')?.classList.add('collapsed');
        document.body.classList.add('sidebar-collapsed');
    }
});

// ---- Auth ----
async function checkAuth() {
    try {
        const res = await fetch('/auth/me', { credentials: 'include' });
        if (res.ok) {
            const data = await res.json();
            APP.user = data.user;
            showApp();
        } else {
            showAuthModal();
        }
    } catch (e) {
        showAuthModal();
    }
}

function showApp() {
    document.getElementById('authModal').style.display = 'none';
    document.getElementById('appShell').style.display = 'flex';
    updateUserUI();
}

function showAuthModal() {
    document.getElementById('authModal').style.display = 'flex';
    document.getElementById('appShell').style.display = 'none';
}

function updateUserUI() {
    if (!APP.user) return;
    const initials = APP.user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const color = APP.user.avatar_color || '#7c3aed';

    // Sidebar
    const avatar = document.getElementById('sidebarAvatar');
    if (avatar) { avatar.textContent = initials; avatar.style.background = color; }
    const name = document.getElementById('sidebarName');
    if (name) name.textContent = APP.user.name;
    const xp = document.getElementById('sidebarXP');
    if (xp) xp.textContent = `${APP.user.total_xp || 0} XP · Lv.${APP.user.level || 1}`;
    const streak = document.getElementById('sidebarStreak');
    if (streak) streak.textContent = APP.user.learning_streak || 0;

    // Topbar
    const ta = document.getElementById('topbarAvatar');
    if (ta) { ta.textContent = initials; ta.style.background = color; }

    // Topbar title
    const page = getCurrentPage();
    const titles = {
        dashboard: 'Dashboard', chat: 'AI Chat', subjects: 'Subjects',
        quiz: 'Quiz Generator', progress: 'Learning Progress',
        bookmarks: 'Bookmarks', roadmap: 'Learning Roadmap', settings: 'Settings'
    };
    const tt = document.getElementById('topbarTitle');
    if (tt) tt.textContent = titles[page] || 'AI Mentor';
}

// ---- Login / Register ----
async function handleLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errEl = document.getElementById('loginError');
    errEl.style.display = 'none';

    if (!email || !password) { showErr(errEl, 'Please fill in all fields'); return; }

    try {
        const res = await fetch('/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
            credentials: 'include'
        });
        const data = await res.json();
        if (res.ok) {
            APP.user = data.user;
            showApp();
            showToast('Welcome back, ' + APP.user.name + '! 👋', 'success');
        } else {
            showErr(errEl, data.error || 'Login failed');
        }
    } catch (e) {
        showErr(errEl, 'Network error. Please try again.');
    }
}

async function handleDemoLogin() {
    const res = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'demo@aimentor.ai', password: 'demo123' }),
        credentials: 'include'
    });
    const data = await res.json();
    if (res.ok) {
        APP.user = data.user;
        showApp();
        showToast('Welcome to AI Mentor! Running in Demo Mode 🎓', 'info');
    }
}

async function handleRegister() {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const errEl = document.getElementById('regError');
    errEl.style.display = 'none';

    if (!name || !email || !password) { showErr(errEl, 'Please fill in all fields'); return; }
    if (password.length < 6) { showErr(errEl, 'Password must be at least 6 characters'); return; }

    try {
        const res = await fetch('/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password }),
            credentials: 'include'
        });
        const data = await res.json();
        if (res.ok) {
            APP.user = data.user;
            showApp();
            showToast('Account created! Welcome to AI Mentor 🚀', 'success');
        } else {
            showErr(errEl, data.error || 'Registration failed');
        }
    } catch (e) {
        showErr(errEl, 'Network error. Please try again.');
    }
}

async function handleLogout() {
    await fetch('/auth/logout', { method: 'POST', credentials: 'include' });
    APP.user = null;
    showAuthModal();
    showToast('Logged out successfully', 'info');
}

function showLogin() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
}

function showRegister() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
}

function showErr(el, msg) {
    el.textContent = msg;
    el.style.display = 'block';
}

// ---- Navigation ----
function getCurrentPage() {
    const path = window.location.pathname;
    return path.split('/').pop() || 'dashboard';
}

function updateNavActive() {
    const page = getCurrentPage();
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) item.classList.add('active');
    });
}

// ---- Sidebar ----
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const isMobile = window.innerWidth <= 768;

    if (isMobile) {
        sidebar.classList.toggle('mobile-open');
        overlay.classList.toggle('show');
    } else {
        sidebar.classList.toggle('collapsed');
        document.body.classList.toggle('sidebar-collapsed');
        APP.sidebarCollapsed = sidebar.classList.contains('collapsed');
        localStorage.setItem('sidebarCollapsed', APP.sidebarCollapsed);
    }
}

// ---- Theme ----
function toggleTheme() {
    const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
}

function applyTheme(theme, save = true) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme]').forEach(el => el.setAttribute('data-theme', theme));
    APP.theme = theme;
    if (save) localStorage.setItem('theme', theme);

    const icon = document.getElementById('themeIcon');
    const label = document.getElementById('themeLabel');
    if (icon) icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    if (label) label.textContent = theme === 'dark' ? 'Dark Mode' : 'Light Mode';

    // Settings page theme buttons
    document.getElementById('themeDark')?.classList.toggle('active', theme === 'dark');
    document.getElementById('themeLight')?.classList.toggle('active', theme === 'light');
}

// ---- AI Status ----
async function checkAIStatus() {
    try {
        const res = await fetch('/api/chat/api-status', { credentials: 'include' });
        if (res.ok) {
            const data = await res.json();
            const dot = document.getElementById('aiStatusDot');
            const text = document.getElementById('aiStatusText');
            const demoBanner = document.getElementById('demoBanner');

            if (data.configured) {
                if (dot) { dot.classList.add('active'); }
                if (text) text.textContent = `${data.provider.toUpperCase()} AI Active`;
                if (demoBanner) demoBanner.style.display = 'none';
            } else {
                if (dot) dot.classList.remove('active');
                if (text) text.textContent = 'Demo Mode';
                if (demoBanner) demoBanner.style.display = 'flex';
            }
        }
    } catch (e) {}
}

// ---- Toast ----
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = { success: 'fa-check-circle', error: 'fa-times-circle', info: 'fa-info-circle' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas ${icons[type]}"></i><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// ---- Password toggle ----
function togglePass(inputId) {
    const input = document.getElementById(inputId);
    if (input) {
        input.type = input.type === 'password' ? 'text' : 'password';
    }
}

// ---- Notifications ----
function showNotifications() {
    showToast('3 new learning recommendations available! 🎓', 'info');
}

// ---- API Helper ----
async function apiGet(url) {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

async function apiPost(url, data) {
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'include'
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(err.error || 'Request failed');
    }
    return res.json();
}

async function apiDelete(url) {
    const res = await fetch(url, { method: 'DELETE', credentials: 'include' });
    if (!res.ok) throw new Error('Request failed');
    return res.json();
}

// ---- Format Date ----
function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
    return d.toLocaleDateString();
}

// ---- Scroll to bottom ----
function scrollToBottom(el) {
    if (el) el.scrollTop = el.scrollHeight;
}
