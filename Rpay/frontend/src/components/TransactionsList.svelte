<script>
  // TransactionsList component
  export let transactions = [];
  export let onTransactionAdded = () => {};

  // Form State
  let description = '';
  let amount = '';
  let type = 'debit';
  let date = new Date().toISOString().split('T')[0];
  let isSubmitting = false;
  let formError = '';
  
  // Alert banner for anomalies
  let anomalyAlert = null;
  let budgetAlert = null;
  let showBudgetPopup = false;
  let budgetAlertMessage = '';
  let pendingTransactionId = null;
  
  // Filters State
  let searchQuery = '';
  let categoryFilter = 'All';
  let typeFilter = 'All';

  // Category Icon mappings
  const categoryIcons = {
    'Food & Dining': '🍔',
    'Groceries': '🛒',
    'Transportation': '🚕',
    'Rent': '🏠',
    'Utilities': '💡',
    'Entertainment': '🎬',
    'Healthcare': '💊',
    'Shopping': '🛍',
    'Travel': '✈',
    'Investments': '💰',
    'Others': '🏷',
    'Income': '💰'
  };

  // Form submit handler
  async function handleSubmit() {
    if (!description || !amount) {
      formError = 'Please fill out all fields.';
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      formError = 'Please enter a valid positive amount.';
      return;
    }

    formError = '';
    isSubmitting = true;
    anomalyAlert = null;

    try {
      const response = await fetch('http://localhost:5000/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          amount: parsedAmount,
          type,
          date
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add transaction.');
      }

      const result = await response.json();
      
      // Reset alerts
      anomalyAlert = null;
      budgetAlert = null;
      
      // If there's an anomaly detected in this transaction, trigger the alert
      if (result.anomalyAlert) {
        anomalyAlert = {
          merchant: result.transaction.description,
          amount: result.transaction.amount,
          message: result.anomalyAlert
        };
      }

      // If budget limit exceeded, show processed/cancel modal
      if (result.budgetAlert) {
        budgetAlert = {
          message: result.budgetAlert
        };
        budgetAlertMessage = result.budgetAlert;
        pendingTransactionId = result.transaction.id;
        showBudgetPopup = true;
        return; // Don't reset form or refresh yet - wait for user decision
      }

      // Reset form fields
      description = '';
      amount = '';
      type = 'debit';
      date = new Date().toISOString().split('T')[0];

      // Refresh list in parent
      onTransactionAdded();
    } catch (err) {
      formError = err.message;
    } finally {
      isSubmitting = false;
    }
  }

  // Cancel over-budget transaction (delete from DB)
  async function cancelTransaction() {
    if (!pendingTransactionId) return;
    try {
      await fetch(`http://localhost:5000/api/transactions/${pendingTransactionId}`, {
        method: 'DELETE'
      });
    } catch (err) {
      console.error('Failed to cancel transaction:', err);
    }
    pendingTransactionId = null;
    showBudgetPopup = false;
    budgetAlert = null;
    onTransactionAdded();
  }

  // Proceed with over-budget transaction
  function proceedTransaction() {
    pendingTransactionId = null;
    showBudgetPopup = false;
    budgetAlert = null;
    description = '';
    amount = '';
    type = 'debit';
    date = new Date().toISOString().split('T')[0];
    onTransactionAdded();
  }

  // Formatting helpers
  function formatINR(val) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  }

  function formatDate(dStr) {
    const d = new Date(dStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  // Get dynamic categories list based on existing transactions
  $: categories = ['All', ...new Set(transactions.map(t => t.category))].filter(c => c !== 'Income');

  // Filtered transactions computed reactively
  $: filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || t.category === categoryFilter;
    const matchesType = typeFilter === 'All' || 
                        (typeFilter === 'debit' && t.type === 'debit') ||
                        (typeFilter === 'credit' && t.type === 'credit');
    
    return matchesSearch && matchesCategory && matchesType;
  });
</script>

