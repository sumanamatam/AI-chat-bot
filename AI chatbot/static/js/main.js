/**
 * Gemini AI Chatbot Frontend Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Element References
    const userInput = document.getElementById('userInput');
    const sendBtn = document.getElementById('sendBtn');
    const chatList = document.getElementById('chatList');
    const messagesContainer = document.getElementById('messagesContainer');
    const welcomeCard = document.getElementById('welcomeCard');
    const charCount = document.getElementById('charCount');
    const clearChatBtn = document.getElementById('clearChatBtn');
    const newChatBtn = document.getElementById('newChatBtn');
    const apiKeyInput = document.getElementById('apiKeyInput');
    const toggleKeyVisibility = document.getElementById('toggleKeyVisibility');
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeText = document.getElementById('themeText');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    const toastContainer = document.getElementById('toastContainer');
    const suggestionCards = document.querySelectorAll('.suggestion-card');

    // Conversation State
    let conversationHistory = [];
    let isGenerating = false;

    // Configure Marked.js for safe markdown parsing
    if (typeof marked !== 'undefined') {
        marked.setOptions({
            highlight: function(code, lang) {
                if (typeof hljs !== 'undefined' && lang && hljs.getLanguage(lang)) {
                    return hljs.highlight(code, { language: lang }).value;
                }
                return typeof hljs !== 'undefined' ? hljs.highlightAuto(code).value : code;
            },
            breaks: true
        });
    }

    // Auto resize textarea & update character count
    userInput.addEventListener('input', () => {
        userInput.style.height = 'auto';
        userInput.style.height = Math.min(userInput.scrollHeight, 180) + 'px';
        
        const len = userInput.value.length;
        charCount.textContent = `${len}/4000`;
        sendBtn.disabled = len === 0 || isGenerating;
    });

    // Handle Enter key (Shift + Enter for newline)
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (userInput.value.trim() && !isGenerating) {
                sendMessage();
            }
        }
    });

    // Send button click listener
    sendBtn.addEventListener('click', () => {
        if (userInput.value.trim() && !isGenerating) {
            sendMessage();
        }
    });

    // Suggestion card clicks
    suggestionCards.forEach(card => {
        card.addEventListener('click', () => {
            const promptText = card.getAttribute('data-prompt');
            if (promptText) {
                userInput.value = promptText;
                userInput.dispatchEvent(new Event('input'));
                sendMessage();
            }
        });
    });

    // Toggle API Key visibility
    toggleKeyVisibility.addEventListener('click', () => {
        const type = apiKeyInput.getAttribute('type') === 'password' ? 'text' : 'password';
        apiKeyInput.setAttribute('type', type);
        toggleKeyVisibility.innerHTML = type === 'password' ? '<i class="fa-solid fa-eye"></i>' : '<i class="fa-solid fa-eye-slash"></i>';
    });

    // Load saved API Key from localStorage if present
    if (localStorage.getItem('gemini_custom_key')) {
        apiKeyInput.value = localStorage.getItem('gemini_custom_key');
    }

    apiKeyInput.addEventListener('change', () => {
        localStorage.setItem('gemini_custom_key', apiKeyInput.value.trim());
        showToast('API Key preference updated', 'info');
    });

    // Theme Toggle Logic
    let isDark = true;
    themeToggleBtn.addEventListener('click', () => {
        isDark = !isDark;
        document.body.classList.toggle('light-theme', !isDark);
        document.body.classList.toggle('dark-theme', isDark);
        themeText.textContent = isDark ? 'Dark Mode' : 'Light Mode';
        themeToggleBtn.querySelector('i').className = isDark ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    });

    // Mobile Sidebar Toggle
    mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });

    // Clear Chat / New Chat
    const resetChat = () => {
        conversationHistory = [];
        chatList.innerHTML = '';
        welcomeCard.style.display = 'flex';
        userInput.value = '';
        userInput.dispatchEvent(new Event('input'));
        showToast('Conversation reset', 'info');
    };

    clearChatBtn.addEventListener('click', resetChat);
    newChatBtn.addEventListener('click', resetChat);

    // Send Message Handler
    async function sendMessage() {
        const text = userInput.value.trim();
        if (!text || isGenerating) return;

        // Hide welcome banner on first message
        welcomeCard.style.display = 'none';

        // Render User Message
        appendMessage('user', text);
        
        // Add to state history
        conversationHistory.push({ role: 'user', content: text });

        // Clear Input
        userInput.value = '';
        userInput.style.height = 'auto';
        userInput.dispatchEvent(new Event('input'));

        // Show Typing Indicator
        isGenerating = true;
        sendBtn.disabled = true;
        const loadingRow = appendTypingIndicator();

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: text,
                    apiKey: apiKeyInput.value.trim(),
                    history: conversationHistory.slice(0, -1) // pass prior history
                })
            });

            const data = await response.json();

            // Remove typing indicator
            loadingRow.remove();

            if (!response.ok) {
                const errMsg = data.error || 'Server error occurred.';
                showToast(errMsg, 'error');
                appendMessage('bot', `⚠️ **Error**: ${errMsg}`);
            } else {
                const botReply = data.response;
                appendMessage('bot', botReply);
                conversationHistory.push({ role: 'model', content: botReply });
            }

        } catch (error) {
            loadingRow.remove();
            console.error('API Error:', error);
            showToast('Network error. Failed to reach server.', 'error');
            appendMessage('bot', '⚠️ **Network Error**: Unable to communicate with backend server. Check your connection.');
        } finally {
            isGenerating = false;
            sendBtn.disabled = userInput.value.trim().length === 0;
            scrollToBottom();
        }
    }

    // Append Message UI
    function appendMessage(role, content) {
        const messageRow = document.createElement('div');
        messageRow.className = `message-row ${role}`;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = role === 'user' ? '<i class="fa-solid fa-user"></i>' : '<i class="fa-solid fa-sparkles"></i>';

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';

        if (role === 'bot') {
            // Render HTML using marked parsing
            bubble.innerHTML = typeof marked !== 'undefined' ? marked.parse(content) : content;
            
            // Format code blocks with copy buttons
            bubble.querySelectorAll('pre code').forEach((block) => {
                const wrapper = document.createElement('div');
                wrapper.className = 'code-block-wrapper';
                
                const lang = block.className.replace('language-', '') || 'code';
                const header = document.createElement('div');
                header.className = 'code-header';
                header.innerHTML = `<span>${lang}</span><button class="copy-code-btn"><i class="fa-regular fa-copy"></i> Copy code</button>`;

                const pre = block.parentNode;
                pre.parentNode.insertBefore(wrapper, pre);
                wrapper.appendChild(header);
                wrapper.appendChild(pre);

                header.querySelector('.copy-code-btn').addEventListener('click', () => {
                    navigator.clipboard.writeText(block.textContent);
                    header.querySelector('.copy-code-btn').innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                    setTimeout(() => {
                        header.querySelector('.copy-code-btn').innerHTML = '<i class="fa-regular fa-copy"></i> Copy code';
                    }, 2000);
                });
            });
        } else {
            // Text plain for user
            bubble.textContent = content;
        }

        messageRow.appendChild(avatar);
        messageRow.appendChild(bubble);
        chatList.appendChild(messageRow);
        scrollToBottom();

        return messageRow;
    }

    // Typing Indicator UI
    function appendTypingIndicator() {
        const row = document.createElement('div');
        row.className = 'message-row bot';
        row.innerHTML = `
            <div class="message-avatar"><i class="fa-solid fa-sparkles"></i></div>
            <div class="message-bubble">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        chatList.appendChild(row);
        scrollToBottom();
        return row;
    }

    // Scroll to bottom
    function scrollToBottom() {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Toast Notifications
    function showToast(message, type = 'error') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-triangle-exclamation' : 'fa-circle-info'}"></i> ${message}`;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
});
