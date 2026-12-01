/**
 * Dashboard JavaScript
 */

const FLASHCARDS = [
    { q: 'What is supervised learning?', a: 'Supervised learning trains a model on labeled examples (input → correct output) so it can predict outputs for new inputs.' },
    { q: 'What is gradient descent?', a: 'An optimization algorithm that iteratively adjusts model parameters in the direction that minimizes the loss function, using partial derivatives.' },
    { q: 'What does "overfitting" mean?', a: 'When a model learns training data too well (including noise), performing great on training data but poorly on new, unseen data.' },
    { q: 'What is a neural network?', a: 'A computational model inspired by the brain, made of layers of connected nodes (neurons) that learn patterns from data.' },
    { q: 'What is a hyperparameter?', a: 'A parameter set before training (like learning rate or number of layers), as opposed to model parameters learned during training.' },
    { q: 'What is regularization?', a: 'Techniques (L1/L2 penalty, dropout) that prevent overfitting by discouraging overly complex models.' },
    { q: 'What is transfer learning?', a: 'Using a pre-trained model (trained on a large dataset) as a starting point for a new but related task.' },
    { q: 'What is a confusion matrix?', a: 'A table showing the performance of a classification model: True Positives, True Negatives, False Positives, False Negatives.' }
];

let flashcardIndex = 0;
let flashcardFlipped = false;

const SUGGESTIONS = [
    { icon: 'fa-brain', text: 'Explain backpropagation step by step', subject: 'deep-learning' },
    { icon: 'fa-code', text: 'Write a linear regression in Python from scratch', subject: 'python-programming' },
    { icon: 'fa-chart-bar', text: 'What are precision, recall, and F1-score?', subject: 'machine-learning' },
    { icon: 'fa-robot', text: 'What is the difference between GPT and BERT?', subject: 'nlp' },
    { icon: 'fa-eye', text: 'How does object detection work in YOLO?', subject: 'computer-vision' },
];

document.addEventListener('DOMContentLoaded', async () => {
    setGreeting();
    renderFlashcard();
    renderSuggestions();
    await loadDashboardData();
});

function setGreeting() {
    const h = new Date().getHours();
    const greetings = {
        morning: 'Good Morning! ☀️',
        afternoon: 'Good Afternoon! 🌤️',
        evening: 'Good Evening! 🌙',
        night: 'Good Night! ⭐'
    };
    const time = h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night';
    const el = document.getElementById('welcomeGreeting');
    if (el) el.textContent = greetings[time];
}

async function loadDashboardData() {
    try {
        // Load user info
        if (APP.user) {
            const name = document.getElementById('dashUserName');
            if (name) name.textContent = APP.user.name.split(' ')[0];
            const streak = document.getElementById('dashStreak');
            if (streak) streak.textContent = APP.user.learning_streak || 0;
            const xp = document.getElementById('statXP');
            if (xp) xp.textContent = (APP.user.total_xp || 0).toLocaleString();
        }

        // Load progress data
        const progressData = await apiGet('/api/progress/');
        renderProgressData(progressData);

        // Load conversations
        const convoData = await apiGet('/api/chat/conversations');
        renderRecentChats(convoData.conversations || []);

        // Load subjects
        const subjData = await apiGet('/api/subjects/');
        renderDashSubjects(subjData.subjects || [], progressData.progress || []);

    } catch (e) {
        console.error('Dashboard load error:', e);
    }
}

function renderProgressData(data) {
    // Stats
    const progList = data.progress || [];
    const totalTopics = progList.reduce((s, p) => s + (p.topics_completed || 0), 0);
    const quizSessions = data.recent_quizzes || [];
    const avgScore = quizSessions.length > 0
        ? Math.round(quizSessions.reduce((s, q) => s + q.score, 0) / quizSessions.length)
        : 0;

    const statTopics = document.getElementById('statTopics');
    if (statTopics) statTopics.textContent = totalTopics;
    const statConvos = document.getElementById('statConvos');
    if (statConvos) statConvos.textContent = data.total_conversations || 0;
    const statQuizAvg = document.getElementById('statQuizAvg');
    if (statQuizAvg) statQuizAvg.textContent = avgScore + '%';

    // Progress list (top 5)
    const list = document.getElementById('dashProgressList');
    if (!list) return;
    const top5 = progList.sort((a, b) => b.progress - a.progress).slice(0, 5);

    if (top5.length === 0) {
        list.innerHTML = '<div class="text-muted" style="font-size:0.8rem;color:var(--text-muted);text-align:center;padding:1rem;">Start learning to track progress!</div>';
        return;
    }

    list.innerHTML = top5.map(p => `
        <div class="progress-item">
            <div class="progress-item-header">
                <span class="progress-item-name">${formatSubjectName(p.subject_id)}</span>
                <span class="progress-item-pct">${Math.round(p.progress)}%</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width:${p.progress}%"></div>
            </div>
        </div>
    `).join('');

    // Activity chart
    renderActivityChart(data.weekly_activity || []);
}

