<script>
  // Budgets component
  export let insights = {};
  export let onBudgetUpdated = () => {};

  let editMode = false;
  let formBudgets = {};
  let isSaving = false;
  let budgetMessage = '';

  // Derived properties from insights
  $: budgetsList = insights.budgets || [];
  $: summary = insights.summary || { expenses: 0 };

  // Calculate total savings opportunity
  $: totalSavingsOpportunity = budgetsList.reduce((sum, b) => sum + (b.potentialSavings || 0), 0);

  // Initialize editing state when edit mode is turned on
  function startEditing() {
    formBudgets = {};
    budgetsList.forEach(b => {
      formBudgets[b.category] = b.currentBudget;
    });
    editMode = true;
    budgetMessage = '';
  }

  // Save manual adjustments
  async function handleSaveManual() {
    isSaving = true;
    try {
      const response = await fetch('http://localhost:5000/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formBudgets)
      });

      if (!response.ok) {
        throw new Error('Failed to update budgets.');
      }

      await response.json();
      budgetMessage = 'Budgets updated successfully!';
      editMode = false;
      onBudgetUpdated(); // Refresh insights in parent
    } catch (err) {
      budgetMessage = 'Error: ' + err.message;
    } finally {
      isSaving = false;
    }
  }

  // Apply AI Recommended Budgets
  async function applyAiSuggestions() {
    isSaving = true;
    budgetMessage = '';
    const suggestedPayload = {};
    budgetsList.forEach(b => {
      suggestedPayload[b.category] = b.suggestedBudget;
    });

    try {
      const response = await fetch('http://localhost:5000/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(suggestedPayload)
      });

      if (!response.ok) {
        throw new Error('Failed to apply suggested budgets.');
      }

      await response.json();
      budgetMessage = 'AI budget recommendations applied successfully!';
      onBudgetUpdated();
    } catch (err) {
      budgetMessage = 'Error: ' + err.message;
    } finally {
      isSaving = false;
    }
  }

  // Formatting helper
  function formatINR(val) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  }

  // Helper to determine progress bar color
  function getProgressStatus(spent, limit) {
    if (limit <= 0) return 'normal';
    const ratio = spent / limit;
    if (ratio >= 1.0) return 'danger';
    if (ratio >= 0.8) return 'warning';
    return 'normal';
  }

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
    'Others': '🏷'
  };
</script>

