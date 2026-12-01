/**
 * Chat Page JavaScript
 */

let currentConvoId = null;
let currentMode = 'beginner';
let currentSubject = 'general';
let isSending = false;
let allConversations = [];

// Configure marked
if (window.marked) {
    marked.setOptions({
        highlight: (code, lang) => {
            if (window.hljs && lang && hljs.getLanguage(lang)) {
                return hljs.highlight(code, { language: lang }).value;
            }
            return code;
        },
        breaks: true,
        gfm: true
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    await loadConversations();
    checkStartupParams();
});

// ---- Startup ----
function checkStartupParams() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const q = params.get('q');
    const subject = params.get('subject');

    if (subject) {
        currentSubject = subject;
        const sel = document.getElementById('chatSubjectFilter');
        if (sel) sel.value = subject;
    }

    if (id) {
        loadConversation(id);
    } else if (q) {
        startNewChat();
        setTimeout(() => sendMessageText(q), 100);
    } else {
        showWelcome();
    }
}

// ---- Conversations ----
async function loadConversations() {
    try {
        const data = await apiGet('/api/chat/conversations');
        allConversations = data.conversations || [];
        renderConversationsList(allConversations);
    } catch (e) {
        console.error('Failed to load conversations:', e);
    }
}

function renderConversationsList(convos) {
    const list = document.getElementById('conversationsList');
    if (!list) return;

    if (!convos.length) {
        list.innerHTML = `
            <div class="empty-convos">
                <i class="fas fa-comment-slash"></i>
                <p>No conversations yet</p>
                <button class="btn-sm btn-primary" onclick="startNewChat()">Start Chat</button>
            </div>`;
        return;
    }

    list.innerHTML = convos.map(c => `
        <div class="convo-item ${c.id === currentConvoId ? 'active' : ''}" 
             onclick="loadConversation('${c.id}')"
             data-id="${c.id}">
            <div class="convo-icon"><i class="fas fa-comments"></i></div>
            <div style="flex:1;min-width:0">
                <div class="convo-title">${escapeHtml(c.title)}</div>
                <div class="convo-time">${formatDate(c.updated_at)} · ${c.message_count} msgs</div>
            </div>
            <button class="convo-delete" onclick="deleteConversation('${c.id}', event)">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

function filterConversations(query) {
    const filtered = query
        ? allConversations.filter(c => c.title.toLowerCase().includes(query.toLowerCase()))
        : allConversations;
    renderConversationsList(filtered);
}

function filterBySubject(subject) {
    currentSubject = subject;
}

async function loadConversation(id) {
    if (id === currentConvoId) return;
    currentConvoId = id;

    try {
        const data = await apiGet(`/api/chat/conversations/${id}`);
        const convo = data.conversation;
        currentMode = convo.mode || 'beginner';
        currentSubject = convo.subject || 'general';

        hideWelcome();
        clearMessages();

        const titleEl = document.getElementById('chatConvoTitle');
        if (titleEl) titleEl.textContent = convo.title;

        // Render messages
        const messages = convo.messages || [];
        messages.forEach(msg => appendMessage(msg.role, msg.content, msg.id, msg.is_bookmarked, false));

        // Scroll to bottom
        scrollToBottom(document.getElementById('messagesArea'));

        // Update sidebar active
        document.querySelectorAll('.convo-item').forEach(el => {
            el.classList.toggle('active', el.dataset.id === id);
        });

        // Update mode
        setModeUI(currentMode);
        updateModeBadge(currentMode);
    } catch (e) {
        showToast('Failed to load conversation', 'error');
    }
}

async function deleteConversation(id, event) {
    event.stopPropagation();
    if (!confirm('Delete this conversation?')) return;

    try {
        await apiDelete(`/api/chat/conversations/${id}`);
        allConversations = allConversations.filter(c => c.id !== id);
        renderConversationsList(allConversations);

        if (currentConvoId === id) {
            currentConvoId = null;
            showWelcome();
            clearMessages();
        }
        showToast('Conversation deleted', 'info');
    } catch (e) {
        showToast('Failed to delete', 'error');
    }
}

// ---- New Chat ----
function startNewChat() {
    currentConvoId = null;
    clearMessages();
    showWelcome();

    const titleEl = document.getElementById('chatConvoTitle');
    if (titleEl) titleEl.textContent = 'New Conversation';

    document.querySelectorAll('.convo-item').forEach(el => el.classList.remove('active'));
    document.getElementById('chatInput')?.focus();

    // Close mobile sidebar
    document.getElementById('chatSidebar')?.classList.remove('open');
}

// ---- Messages ----
function showWelcome() {
    const welcome = document.getElementById('chatWelcome');
    if (welcome) welcome.style.display = 'flex';
}

function hideWelcome() {
    const welcome = document.getElementById('chatWelcome');
    if (welcome) welcome.style.display = 'none';
}

function clearMessages() {
    const list = document.getElementById('messagesList');
    if (list) list.innerHTML = '';
}

function appendMessage(role, content, messageId = null, isBookmarked = false, scroll = true) {
    hideWelcome();
    const list = document.getElementById('messagesList');
    if (!list) return;

    const wrap = document.createElement('div');
    wrap.className = `message-wrap ${role}`;
    if (messageId) wrap.dataset.messageId = messageId;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const initials = APP.user ? APP.user.name.split(' ').map(n => n[0]).join('').slice(0, 2) : 'U';

    let renderedContent = content;
    if (role === 'assistant' && window.marked) {
        renderedContent = marked.parse(content);
        // Wrap code blocks with copy button
        renderedContent = renderedContent.replace(
            /<pre><code class="language-(\w+)">([\s\S]*?)<\/code><\/pre>/g,
            (match, lang, code) => `
                <div class="code-block-wrap">
                    <div class="code-block-header">
                        <span class="code-lang">${lang}</span>
                        <button class="copy-code-btn" onclick="copyCode(this)">
                            <i class="fas fa-copy"></i> Copy
                        </button>
                    </div>
                    <pre><code class="language-${lang}">${code}</code></pre>
                </div>`
        );
    }

    wrap.innerHTML = `
        <div class="msg-avatar ${role}">
            ${role === 'assistant'
                ? '<i class="fas fa-robot"></i>'
                : initials}
        </div>
        <div>
            <div class="msg-bubble ${role}">${renderedContent}</div>
            <div class="msg-time">${time}</div>
            ${role === 'assistant' ? `
                <div class="msg-actions">
                    <button class="msg-action-btn ${isBookmarked ? 'bookmarked' : ''}" 
                            onclick="toggleBookmark(this, '${messageId}')">
                        <i class="fas fa-bookmark"></i> ${isBookmarked ? 'Bookmarked' : 'Bookmark'}
                    </button>
                    <button class="msg-action-btn" onclick="copyMessage(this)">
                        <i class="fas fa-copy"></i> Copy
                    </button>
                    <button class="msg-action-btn" onclick="regenerateResponse(this)">
                        <i class="fas fa-redo"></i> Regenerate
                    </button>
                </div>` : ''}
        </div>
    `;

    list.appendChild(wrap);

    // Apply syntax highlighting
    if (window.hljs) {
        wrap.querySelectorAll('pre code').forEach(block => hljs.highlightElement(block));
    }

    if (scroll) scrollToBottom(document.getElementById('messagesArea'));
}

// ---- Send Message ----
async function sendMessage() {
    const input = document.getElementById('chatInput');
    const text = input?.value.trim();
    if (!text || isSending) return;
    sendMessageText(text);
    if (input) { input.value = ''; input.style.height = 'auto'; updateCharCount(); }
}

async function sendMessageText(text) {
    if (!text || isSending) return;
    isSending = true;

    const sendBtn = document.getElementById('sendBtn');
    if (sendBtn) { sendBtn.disabled = true; sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>'; }

    appendMessage('user', text, null, false, true);
    showTyping();

    try {
        const data = await apiPost('/api/chat/send', {
            message: text,
            conversation_id: currentConvoId,
            mode: currentMode,
            subject: currentSubject
        });

        hideTyping();

        if (!currentConvoId) {
            currentConvoId = data.conversation_id;
            const titleEl = document.getElementById('chatConvoTitle');
            if (titleEl) titleEl.textContent = data.conversation_title;

            // Add to sidebar
            await loadConversations();
        }

        appendMessage('assistant', data.message.content, data.message.id, false, true);

        // Update XP
        if (data.user_xp && APP.user) {
            APP.user.total_xp = data.user_xp;
            const xpEl = document.getElementById('sidebarXP');
            if (xpEl) xpEl.textContent = `${data.user_xp} XP · Lv.${APP.user.level || 1}`;
        }

        // Update AI status
        const demoBanner = document.getElementById('demoBanner');
        if (demoBanner) {
            demoBanner.style.display = data.is_demo ? 'flex' : 'none';
        }

    } catch (e) {
        hideTyping();
        appendMessage('assistant', '⚠️ Sorry, something went wrong. Please try again.', null, false, true);
        showToast('Failed to send message', 'error');
    }

    isSending = false;
    if (sendBtn) { sendBtn.disabled = false; sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i>'; }
}

function sendSuggestion(text) {
    sendMessageText(text);
}

function showTyping() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.style.display = 'flex';
        scrollToBottom(document.getElementById('messagesArea'));
    }
}

function hideTyping() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.style.display = 'none';
}

// ---- Input Handling ----
function handleInputKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
    updateCharCount();
}

function autoResize(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
    updateCharCount();
}

function updateCharCount() {
    const input = document.getElementById('chatInput');
    const count = document.getElementById('charCount');
    if (input && count) count.textContent = `${input.value.length} chars`;
}

function insertCodeBlock() {
    const input = document.getElementById('chatInput');
    if (!input) return;
    const pos = input.selectionStart;
    const before = input.value.substring(0, pos);
    const after = input.value.substring(pos);
    input.value = before + '```python\n\n```' + after;
    input.selectionStart = input.selectionEnd = pos + 10;
    input.focus();
}

// ---- Mode ----
function setMode(mode) {
    currentMode = mode;
    setModeUI(mode);
    updateModeBadge(mode);
}

function setModeUI(mode) {
    document.querySelectorAll('.mode-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
}

function updateModeBadge(mode) {
    const modeInfo = {
        beginner: { icon: 'fa-seedling', label: 'Beginner Mode' },
        technical: { icon: 'fa-cog', label: 'Technical Mode' },
        exam: { icon: 'fa-graduation-cap', label: 'Exam Mode' },
        code: { icon: 'fa-code', label: 'Code Mode' }
    };
    const info = modeInfo[mode] || modeInfo.beginner;
    const badge = document.getElementById('aiModeBadge');
    if (badge) badge.innerHTML = `<i class="fas ${info.icon}"></i> ${info.label}`;
}

// ---- Actions ----
function clearChat() {
    if (!confirm('Clear this conversation? This cannot be undone.')) return;
    clearMessages();
    showWelcome();
    if (currentConvoId) {
        deleteConversation(currentConvoId, { stopPropagation: () => {} });
    }
    currentConvoId = null;
}

function exportChat() {
    const messages = document.querySelectorAll('.message-wrap');
    if (!messages.length) { showToast('No messages to export', 'info'); return; }

    let text = `AI Mentor Chat Export\n${'='.repeat(50)}\nDate: ${new Date().toLocaleString()}\n\n`;
    messages.forEach(wrap => {
        const role = wrap.classList.contains('user') ? 'You' : 'AI Mentor';
        const content = wrap.querySelector('.msg-bubble')?.innerText || '';
        text += `${role}:\n${content}\n\n${'─'.repeat(40)}\n\n`;
    });

    const blob = new Blob([text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ai-mentor-chat-${Date.now()}.txt`;
    a.click();
    showToast('Chat exported!', 'success');
}

async function toggleBookmark(btn, messageId) {
    if (!messageId) { showToast('Cannot bookmark this message', 'info'); return; }

    const isBookmarked = btn.classList.contains('bookmarked');

    try {
        if (isBookmarked) {
            // Find and delete bookmark
            const data = await apiGet('/api/bookmarks/');
            const bm = data.bookmarks.find(b => b.message_id === messageId);
            if (bm) {
                await apiDelete(`/api/bookmarks/${bm.id}`);
                btn.classList.remove('bookmarked');
                btn.innerHTML = '<i class="fas fa-bookmark"></i> Bookmark';
                showToast('Bookmark removed', 'info');
            }
        } else {
            await apiPost('/api/bookmarks/add', { message_id: messageId });
            btn.classList.add('bookmarked');
            btn.innerHTML = '<i class="fas fa-bookmark"></i> Bookmarked';
            showToast('Bookmarked! ⭐', 'success');
        }
    } catch (e) {
        showToast('Could not bookmark this message', 'error');
    }
}

function copyMessage(btn) {
    const bubble = btn.closest('.message-wrap')?.querySelector('.msg-bubble');
    if (!bubble) return;
    navigator.clipboard.writeText(bubble.innerText).then(() => {
        btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
        setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i> Copy'; }, 2000);
    });
}

function copyCode(btn) {
    const code = btn.closest('.code-block-wrap')?.querySelector('code');
    if (!code) return;
    navigator.clipboard.writeText(code.innerText).then(() => {
        btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
        setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i> Copy'; }, 2000);
    });
}

async function regenerateResponse(btn) {
    const wrap = btn.closest('.message-wrap');
    const prevUserWrap = wrap?.previousElementSibling;
    if (!prevUserWrap) return;
    const userText = prevUserWrap.querySelector('.msg-bubble')?.innerText;
    if (!userText) return;

    wrap.remove();
    await sendMessageText(userText);
}

// ---- Mobile ----
function toggleChatSidebar() {
    document.getElementById('chatSidebar')?.classList.toggle('open');
}

function uploadFile() {
    showToast('File upload coming soon!', 'info');
}

function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
}