function renderActivityChart(activity) {
    const chart = document.getElementById('activityChart');
    if (!chart) return;
    const max = Math.max(...activity.map(d => d.sessions), 1);

    chart.innerHTML = activity.map((d, i) => `
        <div class="activity-bar-wrap">
            <div class="activity-bar-container" style="height:80px">
                <div class="activity-bar ${i === activity.length - 1 ? 'today' : ''}"
                     style="height:${Math.max((d.sessions / max) * 100, 5)}%"
                     title="${d.sessions} sessions on ${d.date}"></div>
            </div>
            <div class="activity-day">${d.day}</div>
        </div>
    `).join('');
}

function renderRecentChats(convos) {
    const list = document.getElementById('recentChatsList');
    if (!list) return;

    if (!convos.length) {
        list.innerHTML = `
            <div style="text-align:center;padding:1.5rem;color:var(--text-muted)">
                <i class="fas fa-comment-slash" style="font-size:1.5rem;margin-bottom:0.5rem;display:block"></i>
                <p style="font-size:0.8rem">No conversations yet</p>
                <a href="/chat" class="btn-sm btn-primary" style="margin-top:0.5rem;display:inline-flex">Start Chat</a>
            </div>`;
        return;
    }

    list.innerHTML = convos.slice(0, 5).map(c => `
        <a href="/chat?id=${c.id}" class="recent-chat-item" style="text-decoration:none">
            <div class="chat-item-icon"><i class="fas fa-comments"></i></div>
            <div style="flex:1;min-width:0">
                <div class="chat-item-title">${escapeHtml(c.title)}</div>
                <div class="chat-item-time">${formatDate(c.updated_at)} · ${c.message_count} msgs</div>
            </div>
        </a>
    `).join('');
}

function renderDashSubjects(subjects, progressList) {
    const grid = document.getElementById('dashSubjects');
    if (!grid) return;

    const progMap = {};
    progressList.forEach(p => { progMap[p.subject_id] = p.progress; });

    grid.innerHTML = subjects.slice(0, 6).map(s => {
        const pct = Math.round(progMap[s.id] || 0);
        return `
        <div class="subj-mini-card" onclick="window.location='/subjects'">
            <div class="subj-mini-icon" style="background:${s.color}22">${s.icon}</div>
            <div style="flex:1;min-width:0">
                <div class="subj-mini-name">${s.name}</div>
                <div class="subj-mini-pct">${pct}% complete</div>
                <div class="subj-mini-bar"><div class="subj-mini-bar-fill" style="width:${pct}%;background:${s.color}"></div></div>
            </div>
        </div>`;
    }).join('');
}

function renderSuggestions() {
    const list = document.getElementById('suggestionsList');
    if (!list) return;

    list.innerHTML = SUGGESTIONS.map(s => `
        <div class="suggestion-item" onclick="goToChat('${escapeHtml(s.text)}', '${s.subject}')">
            <i class="fas ${s.icon}"></i>
            <span class="suggestion-text">${escapeHtml(s.text)}</span>
        </div>
    `).join('');
}

function renderFlashcard() {
    const fc = FLASHCARDS[flashcardIndex];
    const qEl = document.getElementById('fcQuestion');
    const aEl = document.getElementById('fcAnswer');
    if (qEl) qEl.textContent = fc.q;
    if (aEl) { aEl.textContent = fc.a; aEl.style.display = 'none'; }
    flashcardFlipped = false;
}

function flipFlashcard() {
    const aEl = document.getElementById('fcAnswer');
    if (!aEl) return;
    flashcardFlipped = !flashcardFlipped;
    aEl.style.display = flashcardFlipped ? 'block' : 'none';
}

function nextFlashcard() {
    flashcardIndex = (flashcardIndex + 1) % FLASHCARDS.length;
    renderFlashcard();
}

function quickAsk() {
    const input = document.getElementById('quickAskInput');
    const msg = input?.value.trim();
    if (!msg) return;
    window.location.href = `/chat?q=${encodeURIComponent(msg)}`;
}

function setQuickAsk(text) {
    const input = document.getElementById('quickAskInput');
    if (input) { input.value = text; input.focus(); }
}

function goToChat(message, subject) {
    window.location.href = `/chat?q=${encodeURIComponent(message)}&subject=${subject}`;
}

function formatSubjectName(id) {
    const names = {
        'artificial-intelligence': 'Artificial Intelligence',
        'machine-learning': 'Machine Learning',
        'deep-learning': 'Deep Learning',
        'python-programming': 'Python Programming',
        'data-science': 'Data Science',
        'nlp': 'NLP',
        'computer-vision': 'Computer Vision',
        'generative-ai': 'Generative AI',
        'neural-networks': 'Neural Networks',
        'statistics': 'Statistics & Math'
    };
    return names[id] || id;
}

function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
}
