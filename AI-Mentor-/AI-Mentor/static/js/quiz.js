/**
 * Quiz Page JavaScript
 */

let quizConfig = {
    subject_id: 'machine-learning',
    num_questions: 5,
    difficulty: 'medium'
};

let quizData = {
    quiz_id: null,
    questions: [],
    answers: {},
    currentIndex: 0,
    startTime: null,
    timer: null
};

const SUBJECT_ICONS = {
    'machine-learning': '🧠',
    'deep-learning': '🔮',
    'python-programming': '🐍',
    'artificial-intelligence': '🤖',
    'data-science': '📊',
    'nlp': '💬',
    'computer-vision': '👁️',
    'generative-ai': '✨',
    'neural-networks': '🕸️',
    'statistics': '📐'
};

const SUBJECT_NAMES = {
    'machine-learning': 'Machine Learning',
    'deep-learning': 'Deep Learning',
    'python-programming': 'Python Programming',
    'artificial-intelligence': 'Artificial Intelligence',
    'data-science': 'Data Science',
    'nlp': 'NLP',
    'computer-vision': 'Computer Vision',
    'generative-ai': 'Generative AI',
    'neural-networks': 'Neural Networks',
    'statistics': 'Statistics & Math'
};

document.addEventListener('DOMContentLoaded', async () => {
    renderSubjectGrid();
    await loadQuizHistory();

    // Check URL params
    const params = new URLSearchParams(window.location.search);
    const subject = params.get('subject');
    if (subject) {
        quizConfig.subject_id = subject;
        highlightSubject(subject);
    }
});

function renderSubjectGrid() {
    const grid = document.getElementById('quizSubjectGrid');
    if (!grid) return;

    grid.innerHTML = Object.entries(SUBJECT_NAMES).map(([id, name]) => `
        <button class="subject-select-btn ${id === quizConfig.subject_id ? 'selected' : ''}"
                data-subject="${id}"
                onclick="selectSubject('${id}', this)">
            ${SUBJECT_ICONS[id] || '📚'} ${name}
        </button>
    `).join('');
}

function selectSubject(id, btn) {
    quizConfig.subject_id = id;
    document.querySelectorAll('.subject-select-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
}

function highlightSubject(id) {
    document.querySelectorAll('.subject-select-btn').forEach(b => {
        b.classList.toggle('selected', b.dataset.subject === id);
    });
}

function selectNum(num, btn) {
    quizConfig.num_questions = num;
    document.querySelectorAll('.num-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function selectDiff(diff, btn) {
    quizConfig.difficulty = diff;
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

async function startQuiz() {
    try {
        showToast('Generating quiz...', 'info');
        const data = await apiPost('/api/quiz/generate', quizConfig);

        quizData.quiz_id = data.quiz_id;
        quizData.questions = data.questions;
        quizData.answers = {};
        quizData.currentIndex = 0;
        quizData.startTime = Date.now();

        showQuizSection('quizTaking');
        document.getElementById('totalQ').textContent = quizData.questions.length;
        document.getElementById('quizSubjectBadge').textContent = SUBJECT_NAMES[quizConfig.subject_id] || quizConfig.subject_id;

        startTimer();
        renderQuestion(0);
    } catch (e) {
        showToast('Failed to generate quiz: ' + e.message, 'error');
    }
}

function startTimer() {
    clearInterval(quizData.timer);
    const start = Date.now();
    quizData.timer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - start) / 1000);
        const m = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const s = (elapsed % 60).toString().padStart(2, '0');
        const timerEl = document.getElementById('quizTimer');
        if (timerEl) timerEl.textContent = `${m}:${s}`;
    }, 1000);
}

function renderQuestion(index) {
    const q = quizData.questions[index];
    if (!q) return;

    document.getElementById('qNum').textContent = index + 1;
    document.getElementById('currentQ').textContent = index + 1;
    document.getElementById('questionText').textContent = q.question;

    // Progress
    const pct = ((index + 1) / quizData.questions.length) * 100;
    document.getElementById('quizProgressFill').style.width = pct + '%';

    // Options
    const optGrid = document.getElementById('optionsGrid');
    if (optGrid) {
        optGrid.innerHTML = Object.entries(q.options).map(([key, val]) => `
            <button class="option-btn ${quizData.answers[index] === key ? 'selected' : ''}"
                    data-key="${key}"
                    onclick="selectAnswer(${index}, '${key}', this)">
                <span class="option-letter">${key}</span>
                <span>${val}</span>
            </button>
        `).join('');
    }

    // Nav buttons
    document.getElementById('prevBtn').disabled = index === 0;
    const nextBtn = document.getElementById('nextBtn');
    if (index === quizData.questions.length - 1) {
        nextBtn.innerHTML = 'Submit Quiz <i class="fas fa-check"></i>';
        nextBtn.onclick = submitQuiz;
    } else {
        nextBtn.innerHTML = 'Next <i class="fas fa-arrow-right"></i>';
        nextBtn.onclick = nextQuestion;
    }
}

function selectAnswer(index, key, btn) {
    quizData.answers[index] = key;
    document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
}

