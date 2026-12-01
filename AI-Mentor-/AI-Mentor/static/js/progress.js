/**
 * Progress Page JavaScript
 */

const SUBJECT_COLORS = {
    'artificial-intelligence': '#7c3aed',
    'machine-learning': '#2563eb',
    'deep-learning': '#7c3aed',
    'python-programming': '#059669',
    'data-science': '#d97706',
    'nlp': '#dc2626',
    'computer-vision': '#0891b2',
    'generative-ai': '#7c3aed',
    'neural-networks': '#be185d',
    'statistics': '#0891b2'
};

const SUBJECT_NAMES = {
    'artificial-intelligence': 'Artificial Intelligence',
    'machine-learning': 'Machine Learning',
    'deep-learning': 'Deep Learning',
    'python-programming': 'Python Programming',
    'data-science': 'Data Science',
    'nlp': 'Natural Language Processing',
    'computer-vision': 'Computer Vision',
    'generative-ai': 'Generative AI',
    'neural-networks': 'Neural Networks',
    'statistics': 'Statistics & Math'
};

const SUBJECT_ICONS = {
    'artificial-intelligence': '🤖',
    'machine-learning': '🧠',
    'deep-learning': '🔮',
    'python-programming': '🐍',
    'data-science': '📊',
    'nlp': '💬',
    'computer-vision': '👁️',
    'generative-ai': '✨',
    'neural-networks': '🕸️',
    'statistics': '📐'
};

let progressData = null;

document.addEventListener('DOMContentLoaded', async () => {
    await loadProgress();
});

async function loadProgress() {
    try {
        progressData = await apiGet('/api/progress/');
        renderProgressPage(progressData);
    } catch (e) {
        showToast('Failed to load progress', 'error');
    }
}

function renderProgressPage(data) {
    if (!data) return;

    // Stats
    renderProgressStats(data);

    // Subject progress
    renderSubjectProgress(data.progress || []);

    // Weekly chart
    renderWeeklyChart(data.weekly_activity || []);

    // Quiz performance
    renderQuizPerformance(data.progress || []);

    // Strengths
    renderStrengths(data.progress || []);

    // Recommendations
    renderRecommendations(data.progress || []);
}

function renderProgressStats(data) {
    const stats = document.getElementById('progressStats');
    if (!stats) return;

    const progList = data.progress || [];
    const totalTopics = progList.reduce((s, p) => s + (p.topics_completed || 0), 0);
    const avgProgress = progList.length > 0
        ? Math.round(progList.reduce((s, p) => s + p.progress, 0) / progList.length)
        : 0;
    const quizCount = (data.recent_quizzes || []).length;
    const quizAvg = quizCount > 0
        ? Math.round(data.recent_quizzes.reduce((s, q) => s + q.score, 0) / quizCount)
        : 0;

    stats.innerHTML = `
        <div class="stat-card gradient-purple">
            <div class="stat-icon"><i class="fas fa-graduation-cap"></i></div>
            <div class="stat-info">
                <div class="stat-num">${totalTopics}</div>
                <div class="stat-label">Topics Completed</div>
            </div>
        </div>
        <div class="stat-card gradient-blue">
            <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
            <div class="stat-info">
                <div class="stat-num">${avgProgress}%</div>
                <div class="stat-label">Avg Progress</div>
            </div>
        </div>
        <div class="stat-card gradient-cyan">
            <div class="stat-icon"><i class="fas fa-trophy"></i></div>
            <div class="stat-info">
                <div class="stat-num">${quizAvg}%</div>
                <div class="stat-label">Quiz Average</div>
            </div>
        </div>
        <div class="stat-card gradient-pink">
            <div class="stat-icon"><i class="fas fa-comments"></i></div>
            <div class="stat-info">
                <div class="stat-num">${data.total_conversations || 0}</div>
                <div class="stat-label">AI Sessions</div>
            </div>
        </div>
    `;
}

function renderSubjectProgress(progress) {
    const list = document.getElementById('subjectProgressList');
    if (!list) return;

    if (!progress.length) {
        list.innerHTML = '<div class="empty-state"><i class="fas fa-chart-bar"></i><p>Start learning to track progress!</p></div>';
        return;
    }

    list.innerHTML = progress.sort((a, b) => b.progress - a.progress).map(p => {
        const color = SUBJECT_COLORS[p.subject_id] || '#7c3aed';
        const icon = SUBJECT_ICONS[p.subject_id] || '📚';
        const name = SUBJECT_NAMES[p.subject_id] || p.subject_id;
        const pct = Math.round(p.progress);

        return `
        <div class="sp-item">
            <div class="sp-header">
                <div class="sp-name">
                    <span>${icon}</span> ${name}
                </div>
                <div class="sp-pct" style="color:${color}">${pct}%</div>
            </div>
            <div class="sp-bar">
                <div class="sp-fill" style="width:${pct}%;background:${color}"></div>
            </div>
            <div class="sp-meta">
                ${p.topics_completed}/${p.total_topics} topics · Quiz avg: ${Math.round(p.quiz_avg_score || 0)}%
                · Last studied: ${formatDate(p.last_studied)}
            </div>
        </div>`;
    }).join('');
}

