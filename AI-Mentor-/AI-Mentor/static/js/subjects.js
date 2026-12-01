/**
 * Subjects Page JavaScript
 */

let allSubjects = [];
let currentLevelFilter = 'all';
let currentSubjectId = null;

document.addEventListener('DOMContentLoaded', async () => {
    await loadSubjects();
});

async function loadSubjects() {
    try {
        const data = await apiGet('/api/subjects/');
        allSubjects = data.subjects || [];

        const count = document.getElementById('subjectCount');
        if (count) count.textContent = allSubjects.length;

        renderSubjects(allSubjects);
    } catch (e) {
        showToast('Failed to load subjects', 'error');
    }
}

function renderSubjects(subjects) {
    const grid = document.getElementById('subjectsGrid');
    if (!grid) return;

    if (!subjects.length) {
        grid.innerHTML = '<div class="empty-state"><i class="fas fa-book"></i><p>No subjects found</p></div>';
        return;
    }

    grid.innerHTML = subjects.map(s => `
        <div class="subject-card" onclick="openSubjectModal('${s.id}')" style="border-top: 3px solid ${s.color}">
            <div class="subject-card-icon" style="background:${s.color}22; color:${s.color}">
                ${s.icon}
            </div>
            <div class="subject-card-name">${s.name}</div>
            <div class="subject-card-desc">${s.description}</div>
            <div class="subject-card-meta">
                <span class="level-badge ${s.level}">${s.level}</span>
                <span class="topic-count"><i class="fas fa-list" style="margin-right:4px"></i>${s.total_topics} topics</span>
            </div>
        </div>
    `).join('');
}

function filterSubjects(query) {
    const filtered = allSubjects.filter(s =>
        s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.description.toLowerCase().includes(query.toLowerCase())
    );
    applyFilters(filtered);
}

function filterByLevel(level, btn) {
    currentLevelFilter = level;
    document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyFilters(allSubjects);
}

function applyFilters(subjects) {
    let filtered = subjects;
    if (currentLevelFilter !== 'all') {
        filtered = filtered.filter(s => s.level === currentLevelFilter);
    }
    renderSubjects(filtered);
}

function openSubjectModal(subjectId) {
    const subject = allSubjects.find(s => s.id === subjectId);
    if (!subject) return;

    currentSubjectId = subjectId;
    const modal = document.getElementById('subjectModal');
    const header = document.getElementById('subjectModalHeader');

    document.getElementById('subjectModalIcon').textContent = subject.icon;
    document.getElementById('subjectModalName').textContent = subject.name;
    document.getElementById('subjectModalLevel').textContent = subject.level;
    document.getElementById('subjectModalLevel').className = `level-badge ${subject.level}`;
    document.getElementById('subjectModalDesc').textContent = subject.description;
    if (header) header.style.borderTop = `4px solid ${subject.color}`;

    // Topics
    const topicsList = document.getElementById('subjectTopicsList');
    if (topicsList) {
        topicsList.innerHTML = subject.topics.map((t, i) => `
            <div class="topic-item ${t.completed ? 'done' : ''}">
                <i class="fas ${t.completed ? 'fa-check-circle' : 'fa-circle'}"></i>
                <span style="flex:1">${t.title}</span>
                <span class="topic-duration"><i class="fas fa-clock"></i> ${t.duration}</span>
                <button class="btn-sm btn-outline" onclick="askAboutTopic('${escapeHtml(t.title)}', '${subjectId}', event)">
                    Ask AI
                </button>
            </div>
        `).join('');
    }

    // Sample questions
    const sampleQ = document.getElementById('subjectSampleQuestions');
    if (sampleQ) {
        sampleQ.innerHTML = subject.sample_questions.map(q => `
            <div class="sample-q" onclick="chatAboutQuestion('${escapeHtml(q)}', '${subjectId}')">
                <i class="fas fa-arrow-right" style="margin-right:0.5rem"></i>${q}
            </div>
        `).join('');
    }

    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeSubjectModal(event) {
    if (event && event.target !== document.getElementById('subjectModal')) return;
    document.getElementById('subjectModal').style.display = 'none';
    document.body.style.overflow = '';
}

function chatAboutSubject() {
    if (!currentSubjectId) return;
    const subject = allSubjects.find(s => s.id === currentSubjectId);
    const question = `Explain ${subject?.name || 'this subject'} to me. Start with the basics.`;
    window.location.href = `/chat?q=${encodeURIComponent(question)}&subject=${currentSubjectId}`;
}

function chatAboutQuestion(question, subjectId) {
    window.location.href = `/chat?q=${encodeURIComponent(question)}&subject=${subjectId}`;
}

function askAboutTopic(topic, subjectId, event) {
    event.stopPropagation();
    const q = `Explain "${topic}" with examples and simple explanations.`;
    window.location.href = `/chat?q=${encodeURIComponent(q)}&subject=${subjectId}`;
}

function takeSubjectQuiz() {
    if (!currentSubjectId) return;
    window.location.href = `/quiz?subject=${currentSubjectId}`;
}

function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
}