function nextQuestion() {
    if (quizData.currentIndex < quizData.questions.length - 1) {
        quizData.currentIndex++;
        renderQuestion(quizData.currentIndex);
    }
}

function prevQuestion() {
    if (quizData.currentIndex > 0) {
        quizData.currentIndex--;
        renderQuestion(quizData.currentIndex);
    }
}

async function submitQuiz() {
    clearInterval(quizData.timer);
    const timeTaken = Math.floor((Date.now() - quizData.startTime) / 1000);

    try {
        const data = await apiPost('/api/quiz/submit', {
            quiz_id: quizData.quiz_id,
            answers: quizData.answers
        });

        showQuizSection('quizResults');
        renderResults(data, timeTaken);
        await loadQuizHistory();
    } catch (e) {
        showToast('Failed to submit quiz: ' + e.message, 'error');
    }
}

function renderResults(data, timeTaken) {
    const score = Math.round(data.score);

    document.getElementById('resultsScore').textContent = score + '%';
    document.getElementById('resultsTitle').textContent =
        score >= 80 ? '🎉 Excellent Work!' :
        score >= 60 ? '👍 Good Job!' :
        score >= 40 ? '📚 Keep Learning!' : '💪 Keep Practicing!';
    document.getElementById('resultsMsg').textContent =
        score >= 80 ? 'Outstanding performance! You really know this topic.' :
        score >= 60 ? "Good effort! Review the wrong answers to improve." :
        "Don't worry! Every mistake is a learning opportunity.";

    document.getElementById('correctCount').textContent = data.correct;
    document.getElementById('wrongCount').textContent = data.total - data.correct;
    document.getElementById('timeTaken').textContent = formatTime(timeTaken);
    document.getElementById('xpEarned').textContent = `${data.xp_earned} XP`;

    // Score circle color
    const circle = document.getElementById('resultsScoreCircle');
    if (circle) {
        circle.style.background = score >= 80 ? 'linear-gradient(135deg, #059669, #10b981)' :
                                  score >= 60 ? 'linear-gradient(135deg, #d97706, #f59e0b)' :
                                  'linear-gradient(135deg, #dc2626, #ef4444)';
    }

    // Store results for review
    quizData.results = data.results;
}

function reviewAnswers() {
    const review = document.getElementById('resultsReview');
    if (!review || !quizData.results) return;

    if (review.innerHTML) { review.innerHTML = ''; return; }

    review.innerHTML = '<h3 style="margin-bottom:1rem"><i class="fas fa-search" style="color:var(--purple-light)"></i> Answer Review</h3>' +
        quizData.results.map((r, i) => `
        <div class="review-item ${r.is_correct ? 'correct' : 'wrong'}">
            <div class="review-q">${i+1}. ${r.question}</div>
            <div class="review-answer">
                Your answer: <span class="${r.is_correct ? 'correct' : 'wrong'}">${r.selected_answer ? r.options?.[r.selected_answer] || r.selected_answer : 'Not answered'}</span>
                ${!r.is_correct ? `<br>Correct: <span class="correct">${r.options?.[r.correct_answer] || r.correct_answer}</span>` : ''}
            </div>
            ${r.explanation ? `<div class="review-explanation"><i class="fas fa-lightbulb"></i> ${r.explanation}</div>` : ''}
        </div>
    `).join('');
}

function retakeQuiz() {
    quizData.answers = {};
    quizData.currentIndex = 0;
    quizData.startTime = Date.now();
    document.getElementById('resultsReview').innerHTML = '';
    showQuizSection('quizTaking');
    startTimer();
    renderQuestion(0);
}

function goToQuizSetup() {
    showQuizSection('quizSetup');
    document.getElementById('resultsReview').innerHTML = '';
}

function exitQuiz() {
    if (confirm('Exit quiz? Progress will be lost.')) {
        clearInterval(quizData.timer);
        goToQuizSetup();
    }
}

function showQuizSection(id) {
    ['quizSetup', 'quizTaking', 'quizResults'].forEach(sid => {
        const el = document.getElementById(sid);
        if (el) el.style.display = sid === id ? 'block' : 'none';
    });
}

async function loadQuizHistory() {
    try {
        const data = await apiGet('/api/quiz/history');
        const list = document.getElementById('quizHistoryList');
        if (!list) return;

        const history = data.history || [];
        if (!history.length) {
            list.innerHTML = '<div class="empty-state"><i class="fas fa-clipboard-list"></i><p>No quizzes taken yet</p></div>';
            return;
        }

        list.innerHTML = history.slice(0, 8).map(q => {
            const score = Math.round(q.score);
            const scoreClass = score >= 80 ? 'good' : score >= 60 ? 'okay' : 'bad';
            return `
            <div class="quiz-history-item">
                <span>${SUBJECT_ICONS[q.subject_id] || '📚'} ${SUBJECT_NAMES[q.subject_id] || q.subject_id}</span>
                <span class="qh-score ${scoreClass}">${score}%</span>
                <span style="font-size:0.7rem;color:var(--text-muted)">${formatDate(q.created_at)}</span>
            </div>`;
        }).join('');
    } catch (e) {}
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
}
