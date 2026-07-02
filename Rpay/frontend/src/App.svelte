<script>
  import { onMount } from 'svelte';
  import rpayLogo from './assets/rpay.svg';
  import Dashboard from './components/Dashboard.svelte';
  import TransactionsList from './components/TransactionsList.svelte';
  import Budgets from './components/Budgets.svelte';
  import Insights from './components/Insights.svelte';
  import MerchantChart from './components/MerchantChart.svelte';
  import AIChat from './components/AIChat.svelte';

  // Runes for reactivity in Svelte 5
  let transactions = $state([]);
  let insights = $state({});
  let activeTab = $state('dashboard');
  let isLoading = $state(true);
  let apiError = $state('');
  let isResetting = $state(false);

  // Fetch all transactions and insights from API
  async function fetchAllData() {
    apiError = '';
    try {
      const [txRes, insightsRes] = await Promise.all([
        fetch('http://localhost:5000/api/transactions'),
        fetch('http://localhost:5000/api/insights')
      ]);

      if (!txRes.ok || !insightsRes.ok) {
        throw new Error('API server returned an error.');
      }

      transactions = await txRes.json();
      insights = await insightsRes.json();
    } catch (err) {
      apiError = 'Connection failed. Ensure the Node.js backend is running at http://localhost:5000.';
      console.error(err);
    } finally {
      isLoading = false;
    }
  }

  // Restore seed data
  async function handleReset() {
    if (!confirm('This will restore the 3-month transaction history and budget configurations. Proceed?')) {
      return;
    }
    isResetting = true;
    try {
      const res = await fetch('http://localhost:5000/api/reset', { method: 'POST' });
      if (res.ok) {
        await fetchAllData();
      } else {
        alert('Reset action failed.');
      }
    } catch (err) {
      alert('Error during reset: ' + err.message);
    } finally {
      isResetting = false;
    }
  }

  onMount(() => {
    fetchAllData();
  });
</script>

