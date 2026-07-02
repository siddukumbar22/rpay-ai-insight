<script>
  // Insights component
  export let insights = {};

  // Derived properties from insights
  $: recurring = insights.recurringPayments || [];
  $: anomalies = insights.anomalies || [];
  $: suggestions = insights.suggestions || [];

  // Formatting helpers
  function formatINR(val) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  }

  function formatDate(dStr) {
    if (!dStr) return '';
    const d = new Date(dStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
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

<div class="insights-container animate-fade-in">
  <div class="insights-top-row">
    <h2>AI Smart Insights</h2>
    <p class="section-desc">Automated analysis of your spending behaviors, subscription cycles, and financial efficiency</p>
  </div>

  <div class="insights-layout-grid">
    <!-- Left Section: Subscriptions & Anomalies -->
    <div class="left-pane">
      <!-- 1. Recurring Payments Detection -->
      <div class="glass-panel sub-card">
        <div class="card-header-row">
          <h3>Recurring Subscriptions</h3>
          <span class="badge badge-info">AI Detected</span>
        </div>
        <p class="card-subtitle">Regular, periodic subscriptions mapped automatically by billing cycles</p>

        {#if recurring.length === 0}
          <div class="empty-state">
            <p>No recurring payments detected yet. (Requires transactions to repeat roughly every 7 or 30 days).</p>
          </div>
        {:else}
          <div class="subscriptions-list">
            {#each recurring as sub}
              <div class="subscription-item">
                <div class="sub-left">
                  <div class="sub-merchant-icon">
                    {categoryIcons[sub.category] || '📦'}
                  </div>
                  <div class="sub-info">
                    <h4>{sub.merchant}</h4>
                    <span class="sub-badge">{sub.interval} • {sub.category}</span>
                  </div>
                </div>
                <div class="sub-right">
                  <div class="sub-amount">{formatINR(sub.amount)}</div>
                  <div class="sub-next-date">Next: {formatDate(sub.nextEstimatedDate)}</div>
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>

      <!-- 2. Unusual Spending Detection (Anomalies) -->
      <div class="glass-panel anomaly-card">
        <div class="card-header-row">
          <h3>Unusual Spending Alerts</h3>
          <span class="badge badge-danger">High Risk Audit</span>
        </div>
        <p class="card-subtitle">Flagged payments that deviate significantly from your regular patterns</p>

        {#if anomalies.length === 0}
          <div class="empty-state success-state">
            <span class="success-icon">✔</span>
            <p>No unusual transactions or suspicious patterns detected this month.</p>
          </div>
        {:else}
          <div class="anomalies-list">
            {#each anomalies as anomaly}
              <div class="anomaly-item">
                <div class="anomaly-indicator">!</div>
                <div class="anomaly-body">
                  <div class="anomaly-header">
                    <h4>{anomaly.merchant}</h4>
                    <span class="anomaly-amount">{formatINR(anomaly.amount)}</span>
                  </div>
                  <p class="anomaly-reason">{anomaly.reason}</p>
                  <span class="anomaly-date">{formatDate(anomaly.date)}</span>
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </div>

    <!-- Right Section: Savings Suggestions -->
    <div class="right-pane">
      <div class="glass-panel savings-card glass-panel-glow">
        <div class="card-header-row">
          <h3>Personal Saving Plan</h3>
          <span class="sparkle-icon">✨</span>
        </div>
        <p class="card-subtitle">AI-generated practical saving recommendations based on actual spending categories</p>

        {#if suggestions.length === 0}
          <div class="empty-state">
            <p>Gathering spending patterns. Savings recommendations will appear as patterns evolve.</p>
          </div>
        {:else}
          <div class="suggestions-list">
            {#each suggestions as suggestion}
              <div class="suggestion-item-box {suggestion.type}">
                <div class="suggestion-header-row">
                  <h4 class="suggestion-title">{suggestion.title}</h4>
                  <span class="potential-saving text-success">Save {formatINR(suggestion.potentialSaving)}/mo</span>
                </div>
                <p class="suggestion-desc-text">{suggestion.desc}</p>
                <div class="suggestion-tags">
                  <span class="s-badge">Rule-Based Insight</span>
                  <span class="s-badge action-ready">Ready to Optimize</span>
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>

<style>
  .insights-top-row {
    margin-bottom: 24px;
  }

  .section-desc {
    font-size: 0.95rem;
    color: #64748b;
    margin-top: 4px;
  }

  .insights-layout-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }

  @media (max-width: 900px) {
    .insights-layout-grid {
      grid-template-columns: 1fr;
    }
  }

  .left-pane {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .card-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 4px;
  }

  .card-subtitle {
    font-size: 0.8rem;
    color: #64748b;
    margin-bottom: 20px;
  }

  .badge {
    padding: 3px 8px;
    border-radius: 4px;
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
  }

  .badge-info { background: rgba(59, 130, 246, 0.15); color: var(--info); }
  .badge-danger { background: rgba(239, 68, 68, 0.15); color: var(--danger); }

  .sparkle-icon {
    font-size: 1.25rem;
  }

  /* Subscriptions List */
  .subscriptions-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .subscription-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: rgba(15, 23, 42, 0.4);
    border: 1px solid var(--border-color);
    padding: 12px 16px;
    border-radius: 10px;
  }

  .sub-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .sub-merchant-icon {
    width: 38px;
    height: 38px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
    border: 1px solid var(--border-color);
  }

  .sub-info h4 {
    font-size: 0.95rem;
    font-weight: 600;
    color: #fff;
  }

  .sub-badge {
    font-size: 0.725rem;
    color: #64748b;
  }

  .sub-right {
    text-align: right;
  }

  .sub-amount {
    font-size: 1.05rem;
    font-weight: 700;
    color: #fff;
  }

  .sub-next-date {
    font-size: 0.725rem;
    color: var(--secondary);
    font-weight: 500;
  }

  /* Anomalies List */
  .anomalies-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .anomaly-item {
    display: flex;
    gap: 16px;
    background: rgba(239, 68, 68, 0.02);
    border: 1px solid rgba(239, 68, 68, 0.15);
    padding: 14px;
    border-radius: 10px;
  }

  .anomaly-indicator {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: rgba(239, 68, 68, 0.15);
    color: var(--danger);
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.85rem;
    flex-shrink: 0;
  }

  .anomaly-body {
    flex: 1;
  }

  .anomaly-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2px;
  }

  .anomaly-header h4 {
    font-size: 0.95rem;
    font-weight: 600;
    color: #fff;
  }

  .anomaly-amount {
    font-weight: 700;
    color: var(--danger);
    font-size: 0.95rem;
  }

  .anomaly-reason {
    font-size: 0.825rem;
    color: #cbd5e1;
    line-height: 1.35;
  }

  .anomaly-date {
    font-size: 0.7rem;
    color: #64748b;
    margin-top: 4px;
    display: inline-block;
  }

  .success-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 24px 0;
  }

  .success-icon {
    font-size: 1.85rem;
    color: var(--success);
  }

  /* Savings Suggestions List */
  .suggestions-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .suggestion-item-box {
    background: rgba(15, 23, 42, 0.4);
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .suggestion-item-box.food {
    border-left: 4px solid var(--color-food);
  }

  .suggestion-item-box.transport {
    border-left: 4px solid var(--color-transport);
  }

  .suggestion-item-box.shopping {
    border-left: 4px solid var(--color-shopping);
  }

  .suggestion-item-box.subscription {
    border-left: 4px solid var(--color-entertainment);
  }

  .suggestion-header-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
  }

  .suggestion-title {
    font-size: 1rem;
    font-weight: 700;
    color: #fff;
  }

  .potential-saving {
    font-size: 0.9rem;
    font-weight: 700;
    white-space: nowrap;
  }

  .suggestion-desc-text {
    font-size: 0.85rem;
    color: #94a3b8;
    line-height: 1.4;
  }

  .suggestion-tags {
    display: flex;
    gap: 8px;
    margin-top: 4px;
  }

  .s-badge {
    font-size: 0.65rem;
    color: #64748b;
    background: rgba(255, 255, 255, 0.03);
    padding: 2px 6px;
    border-radius: 4px;
    border: 1px solid var(--border-color);
  }

  .s-badge.action-ready {
    color: var(--secondary);
    border-color: rgba(20, 184, 166, 0.2);
    background: rgba(20, 184, 166, 0.03);
  }

  .text-success { color: var(--success); }

  .empty-state {
    text-align: center;
    padding: 30px 0;
    color: #64748b;
  }
</style>
