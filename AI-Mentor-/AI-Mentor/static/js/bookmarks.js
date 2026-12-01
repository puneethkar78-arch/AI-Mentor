/**
 * Bookmarks Page JavaScript
 */

let allBookmarks = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadBookmarks();
});

async function loadBookmarks() {
    try {
        const data = await apiGet('/api/bookmarks/');
        allBookmarks = data.bookmarks || [];
        renderBookmarks(allBookmarks);
    } catch (e) {
        showToast('Failed to load bookmarks', 'error');
    }
}

function renderBookmarks(bookmarks) {
    const container = document.getElementById('bookmarksList');
    if (!container) return;

    if (!bookmarks.length) {
        container.innerHTML = `
            <div class="empty-state large" style="grid-column: 1 / -1;">
                <i class="fas fa-bookmark"></i>
                <h3>No Bookmarks Yet</h3>
                <p>Bookmark AI responses during chat by clicking the bookmark icon on any message.</p>
                <a href="/chat" class="btn-primary" style="margin-top: 1rem;">
                    <i class="fas fa-comments"></i> Go to Chat
                </a>
            </div>
        `;
        return;
    }

    container.innerHTML = bookmarks.map(b => {
        let contentHtml = b.full_content || b.message_content || '';
        if (window.marked) {
            contentHtml = marked.parse(contentHtml);
        }

        return `
            <div class="bookmark-card" id="bm-${b.id}">
                <div class="bookmark-card-header">
                    <div>
                        <div class="bookmark-title"><i class="fas fa-bookmark" style="color:var(--yellow);margin-right:6px;"></i> Saved Response</div>
                        <div class="bookmark-time">${formatDate(b.created_at)}</div>
                    </div>
                    <button class="bookmark-remove" onclick="deleteBookmark('${b.id}')" title="Remove bookmark">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="bookmark-content">${contentHtml}</div>
                ${b.note ? `<div class="bookmark-note"><i class="fas fa-sticky-note"></i> ${b.note}</div>` : ''}
            </div>
        `;
    }).join('');
}

function filterBookmarks(query) {
    const q = (query || '').toLowerCase();
    const filtered = allBookmarks.filter(b => 
        (b.message_content && b.message_content.toLowerCase().includes(q)) ||
        (b.full_content && b.full_content.toLowerCase().includes(q)) ||
        (b.note && b.note.toLowerCase().includes(q))
    );
    renderBookmarks(filtered);
}

async function deleteBookmark(id) {
    if (!confirm('Are you sure you want to remove this bookmark?')) return;
    try {
        await apiDelete(`/api/bookmarks/${id}`);
        allBookmarks = allBookmarks.filter(b => b.id !== id);
        renderBookmarks(allBookmarks);
        showToast('Bookmark removed', 'info');
    } catch (e) {
        showToast('Failed to delete bookmark', 'error');
    }
}

function exportBookmarks() {
    if (!allBookmarks.length) {
        showToast('No bookmarks to export', 'info');
        return;
    }

    let text = `AI Mentor - Saved Bookmarks & Notes\n${'='.repeat(50)}\nDate: ${new Date().toLocaleString()}\n\n`;
    allBookmarks.forEach((b, i) => {
        text += `Bookmark #${i + 1} (${formatDate(b.created_at)})\n`;
        if (b.note) text += `Note: ${b.note}\n`;
        text += `\nContent:\n${b.full_content || b.message_content}\n\n${'─'.repeat(40)}\n\n`;
    });

    const blob = new Blob([text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ai-mentor-bookmarks-${Date.now()}.txt`;
    a.click();
    showToast('Bookmarks exported!', 'success');
}
