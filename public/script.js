const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Maintain conversation history for the AI context
let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to history and UI
  conversationHistory.push({ role: 'user', text: userMessage });
  appendMessage('user', userMessage);
  input.value = '';

  // Disable input to prevent multiple submissions
  input.disabled = true;

  // Show temporary thinking message
  const thinkingMsgElement = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation: conversationHistory })
    });

    if (!response.ok) throw new Error('Failed to reach server');

    const data = await response.json();
    const aiResponse = data.result;

    if (aiResponse) {
      thinkingMsgElement.textContent = aiResponse;
      // Add AI response to history so the bot keeps context
      conversationHistory.push({ role: 'model', text: aiResponse });
    } else {
      thinkingMsgElement.textContent = "Sorry, no response received.";
    }
  } catch (err) {
    console.error('Chat error:', err);
    thinkingMsgElement.textContent = "Failed to get response from server.";
  } finally {
    // Re-enable input and refocus
    input.disabled = false;
    input.focus();
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);

  const content = document.createElement('div');
  content.classList.add('content');
  content.textContent = text;

  const time = document.createElement('div');
  time.classList.add('timestamp');
  time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  msg.appendChild(content);
  msg.appendChild(time);
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return content;
}