<div class="app-layout">
  <!-- Top Header Bar -->
  <header class="app-header glass-panel">
    <div class="header-left">
      <div class="logo-area">
        <img src={rpayLogo} class="logo-img" alt="Rpay Logo" />
        <div class="logo-title">
          <h1>Rpay</h1>
          <span class="logo-sub">AI Smart Insights</span>
        </div>
      </div>
      <div class="status-indicator">
        {#if apiError}
          <span class="status-dot disconnected"></span>
          <span class="status-text text-danger">Offline</span>
        {:else}
          <span class="status-dot connected"></span>
          <span class="status-text text-success">Live Engine</span>
        {/if}
      </div>
    </div>

    <div class="header-right">
      <button class="btn btn-secondary btn-sm" onclick={fetchAllData} disabled={isResetting}>
        🔄 Refresh
      </button>
      <button class="btn btn-danger btn-sm" onclick={handleReset} disabled={isResetting}>
        {#if isResetting}Resetting...{:else}Reset Ledger{/if}
      </button>
    </div>
  </header>

  <!-- Navigation Tab Bar -->
  <nav class="app-nav glass-panel">
    <button class="nav-tab {activeTab === 'dashboard' ? 'active' : ''}" onclick={() => activeTab = 'dashboard'}>
      <span class="tab-icon">📊</span> Overview
    </button>
    <button class="nav-tab {activeTab === 'transactions' ? 'active' : ''}" onclick={() => activeTab = 'transactions'}>
      <span class="tab-icon">📋</span> Transactions
    </button>
    <button class="nav-tab {activeTab === 'budgets' ? 'active' : ''}" onclick={() => activeTab = 'budgets'}>
      <span class="tab-icon">🎯</span> Budgets
    </button>
    <button class="nav-tab {activeTab === 'insights' ? 'active' : ''}" onclick={() => activeTab = 'insights'}>
      <span class="tab-icon">💡</span> AI Insights
    </button>
    <button class="nav-tab {activeTab === 'merchants' ? 'active' : ''}" onclick={() => activeTab = 'merchants'}>
      <span class="tab-icon">🏢</span> Merchants
    </button>
    <button class="nav-tab {activeTab === 'chat' ? 'active' : ''}" onclick={() => activeTab = 'chat'}>
      <span class="tab-icon">💬</span> Financial Coach
    </button>
  </nav>

  <!-- Error Alerts -->
  {#if apiError}
    <div class="alert-box danger animate-fade-in global-error">
      <div class="alert-icon">❌</div>
      <div class="alert-content">
        <strong>Backend Disconnected</strong>
        <p>{apiError}</p>
      </div>
    </div>
  {/if}

  <!-- Main Content viewport -->
  <main class="app-main-content">
    {#if isLoading}
      <div class="loading-screen glass-panel">
        <div class="spinner"></div>
        <p>Crunching financial indicators...</p>
      </div>
    {:else if !apiError}
      {#if activeTab === 'dashboard'}
        <Dashboard {insights} changeTab={(tab) => activeTab = tab} onRefresh={fetchAllData} />
      {:else if activeTab === 'transactions'}
        <TransactionsList {transactions} onTransactionAdded={fetchAllData} />
      {:else if activeTab === 'budgets'}
        <Budgets {insights} onBudgetUpdated={fetchAllData} />
      {:else if activeTab === 'insights'}
        <Insights {insights} />
      {:else if activeTab === 'merchants'}
        <MerchantChart {insights} />
      {:else if activeTab === 'chat'}
        <AIChat />
      {/if}
    {/if}
  </main>
</div>

<style>
  .app-layout {
    max-width: 1200px;
    margin: 0 auto;
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-height: 100vh;
  }

  /* Header styles */
  .app-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 24px;
    border-radius: 12px;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .logo-area {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .logo-img {
    width: 36px;
    height: 36px;
    border-radius: 8px;
  }

  .logo-title h1 {
    font-size: 1.5rem;
    line-height: 1;
    margin: 0;
  }

  .logo-sub {
    font-size: 0.725rem;
    color: #64748b;
    font-weight: 600;
    letter-spacing: 0.05em;
  }

  .status-indicator {
    display: flex;
    align-items: center;
    gap: 6px;
    background: rgba(255, 255, 255, 0.03);
    padding: 4px 10px;
    border-radius: 9999px;
    border: 1px solid var(--border-color);
  }

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }

  .status-dot.connected {
    background: var(--success);
    box-shadow: 0 0 6px var(--success);
  }

  .status-dot.disconnected {
    background: var(--danger);
    box-shadow: 0 0 6px var(--danger);
  }

  .status-text {
    font-size: 0.725rem;
    font-weight: 700;
    text-transform: uppercase;
  }

  .header-right {
    display: flex;
    gap: 12px;
  }

  /* Navigation tabbar */
  .app-nav {
    display: flex;
    gap: 8px;
    padding: 8px !important;
    border-radius: 12px;
    overflow-x: auto;
  }

  .nav-tab {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px 16px;
    background: transparent;
    border: none;
    outline: none;
    color: #94a3b8;
    font-weight: 600;
    font-size: 0.9rem;
    border-radius: 8px;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.2s ease;
  }

  .nav-tab:hover {
    background: rgba(255, 255, 255, 0.03);
    color: #fff;
  }

  .nav-tab.active {
    background: var(--primary-glow);
    color: var(--primary);
    border: 1px solid var(--border-color-glow);
  }

  .tab-icon {
    font-size: 1.1rem;
  }

  /* Global error */
  .global-error {
    margin-bottom: 0;
  }

  /* Main viewport */
  .app-main-content {
    flex: 1;
    min-height: 400px;
  }

  /* Loading screen spinner */
  .loading-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    height: 400px;
    text-align: center;
  }

  .spinner {
    width: 40px;
    height: 40px;
    border: 3px solid rgba(255, 255, 255, 0.05);
    border-top-color: var(--primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .loading-screen p {
    color: #94a3b8;
    font-size: 0.95rem;
    font-weight: 500;
  }
</style>
