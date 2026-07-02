<script>
  // AIChat component
  import { onMount, tick } from 'svelte';

  let messages = [
    {
      id: 'msg-init',
      sender: 'assistant',
      text: `Hello! I am your AI Financial Assistant. I analyze your spending habits, check for anomalous transactions, track your subscription bills, and help you save money.

How can I help you today? You can try asking about your subscriptions, comparing months, or querying specific category expenditures.`,
      time: new Date()
    }
  ];

  let query = '';
  let isLoading = false;
  let chatWindow;

  const sampleQueries = [
    'How much did I spend on food this month?',
    'What subscriptions am I paying for?',
    'Are there any unusual transactions?',
    'Compare my spending this month with last month',
    'How can I save more money?'
  ];

  // Auto-scroll helper
  async function scrollToBottom() {
    await tick();
    if (chatWindow) {
      chatWindow.scrollTop = chatWindow.scrollHeight;
    }
  }

  // Hook scroll to message updates
  $: if (messages.length) {
    scrollToBottom();
  }

  onMount(() => {
    scrollToBottom();
  });

  async function sendMessage(textToSend) {
    const text = textToSend || query;
    if (!text.trim()) return;

    // Add user message
    messages = [...messages, {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text,
      time: new Date()
    }];

    if (!textToSend) {
      query = ''; // Clear input if typed manually
    }

    isLoading = true;
    scrollToBottom();

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: text })
      });

      if (!response.ok) {
        throw new Error('Failed to reach AI assistant.');
      }

      const result = await response.json();
      
      // Add assistant response
      messages = [...messages, {
        id: `msg-assistant-${Date.now()}`,
        sender: 'assistant',
        text: result.response,
        time: new Date()
      }];
    } catch (err) {
      messages = [...messages, {
        id: `msg-assistant-error-${Date.now()}`,
        sender: 'assistant',
        text: `Sorry, I encountered an issue: ${err.message}. Make sure the backend server is running!`,
        time: new Date()
      }];
    } finally {
      isLoading = false;
      scrollToBottom();
    }
  }

  function formatTime(date) {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
</script>

<div class="chat-container animate-fade-in">
  <div class="chat-sidebar">
    <div class="glass-panel coach-card">
      <div class="coach-profile">
        <div class="coach-avatar">🤖</div>
        <div class="coach-title">
          <h3>AI Financial Coach</h3>
          <span class="pulse-indicator">Online</span>
        </div>
      </div>
      <p class="coach-desc">
        A heuristic-powered semantic parser mapping questions onto your real-time ledger.
      </p>
      
      <div class="quick-queries-section">
        <h4>Suggested Queries</h4>
        <div class="quick-queries-list">
          {#each sampleQueries as sq}
            <button class="btn btn-secondary quick-query-btn" onclick={() => sendMessage(sq)} disabled={isLoading}>
              {sq}
            </button>
          {/each}
        </div>
      </div>
    </div>
  </div>

  <div class="chat-main">
    <div class="glass-panel chat-window-panel">
      <!-- Chat Messages Scroll Container -->
      <div class="chat-messages-container" bind:this={chatWindow}>
        {#each messages as msg (msg.id)}
          <div class="message-row {msg.sender === 'user' ? 'row-user' : 'row-assistant'}">
            {#if msg.sender === 'assistant'}
              <div class="msg-avatar">🤖</div>
            {/if}
            <div class="message-bubble {msg.sender === 'user' ? 'bubble-user' : 'bubble-assistant'}">
              <p class="msg-text">{msg.text}</p>
              <span class="msg-time">{formatTime(msg.time)}</span>
            </div>
          </div>
        {/each}

        {#if isLoading}
          <div class="message-row row-assistant">
            <div class="msg-avatar">🤖</div>
            <div class="message-bubble bubble-assistant loading-bubble">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </div>
          </div>
        {/if}
      </div>

      <!-- Input Bar -->
      <form onsubmit={e => { e.preventDefault(); sendMessage(); }} class="chat-input-bar">
        <input type="text" class="form-input chat-input" placeholder="Ask your AI coach... (e.g. How much did I spend last month?)" bind:value={query} disabled={isLoading} />
        <button type="submit" class="btn btn-primary send-btn" disabled={isLoading || !query.trim()}>
          Send
        </button>
      </form>
    </div>
  </div>
</div>

<style>
  .chat-container {
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: 24px;
    height: 580px;
  }

  @media (max-width: 900px) {
    .chat-container {
      grid-template-columns: 1fr;
      height: auto;
    }
    .chat-sidebar {
      display: none; /* Hide sidebar list on narrow viewports for scroll efficiency */
    }
  }

  .coach-card {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .coach-profile {
    display: flex;
    align-items: center;
    gap: 16px;
    border-bottom: 1px solid var(--border-color);
    padding-bottom: 16px;
  }

  .coach-avatar {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: var(--primary-glow);
    border: 1px solid var(--border-color-glow);
    font-size: 1.85rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .coach-title h3 {
    font-size: 1.1rem;
    font-weight: 700;
  }

  .pulse-indicator {
    font-size: 0.725rem;
    color: var(--secondary);
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .pulse-indicator::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--secondary);
    display: inline-block;
    box-shadow: 0 0 8px var(--secondary);
  }

  .coach-desc {
    font-size: 0.85rem;
    color: #94a3b8;
    line-height: 1.4;
  }

  .quick-queries-section h4 {
    font-size: 0.85rem;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 12px;
  }

  .quick-queries-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .quick-query-btn {
    text-align: left;
    justify-content: flex-start;
    padding: 10px 14px;
    font-size: 0.825rem;
    white-space: normal;
    line-height: 1.35;
    border-radius: 8px;
  }

  /* Chat Window Styling */
  .chat-window-panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 16px !important;
  }

  .chat-messages-container {
    flex: 1;
    overflow-y: auto;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-bottom: 16px;
  }

  .message-row {
    display: flex;
    gap: 12px;
    max-width: 85%;
  }

  .row-user {
    align-self: flex-end;
    flex-direction: row-reverse;
  }

  .row-assistant {
    align-self: flex-start;
  }

  .msg-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--primary-glow);
    border: 1px solid var(--border-color-glow);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.1rem;
    flex-shrink: 0;
    margin-top: 4px;
  }

  .message-bubble {
    padding: 12px 16px;
    border-radius: 12px;
    position: relative;
    font-size: 0.925rem;
    line-height: 1.45;
  }

  .bubble-user {
    background: var(--primary);
    color: #fff;
    border-bottom-right-radius: 2px;
  }

  .bubble-assistant {
    background: rgba(15, 23, 42, 0.6);
    border: 1px solid var(--border-color);
    color: #cbd5e1;
    border-top-left-radius: 2px;
    white-space: pre-wrap; /* Support multi-line outputs */
  }

  .msg-time {
    font-size: 0.65rem;
    color: rgba(255, 255, 255, 0.4);
    display: block;
    margin-top: 4px;
    text-align: right;
  }

  .bubble-assistant .msg-time {
    color: #64748b;
  }

  /* Chat Input Bar */
  .chat-input-bar {
    display: flex;
    gap: 12px;
    padding-top: 10px;
    border-top: 1px solid var(--border-color);
  }

  .chat-input {
    flex: 1;
    border-radius: 8px;
    background: rgba(15, 23, 42, 0.8);
  }

  .send-btn {
    padding: 0 20px;
  }

  /* Loading animation dots */
  .loading-bubble {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 14px 20px;
  }

  .dot {
    width: 6px;
    height: 6px;
    background: var(--primary);
    border-radius: 50%;
    animation: bounce 1.4s infinite ease-in-out both;
  }

  .dot:nth-child(1) { animation-delay: -0.32s; }
  .dot:nth-child(2) { animation-delay: -0.16s; }

  @keyframes bounce {
    0%, 80%, 100% { transform: scale(0); }
    40% { transform: scale(1.0); }
  }
</style>