<div class="budgets-container animate-fade-in">
  <!-- Potential Savings Banner -->
  {#if totalSavingsOpportunity > 0 && !editMode}
    <div class="alert-box success animate-fade-in">
      <div class="alert-icon">💡</div>
      <div class="alert-content">
        <strong>Unlock ₹{totalSavingsOpportunity.toLocaleString('en-IN')}/month in Savings!</strong>
        <p>AI has generated optimized budget caps based on your recent spending habits. Apply the suggestions below to save more.</p>
      </div>
      <button class="btn btn-primary btn-sm btn-align-right" onclick={applyAiSuggestions} disabled={isSaving}>
        Apply AI Recommendations
      </button>
    </div>
  {/if}

  {#if budgetMessage}
    <div class="alert-box info animate-fade-in">
      <div class="alert-content">
        <p>{budgetMessage}</p>
      </div>
      <button class="close-alert-btn" onclick={() => budgetMessage = ''}>×</button>
    </div>
  {/if}

  <div class="panel-header-actions">
    <h2>Budget Management</h2>
    <div class="action-buttons">
      {#if editMode}
        <button class="btn btn-secondary" onclick={() => editMode = false} disabled={isSaving}>Cancel</button>
        <button class="btn btn-primary" onclick={handleSaveManual} disabled={isSaving}>Save Changes</button>
      {:else}
        <button class="btn btn-secondary" onclick={startEditing}>Configure Limits Manually</button>
      {/if}
    </div>
  </div>

  {#if budgetsList.length === 0}
    <div class="glass-panel empty-state">
      <p>Log transactions to set and view category budget allocations.</p>
    </div>
  {:else}
    <div class="budgets-grid">
      {#each budgetsList as b (b.category)}
        {#if b.category !== 'Rent' || b.currentBudget > 0} <!-- Hide rent if not set -->
          <div class="glass-panel budget-item-card {b.spent > b.currentBudget && b.category !== 'Salary Goal' ? 'over-budget-card' : ''}">
            <div class="budget-card-header">
              <span class="budget-cat-label">
                <span class="cat-icon">{b.category === 'Salary Goal' ? '💸' : (categoryIcons[b.category] || '🏷')}</span> {b.category}
              </span>
              {#if b.category === 'Salary Goal'}
                {#if b.spent >= b.currentBudget}
                  <span class="breach-tag" style="background: var(--success);">Goal Met</span>
                {/if}
              {:else if b.spent > b.currentBudget}
                <span class="breach-tag">Breached</span>
              {/if}
            </div>

            <!-- Budget display/edit area -->
            <div class="budget-figures">
              <div class="figure-row">
                <span class="figure-label">{b.category === 'Salary Goal' ? 'Earned' : 'Spent'}</span>
                <span class="figure-value text-white">{formatINR(b.spent)}</span>
              </div>

              <div class="figure-row">
                <span class="figure-label">{b.category === 'Salary Goal' ? 'Target' : 'Limit'}</span>
                {#if editMode}
                  <div class="edit-input-wrapper">
                    <span class="currency-symbol">₹</span>
                    <input type="number" class="budget-edit-input" bind:value={formBudgets[b.category]} min="0" step="500" />
                  </div>
                {:else}
                  <span class="figure-value text-muted">{formatINR(b.currentBudget)}</span>
                {/if}
              </div>
            </div>

            <!-- Progress Bar -->
            {#if b.currentBudget > 0}
              <div class="progress-section">
                <div class="progress-bar-label">
                  {#if b.category === 'Salary Goal'}
                    <span>{Math.round((b.spent / b.currentBudget) * 100)}% achieved</span>
                    <span>
                      {#if b.currentBudget > b.spent}
                        {formatINR(b.currentBudget - b.spent)} short
                      {:else}
                        Goal exceeded!
                      {/if}
                    </span>
                  {:else}
                    <span>{Math.round((b.spent / b.currentBudget) * 100)}% consumed</span>
                    <span>{formatINR(Math.max(0, b.currentBudget - b.spent))} left</span>
                  {/if}
                </div>
                <div class="progress-container">
                  <div class="progress-fill {b.category === 'Salary Goal' ? '' : getProgressStatus(b.spent, b.currentBudget)}" 
                       style="width: {Math.min(100, Math.round((b.spent / b.currentBudget) * 100))}%; {b.category === 'Salary Goal' ? 'background: var(--success);' : ''}">
                  </div>
                </div>
              </div>
            {/if}

            <!-- AI Suggested Info -->
            {#if !editMode && b.currentBudget > 0}
              <div class="ai-suggestion-box">
                <div class="ai-header">
                  <span class="ai-tag">🤖 AI Recommendation</span>
                </div>
                <div class="ai-body">
                  <div class="ai-sub-row">
                    <span>Suggested Budget:</span>
                    <strong class="text-white">{formatINR(b.suggestedBudget)}</strong>
                  </div>
                  {#if b.potentialSavings > 0}
                    <div class="ai-sub-row text-success">
                      <span>Potential Savings:</span>
                      <strong>+{formatINR(b.potentialSavings)}/mo</strong>
                    </div>
                  {:else}
                    <div class="ai-sub-row text-secondary">
                      <span>Status:</span>
                      <span>Budget is optimized</span>
                    </div>
                  {/if}
                </div>
              </div>
            {/if}
          </div>
        {/if}
      {/each}
    </div>
  {/if}
</div>

<style>
  .panel-header-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
  }

  @media (max-width: 600px) {
    .panel-header-actions {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }
    .action-buttons {
      width: 100%;
      display: flex;
      gap: 8px;
    }
  }

  .btn-align-right {
    margin-left: auto;
    align-self: center;
  }

  @media (max-width: 768px) {
    .btn-align-right {
      margin-left: 0;
      margin-top: 8px;
      width: 100%;
    }
  }

  .budgets-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 20px;
  }

  .budget-item-card {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .over-budget-card {
    border-color: rgba(239, 68, 68, 0.25);
    box-shadow: 0 0 15px rgba(239, 68, 68, 0.05);
  }

  .budget-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--border-color);
    padding-bottom: 10px;
  }

  .budget-cat-label {
    font-weight: 700;
    font-size: 1.05rem;
    color: #fff;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .breach-tag {
    font-size: 0.7rem;
    font-weight: 700;
    color: #fff;
    background: var(--danger);
    padding: 2px 6px;
    border-radius: 4px;
    text-transform: uppercase;
  }

  .budget-figures {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .figure-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .figure-label {
    font-size: 0.85rem;
    color: #64748b;
  }

  .figure-value {
    font-size: 1.1rem;
    font-weight: 700;
  }

  .text-white { color: #fff; }
  .text-muted { color: #cbd5e1; }

  /* Edit Input Styles */
  .edit-input-wrapper {
    display: flex;
    align-items: center;
    background: rgba(15, 23, 42, 0.6);
    border: 1px solid var(--border-color);
    border-radius: 6px;
    padding: 4px 8px;
    width: 120px;
  }

  .currency-symbol {
    color: #64748b;
    font-size: 0.9rem;
    margin-right: 4px;
  }

  .budget-edit-input {
    width: 100%;
    background: none;
    border: none;
    outline: none;
    color: #fff;
    font-size: 0.95rem;
    font-weight: 700;
    text-align: right;
  }

  /* Progress area styling */
  .progress-section {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .progress-bar-label {
    display: flex;
    justify-content: space-between;
    font-size: 0.75rem;
    color: #64748b;
  }

  /* AI Recommendation box styling */
  .ai-suggestion-box {
    margin-top: auto;
    background: rgba(99, 102, 241, 0.04);
    border: 1px dashed rgba(99, 102, 241, 0.2);
    border-radius: 8px;
    padding: 10px 12px;
    font-size: 0.8rem;
  }

  .ai-header {
    margin-bottom: 6px;
  }

  .ai-tag {
    font-size: 0.7rem;
    font-weight: 700;
    color: var(--primary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .ai-body {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .ai-sub-row {
    display: flex;
    justify-content: space-between;
    color: #94a3b8;
  }

  .ai-sub-row strong {
    font-weight: 600;
  }

  .close-alert-btn {
    background: none;
    border: none;
    color: inherit;
    font-size: 1.25rem;
    cursor: pointer;
    margin-left: auto;
  }

  .empty-state {
    text-align: center;
    padding: 40px 0;
    color: #64748b;
  }
</style>
