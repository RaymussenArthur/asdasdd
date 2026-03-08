const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

let conversationHistory = [];

function appendMessage(role, text) {
    const msgElement = document.createElement('div');
    msgElement.classList.add('message', role);
    msgElement.textContent = text;
    chatBox.appendChild(msgElement);
    chatBox.scrollTop = chatBox.scrollHeight;
    return msgElement;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userMessage = input.value.trim();
    if (!userMessage) return;

    appendMessage('user', userMessage);
    conversationHistory.push({ role: 'user', text: userMessage });
    input.value = '';

    const botMessageElement = appendMessage('bot', 'DataMentor is thinking...');

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ conversation: conversationHistory })
        });

        if (!response.ok) throw new Error('Failed to connect to the server');

        const data = await response.json();

        if (data.result) {
            botMessageElement.textContent = data.result;
            conversationHistory.push({ role: 'bot', text: data.result });
        } else {
            // Update error state
            botMessageElement.textContent = 'Sorry, no response received.';
        }
    } catch (error) {
        console.error(error);
        // Update network error state
        botMessageElement.textContent = 'Connection to the server was lost.';
    }
});