function renderWeeklyChart(activity) {
    const chart = document.getElementById('weeklyChart');
    if (!chart) return;

    const max = Math.max(...activity.map(d => d.sessions), 1);
    chart.innerHTML = activity.map((d, i) => `
        <div class="weekly-bar-wrap">
            <div class="weekly-count">${d.sessions || 0}</div>
            <div class="weekly-bar-container" style="height:120px">
                <div class="weekly-bar"
                     style="height:${Math.max((d.sessions / max) * 100, 3)}%;${i === activity.length - 1 ? 'opacity:1;box-shadow:0 0 10px rgba(124,58,237,0.5)' : 'opacity:0.7'}"></div>
            </div>
            <div class="weekly-day">${d.day}</div>
        </div>
    `).join('');
}

function renderQuizPerformance(progress) {
    const container = document.getElementById('quizPerformance');
    if (!container) return;

    const withQuizzes = progress.filter(p => p.quiz_avg_score > 0);
    if (!withQuizzes.length) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-trophy"></i><p>Take quizzes to see performance</p></div>';
        return;
    }

    container.innerHTML = withQuizzes.map(p => {
        const score = Math.round(p.quiz_avg_score);
        const color = score >= 80 ? '#10b981' : score >= 60 ? '#d97706' : '#ef4444';
        return `
        <div class="qp-item">
            <div class="qp-name">${SUBJECT_ICONS[p.subject_id] || '📚'} ${SUBJECT_NAMES[p.subject_id] || p.subject_id}</div>
            <div class="qp-bar"><div class="qp-fill" style="width:${score}%;background:${color}"></div></div>
            <div class="qp-score" style="color:${color}">${score}%</div>
        </div>`;
    }).join('');
}

function renderStrengths(progress) {
    const container = document.getElementById('strengthsWrap');
    if (!container) return;

    const strong = progress.filter(p => p.progress >= 50).sort((a, b) => b.progress - a.progress);
    const weak = progress.filter(p => p.progress < 50).sort((a, b) => a.progress - b.progress);

    container.innerHTML = `
        <div class="strength-section">
            <h4 style="color:var(--green)"><i class="fas fa-check-circle"></i> Strengths</h4>
            <div class="strength-tags">
                ${strong.length > 0
                    ? strong.map(p => `<span class="strength-tag strong">${SUBJECT_ICONS[p.subject_id] || ''} ${SUBJECT_NAMES[p.subject_id] || p.subject_id}</span>`).join('')
                    : '<span style="color:var(--text-muted);font-size:0.8rem">Keep learning to identify strengths</span>'}
            </div>
        </div>
        <div class="strength-section">
            <h4 style="color:var(--red)"><i class="fas fa-target"></i> Focus Areas</h4>
            <div class="strength-tags">
                ${weak.length > 0
                    ? weak.map(p => `<span class="strength-tag weak">${SUBJECT_ICONS[p.subject_id] || ''} ${SUBJECT_NAMES[p.subject_id] || p.subject_id}</span>`).join('')
                    : '<span style="color:var(--text-muted);font-size:0.8rem">Great job! No weak areas detected.</span>'}
            </div>
        </div>
    `;
}

function renderRecommendations(progress) {
    const container = document.getElementById('recommendationsList');
    if (!container) return;

    const recs = [];

    // Find lowest progress subjects
    const sorted = progress.sort((a, b) => a.progress - b.progress);
    if (sorted.length > 0) {
        const lowest = sorted[0];
        recs.push({
            icon: 'fa-book-open',
            title: `Study ${SUBJECT_NAMES[lowest.subject_id] || lowest.subject_id}`,
            desc: `Your progress is at ${Math.round(lowest.progress)}% — time to level up!`,
            action: () => window.location.href = `/subjects`
        });
    }

    // Quiz recommendation
    const noQuiz = progress.find(p => p.quiz_avg_score === 0);
    if (noQuiz) {
        recs.push({
            icon: 'fa-question-circle',
            title: `Take a ${SUBJECT_NAMES[noQuiz.subject_id] || noQuiz.subject_id} Quiz`,
            desc: 'Test your knowledge to get a quiz score',
            action: () => window.location.href = `/quiz?subject=${noQuiz.subject_id}`
        });
    }

    recs.push({
        icon: 'fa-comments',
        title: 'Chat with AI Mentor',
        desc: 'Ask questions to deepen your understanding',
        action: () => window.location.href = '/chat'
    });

    container.innerHTML = recs.map(r => `
        <div class="rec-item" onclick="(${r.action})()">
            <div class="rec-icon"><i class="fas ${r.icon}"></i></div>
            <div>
                <div class="rec-title">${r.title}</div>
                <div class="rec-desc">${r.desc}</div>
            </div>
            <i class="fas fa-arrow-right" style="margin-left:auto;color:var(--text-muted)"></i>
        </div>
    `).join('');
}

function setTimeRange(range, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    // In a full implementation, this would re-filter data by time range
    showToast(`Showing ${range} activity`, 'info');
}