<div class="transactions-container animate-fade-in">
  <!-- Svelte Floating Modal Popup Alert for Budget Breach -->
  {#if showBudgetPopup}
    <div class="modal-backdrop animate-fade-in" onclick={cancelTransaction} role="button" tabindex="-1" onkeydown={e => { if (e.key === 'Escape') cancelTransaction(); }}>
      <div class="glass-panel modal-content" onclick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div class="modal-header">
          <span class="modal-alert-icon">🚨</span>
          <h3>Budget Limit Exceeded!</h3>
        </div>
        <div class="modal-body">
          <p class="modal-alert-text">The limit of your budget is over! Please use the budget in limited.</p>
          <div class="modal-details">
            <p>{budgetAlertMessage}</p>
          </div>
        </div>
        <div class="modal-footer modal-footer-split">
          <button class="btn btn-danger" onclick={cancelTransaction}>Cancel</button>
          <button class="btn btn-primary" onclick={proceedTransaction}>Proceed</button>
        </div>
      </div>
    </div>
  {/if}
  <!-- Anomaly Alert Banner -->
  {#if anomalyAlert}
    <div class="alert-box warning animate-fade-in">
      <div class="alert-icon">⚠</div>
      <div class="alert-content">
        <strong>Unusual Spending Detected!</strong>
        <p>{anomalyAlert.message}</p>
      </div>
      <button class="close-alert-btn" onclick={() => anomalyAlert = null}>×</button>
    </div>
  {/if}

  <!-- Budget Breach Alert Banner -->
  {#if budgetAlert}
    <div class="alert-box warning animate-fade-in" style="border-color: var(--danger); background: rgba(217, 4, 41, 0.05); color: var(--danger);">
      <div class="alert-icon">🚨</div>
      <div class="alert-content">
        <strong>Budget Limit Exceeded!</strong>
        <p>{budgetAlert.message}</p>
      </div>
      <button class="close-alert-btn" onclick={() => budgetAlert = null} style="color: var(--danger);">×</button>
    </div>
  {/if}

  <div class="two-column-layout">
    <!-- Form Side -->
    <div class="form-side">
      <div class="glass-panel">
        <h2>Log Transaction</h2>
        <p class="section-subtitle">AI will automatically analyze and classify your spending</p>
        
        <form onsubmit={e => { e.preventDefault(); handleSubmit(); }} class="tx-form">
          <div class="form-group">
            <label for="desc">Merchant / Description</label>
            <input type="text" id="desc" class="form-input" placeholder="e.g. McDonald's, Uber, Netflix" bind:value={description} required />
          </div>

          <div class="form-row">
            <div class="form-group half">
              <label for="amt">Amount (₹)</label>
              <input type="number" id="amt" class="form-input" placeholder="0.00" bind:value={amount} required />
            </div>

            <div class="form-group half">
              <label for="type">Transaction Type</label>
              <select id="type" class="form-select" bind:value={type}>
                <option value="debit">Expense (Debit)</option>
                <option value="credit">Income (Credit)</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label for="date">Transaction Date</label>
            <input type="date" id="date" class="form-input" bind:value={date} required />
          </div>

          {#if formError}
            <div class="form-error-msg">{formError}</div>
          {/if}

          <button type="submit" class="btn btn-primary w-full" disabled={isSubmitting}>
            {#if isSubmitting}
              Analyzing & Saving...
            {:else}
              Verify & Add Payment
            {/if}
          </button>
        </form>
      </div>
    </div>

    <!-- List & Filter Side -->
    <div class="list-side">
      <div class="glass-panel">
        <div class="panel-header-row">
          <h2>Transaction History</h2>
          <span class="count-badge">{filteredTransactions.length} items</span>
        </div>

        <!-- Filters Section -->
        <div class="filters-row">
          <div class="search-box">
            <input type="text" class="form-input search-input" placeholder="Search merchant..." bind:value={searchQuery} />
          </div>
          <div class="select-box">
            <select class="form-select" bind:value={categoryFilter}>
              <option value="All">All Categories</option>
              {#each categories as cat}
                <option value={cat}>{cat}</option>
              {/each}
            </select>
          </div>
          <div class="select-box">
            <select class="form-select" bind:value={typeFilter}>
              <option value="All">All Types</option>
              <option value="debit">Expenses Only</option>
              <option value="credit">Income Only</option>
            </select>
          </div>
        </div>

        <!-- Transactions List -->
        {#if filteredTransactions.length === 0}
          <div class="empty-state">
            <p>No matching transactions found.</p>
          </div>
        {:else}
          <div class="table-wrapper">
            <table class="tx-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category / AI Confidence</th>
                  <th class="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {#each filteredTransactions as tx (tx.id)}
                  <tr class="tx-row">
                    <td class="tx-date">{formatDate(tx.date)}</td>
                    <td class="tx-desc">
                      <div class="merchant-name">{tx.description}</div>
                    </td>
                    <td>
                      <div class="category-meta-wrapper">
                        <span class="category-badge {tx.category.toLowerCase().replace(/ & /g, '').replace(' ', '')}">
                          {categoryIcons[tx.category] || '🏷'} {tx.category}
                        </span>
                        {#if tx.confidence && tx.category !== 'Income' && tx.category !== 'Others'}
                          <span class="confidence-tooltip">
                            🤖 {tx.confidence}% confidence
                          </span>
                        {/if}
                      </div>
                    </td>
                    <td class="tx-amount text-right {tx.type === 'credit' ? 'credit-amt' : 'debit-amt'}">
                      {tx.type === 'credit' ? '+' : '-'} {formatINR(tx.amount)}
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>

<style>
  .section-subtitle {
    font-size: 0.825rem;
    color: #64748b;
    margin-bottom: 20px;
  }

  .tx-form {
    margin-top: 8px;
  }

  .form-row {
    display: flex;
    gap: 16px;
  }

  .form-group.half {
    flex: 1;
  }

  .w-full {
    width: 100%;
    margin-top: 8px;
  }

  .form-error-msg {
    color: var(--danger);
    font-size: 0.85rem;
    margin-bottom: 12px;
    font-weight: 500;
  }

  .panel-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .count-badge {
    font-size: 0.8rem;
    background: rgba(255, 255, 255, 0.05);
    color: #94a3b8;
    padding: 3px 8px;
    border-radius: 4px;
    border: 1px solid var(--border-color);
  }

  /* Filters styling */
  .filters-row {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr;
    gap: 12px;
    margin-bottom: 20px;
  }

  @media (max-width: 600px) {
    .filters-row {
      grid-template-columns: 1fr;
    }
  }

  /* Table styles */
  .table-wrapper {
    overflow-x: auto;
    max-height: 480px;
    overflow-y: auto;
  }

  .tx-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }

  .tx-table th, .tx-table td {
    padding: 12px 16px;
    font-size: 0.9rem;
    border-bottom: 1px solid var(--border-color);
  }

  .tx-table th {
    color: #64748b;
    font-weight: 600;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .tx-row:hover {
    background: rgba(255, 255, 255, 0.02);
  }

  .tx-date {
    color: #64748b;
    white-space: nowrap;
  }

  .merchant-name {
    font-weight: 600;
    color: #e2e8f0;
  }

  .category-meta-wrapper {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .confidence-tooltip {
    font-size: 0.65rem;
    color: #64748b;
    font-weight: 500;
  }

  .text-right {
    text-align: right;
  }

  .credit-amt {
    color: var(--success);
    font-weight: 700;
  }

  .debit-amt {
    color: #e2e8f0;
    font-weight: 600;
  }

  /* Alert style customization */
  .close-alert-btn {
    background: none;
    border: none;
    color: inherit;
    font-size: 1.5rem;
    line-height: 1;
    cursor: pointer;
    margin-left: auto;
    padding-bottom: 4px;
  }

  .empty-state {
    text-align: center;
    padding: 30px;
    color: #64748b;
  }

  /* Modal Backdrop Overlay */
  .modal-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(20, 24, 36, 0.85);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  /* Modal Content Card */
  .modal-content {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    box-shadow: var(--shadow-lg);
    border-radius: 14px;
    padding: 28px;
    width: 420px;
    max-width: 90%;
    display: flex;
    flex-direction: column;
    gap: 20px;
    animation: scaleIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  }

  @keyframes scaleIn {
    from {
      opacity: 0;
      transform: scale(0.9) translateY(10px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  .modal-header {
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    padding-bottom: 12px;
  }

  .modal-alert-icon {
    font-size: 1.85rem;
  }

  .modal-header h3 {
    font-size: 1.25rem;
    color: var(--primary);
    margin: 0;
  }

  .modal-body {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .modal-alert-text {
    font-weight: 700;
    color: #ffffff;
    font-size: 1.05rem;
    line-height: 1.4;
  }

  .modal-details {
    background: rgba(230, 57, 70, 0.04);
    border: 1px solid rgba(230, 57, 70, 0.15);
    padding: 12px 14px;
    border-radius: 8px;
    font-size: 0.85rem;
    color: #fca5a5;
    line-height: 1.4;
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
  }
  .modal-footer-split {
    justify-content: space-between;
  }
  .btn-danger {
    background: var(--danger);
    color: #fff;
    border: none;
    padding: 10px 20px;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    font-size: 0.9rem;
    transition: opacity 0.2s;
  }
  .btn-danger:hover {
    opacity: 0.85;
  }
</style>
