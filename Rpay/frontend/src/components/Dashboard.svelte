<script>
  // Dashboard component
  export let insights = {};
  export let changeTab = () => {};
  export let onRefresh = () => {};

  // Derived properties from insights
  $: summary = insights.summary || { income: 0, expenses: 0, savings: 0, savingsRate: 0, spendingScore: 0 };
  $: lastMonth = insights.lastMonthSummary || { income: 0, expenses: 0, savings: 0, savingsRate: 0 };
  $: forecast = insights.forecast || { currentSpend: 0, predictedTotal: 0, expectedRemaining: 0 };
  $: health = insights.health || { score: 70, strengths: [], needsAttention: [] };
  $: patterns = insights.patterns || { weekendPercentage: 0, peakTimeWindow: 'N/A' };
  
  $: salaryBudgetObj = (insights.budgets || []).find(b => b.category === 'Salary Goal');
  $: incomeGoal = salaryBudgetObj ? salaryBudgetObj.currentBudget : 45000;
  $: remainingBalance = incomeGoal - summary.expenses;
  $: isDeficit = remainingBalance < 0;

  async function promptUpdateIncome() {
    const newVal = prompt("Enter your expected Monthly Income Goal (₹):", incomeGoal);
    if (newVal === null) return;
    const parsed = parseFloat(newVal);
    if (isNaN(parsed) || parsed < 0) {
      alert("Please enter a valid positive number.");
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 'Salary Goal': parsed })
      });

      if (!response.ok) {
        throw new Error('Failed to update income goal.');
      }

      await response.json();
      onRefresh(); // Refresh parent data
    } catch (err) {
      alert(err.message);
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

  // Calculated SVG circular gauge properties
  $: strokeDashoffset = 282.6 - (282.6 * (health.score || 0)) / 100;
  
  // Category mapping helper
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

  // Safe percentage helper
  function getCategoryPercentage(amount) {
    if (!summary.expenses || summary.expenses === 0) return 0;
    return Math.round((amount / summary.expenses) * 100);
  }

  // Get active expense categories sorted by spend
  $: sortedCategories = Object.entries(summary.categoryExpenses || {})
    .filter(([_, amount]) => amount > 0)
    .sort((a, b) => b[1] - a[1]);
</script>

<div class="dashboard-container animate-fade-in">
  <!-- Stats Grid -->
  <div class="dashboard-grid">
    <div class="glass-panel stat-card">
      <div class="stat-header">
        <span class="stat-label">Monthly Income Goal</span>
        <button class="edit-income-btn" onclick={promptUpdateIncome}>✏ Edit</button>
      </div>
      <div class="stat-value text-success">{formatINR(incomeGoal)}</div>
      <p class="stat-subtext">Actual earned: {formatINR(summary.income)}</p>
    </div>

    <div class="glass-panel stat-card">
      <div class="stat-header">
        <span class="stat-label">Monthly Expenses</span>
        <span class="card-icon">📉</span>
      </div>
      <div class="stat-value text-danger">{formatINR(summary.expenses)}</div>
      <div class="stat-trend {patterns.weekendPercentage > 40 ? 'up' : 'down'}">
        🍕 {patterns.weekendPercentage}% spent on weekends
      </div>
    </div>

    <div class="glass-panel stat-card">
      <div class="stat-header">
        <span class="stat-label">Remaining Balance</span>
        <span class="card-icon">💵</span>
      </div>
      <div class="stat-value {isDeficit ? 'text-danger' : 'text-success'}">{formatINR(remainingBalance)}</div>
      <p class="stat-subtext">
        {#if isDeficit}
          ⚠️ Deficit! Use budget in limited
        {:else}
          Available to spend/save
        {/if}
      </p>
    </div>

    <div class="glass-panel stat-card">
      <div class="stat-header">
        <span class="stat-label">Net Savings</span>
        <span class="card-icon">💼</span>
      </div>
      <div class="stat-value text-secondary">{formatINR(summary.savings)}</div>
      <div class="savings-rate-badge">
        Rate: <span class="rate-num">{summary.savingsRate}%</span> of income
      </div>
    </div>

    <div class="glass-panel stat-card">
      <div class="stat-header">
        <span class="stat-label">AI Forecasted Expenses</span>
        <span class="card-icon">🔮</span>
      </div>
      <div class="stat-value text-accent">{formatINR(forecast.predictedTotal)}</div>
      <p class="stat-subtext">Expected remaining: {formatINR(forecast.expectedRemaining)}</p>
    </div>
  </div>

  <!-- Previous Month Comparison -->
  <div class="glass-panel comparison-card">
    <h2>Previous Month vs This Month</h2>
    <div class="comparison-grid">
      <div class="comparison-item">
        <span class="comp-label">Income</span>
        <div class="comp-bars">
          <div class="comp-bar-row">
            <span class="comp-period">Last Month</span>
            <div class="comp-bar-track">
              <div class="comp-bar-fill comp-income" style="width: {Math.min(100, (lastMonth.income / Math.max(1, summary.income)) * 100)}%"></div>
            </div>
            <span class="comp-value">{formatINR(lastMonth.income)}</span>
          </div>
          <div class="comp-bar-row">
            <span class="comp-period">This Month</span>
            <div class="comp-bar-track">
              <div class="comp-bar-fill comp-income current" style="width: 100%"></div>
            </div>
            <span class="comp-value">{formatINR(summary.income)}</span>
          </div>
        </div>
      </div>
      <div class="comparison-item">
        <span class="comp-label">Expenses</span>
        <div class="comp-bars">
          <div class="comp-bar-row">
            <span class="comp-period">Last Month</span>
            <div class="comp-bar-track">
              <div class="comp-bar-fill comp-expense" style="width: {Math.min(100, (lastMonth.expenses / Math.max(1, summary.expenses)) * 100)}%"></div>
            </div>
            <span class="comp-value">{formatINR(lastMonth.expenses)}</span>
          </div>
          <div class="comp-bar-row">
            <span class="comp-period">This Month</span>
            <div class="comp-bar-track">
              <div class="comp-bar-fill comp-expense current" style="width: 100%"></div>
            </div>
            <span class="comp-value">{formatINR(summary.expenses)}</span>
          </div>
        </div>
      </div>
      <div class="comparison-item">
        <span class="comp-label">Savings</span>
        <div class="comp-bars">
          <div class="comp-bar-row">
            <span class="comp-period">Last Month</span>
            <div class="comp-bar-track">
              <div class="comp-bar-fill comp-savings" style="width: {Math.min(100, (lastMonth.savings / Math.max(1, summary.savings)) * 100)}%"></div>
            </div>
            <span class="comp-value">{formatINR(lastMonth.savings)}</span>
          </div>
          <div class="comp-bar-row">
            <span class="comp-period">This Month</span>
            <div class="comp-bar-track">
              <div class="comp-bar-fill comp-savings current" style="width: 100%"></div>
            </div>
            <span class="comp-value">{formatINR(summary.savings)}</span>
          </div>
        </div>
      </div>
      <div class="comparison-item">
        <span class="comp-label">Savings Rate</span>
        <div class="comp-bars">
          <div class="comp-bar-row">
            <span class="comp-period">Last Month</span>
            <div class="comp-bar-track">
              <div class="comp-bar-fill comp-rate" style="width: {lastMonth.savingsRate}%"></div>
            </div>
            <span class="comp-value">{lastMonth.savingsRate}%</span>
          </div>
          <div class="comp-bar-row">
            <span class="comp-period">This Month</span>
            <div class="comp-bar-track">
              <div class="comp-bar-fill comp-rate current" style="width: {summary.savingsRate}%"></div>
            </div>
            <span class="comp-value">{summary.savingsRate}%</span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="two-column-layout">
    <!-- Left Column: Health Score Card & Category Breakdown -->
    <div class="left-section">
      <!-- Health Score Gauge -->
      <div class="glass-panel health-card glass-panel-glow">
        <h2>AI Financial Health Score</h2>
        <div class="health-gauge-wrapper">
          <div class="gauge-svg-container">
            <svg width="120" height="120" viewBox="0 0 100 100">
              <circle class="gauge-bg" cx="50" cy="50" r="45" />
              <circle class="gauge-fill" cx="50" cy="50" r="45" 
                      style="stroke-dasharray: 282.6; stroke-dashoffset: {strokeDashoffset}; stroke: {health.score >= 80 ? '#10b981' : health.score >= 50 ? '#fbbf24' : '#ef4444'}" />
            </svg>
            <div class="gauge-text">
              <span class="score-number">{health.score}</span>
              <span class="score-label">/100</span>
            </div>
          </div>
          <div class="health-assessment">
            <div class="score-description">
              {#if health.score >= 85}
                <span class="badge badge-success">Excellent</span>
                <p>Your financial status is outstanding. You maintain a high savings rate and adhere strictly to your budget.</p>
              {:else if health.score >= 70}
                <span class="badge badge-warning">Good</span>
                <p>You have healthy financial habits, but minor adjustments can optimize your monthly savings rate further.</p>
              {:else}
                <span class="badge badge-danger">Needs Attention</span>
                <p>High relative expenses. Consider adjusting your category budgets and limiting discretionary purchases.</p>
              {/if}
            </div>
          </div>
        </div>

        <div class="health-details">
          <div class="health-list strengths">
            <h4>✔ Strengths</h4>
            <ul>
              {#each health.strengths || [] as strength}
                <li>{strength}</li>
              {:else}
                <li>Income registered. Waiting for more patterns to determine strengths.</li>
              {/each}
            </ul>
          </div>
          <div class="health-list items-attention">
            <h4>⚠ Attention Required</h4>
            <ul>
              {#each health.needsAttention || [] as item}
                <li>{item}</li>
              {:else}
                <li>No urgent budget breaches detected. Keep it up!</li>
              {/each}
            </ul>
          </div>
        </div>
      </div>

      <!-- Quick Actions / Mini Insights -->
      <div class="glass-panel quick-insights-card">
        <h2>Smart Spending Pattern</h2>
        <div class="patterns-grid">
          <div class="pattern-item">
            <div class="pattern-icon">🕒</div>
            <div class="pattern-details">
              <h5>Peak Spending Time</h5>
              <p>{patterns.peakTimeWindow || 'Evening (5 PM - 10 PM)'}</p>
            </div>
          </div>
          <div class="pattern-item">
            <div class="pattern-icon">🍔</div>
            <div class="pattern-details">
              <h5>Top Expense Category</h5>
              <p>{patterns.topCategory || 'Rent'} ({formatINR(patterns.topCategorySpend)})</p>
            </div>
          </div>
        </div>
        <div class="action-footer">
          <button class="btn btn-secondary btn-sm" onclick={() => changeTab('insights')}>View Savings Plan →</button>
        </div>
      </div>
    </div>

    <!-- Right Column: Category Expenses list -->
    <div class="glass-panel category-card">
      <h2>Category Expenditures</h2>
      {#if sortedCategories.length === 0}
        <div class="empty-state">
          <p>No expenses logged for this month yet.</p>
          <button class="btn btn-primary" onclick={() => changeTab('transactions')}>Add Transaction</button>
        </div>
      {:else}
        <div class="category-list">
          {#each sortedCategories as [cat, amount]}
            <div class="category-item">
              <div class="category-header-row">
                <span class="category-label">
                  <span class="cat-icon">{categoryIcons[cat] || '🏷'}</span> {cat}
                </span>
                <span class="category-amount">
                  {formatINR(amount)} <span class="percentage">({getCategoryPercentage(amount)}%)</span>
                </span>
              </div>
              <div class="progress-container">
                <!-- Apply dynamically mapped class or custom color variables -->
                <div class="progress-fill normal" 
                     style="width: {getCategoryPercentage(amount)}%; background-color: var(--color-{cat.toLowerCase().replace(/ & /g, '').replace(' ', '')});">
                </div>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .dashboard-container {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .stat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 4px;
  }

  .edit-income-btn {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: var(--primary);
    font-size: 0.725rem;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 4px;
    cursor: pointer;
  }

  .edit-income-btn:hover {
    background: var(--primary);
    color: #ffffff;
    border-color: var(--primary);
  }

  .card-icon {
    font-size: 1.25rem;
  }

  .text-success { color: var(--success); }
  .text-danger { color: var(--danger); }
  .text-secondary { color: var(--secondary); }
  .text-accent { color: var(--accent); }

  .stat-subtext {
    font-size: 0.8rem;
    color: #64748b;
  }

  .savings-rate-badge {
    font-size: 0.8rem;
    color: #64748b;
  }

  .rate-num {
    color: var(--secondary);
    font-weight: 700;
  }

  /* Health score stylings */
  .health-card {
    margin-bottom: 24px;
  }

  .health-gauge-wrapper {
    display: flex;
    align-items: center;
    gap: 24px;
    margin-bottom: 24px;
    padding-bottom: 20px;
    border-bottom: 1px solid var(--border-color);
  }

  @media (max-width: 600px) {
    .health-gauge-wrapper {
      flex-direction: column;
      text-align: center;
    }
  }

  .gauge-svg-container {
    position: relative;
    width: 120px;
    height: 120px;
  }

  .gauge-bg {
    fill: none;
    stroke: rgba(255, 255, 255, 0.05);
    stroke-width: 8px;
  }

  .gauge-fill {
    fill: none;
    stroke-width: 8px;
    stroke-linecap: round;
    transform: rotate(-90deg);
    transform-origin: 50% 50%;
    transition: stroke-dashoffset 0.8s ease-in-out;
  }

  .gauge-text {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .score-number {
    font-size: 1.85rem;
    font-weight: 800;
    color: #fff;
    line-height: 1;
  }

  .score-label {
    font-size: 0.75rem;
    color: #64748b;
  }

  .health-assessment p {
    margin-top: 6px;
    font-size: 0.9rem;
    line-height: 1.4;
  }

  .badge {
    display: inline-block;
    padding: 3px 8px;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
  }

  .badge-success { background: rgba(16, 185, 129, 0.15); color: var(--success); }
  .badge-warning { background: rgba(245, 158, 11, 0.15); color: var(--warning); }
  .badge-danger { background: rgba(239, 68, 68, 0.15); color: var(--danger); }

  .health-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }

  @media (max-width: 600px) {
    .health-details {
      grid-template-columns: 1fr;
    }
  }

  .health-list h4 {
    font-size: 0.9rem;
    margin-bottom: 8px;
    color: #e2e8f0;
  }

  .health-list ul {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .health-list li {
    font-size: 0.825rem;
    color: #94a3b8;
    position: relative;
    padding-left: 14px;
    line-height: 1.35;
  }

  .health-list li::before {
    content: "•";
    position: absolute;
    left: 0;
    color: var(--primary);
  }

  .strengths li::before {
    color: var(--success);
  }

  .items-attention li::before {
    color: var(--warning);
  }

  /* Patterns styles */
  .patterns-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-top: 16px;
    margin-bottom: 16px;
  }

  .pattern-item {
    display: flex;
    gap: 12px;
    align-items: center;
    background: rgba(15, 23, 42, 0.4);
    padding: 12px;
    border-radius: 8px;
    border: 1px solid var(--border-color);
  }

  .pattern-icon {
    font-size: 1.5rem;
  }

  .pattern-details h5 {
    font-size: 0.8rem;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .pattern-details p {
    font-size: 0.95rem;
    font-weight: 600;
    color: #fff;
  }

  .action-footer {
    display: flex;
    justify-content: flex-end;
  }

  .btn-sm {
    padding: 6px 12px;
    font-size: 0.8rem;
    border-radius: 6px;
  }

  /* Category breakdown cards list */
  .category-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .category-item {
    display: flex;
    flex-direction: column;
  }

  .category-header-row {
    display: flex;
    justify-content: space-between;
    font-size: 0.9rem;
    font-weight: 500;
  }

  .category-label {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #cbd5e1;
  }

  .category-amount {
    color: #fff;
    font-weight: 600;
  }

  .percentage {
    color: #64748b;
    font-size: 0.8rem;
    font-weight: 400;
  }

  .empty-state {
    text-align: center;
    padding: 40px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  /* Comparison Card Styles */
  .comparison-card {
    margin-bottom: 8px;
  }
  .comparison-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-top: 16px;
  }
  @media (max-width: 800px) {
    .comparison-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  @media (max-width: 500px) {
    .comparison-grid {
      grid-template-columns: 1fr;
    }
  }
  .comparison-item {
    background: rgba(15, 23, 42, 0.4);
    padding: 14px;
    border-radius: 8px;
    border: 1px solid var(--border-color);
  }
  .comp-label {
    font-size: 0.8rem;
    font-weight: 700;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    display: block;
    margin-bottom: 12px;
  }
  .comp-bars {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .comp-bar-row {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.8rem;
  }
  .comp-period {
    color: #64748b;
    width: 70px;
    flex-shrink: 0;
  }
  .comp-bar-track {
    flex: 1;
    height: 6px;
    background: rgba(255, 255, 255, 0.06);
    border-radius: 3px;
    overflow: hidden;
  }
  .comp-bar-fill {
    height: 100%;
    border-radius: 3px;
    transition: width 0.6s ease;
  }
  .comp-bar-fill.current {
    opacity: 0.5;
  }
  .comp-income { background: var(--success); }
  .comp-expense { background: var(--danger); }
  .comp-savings { background: var(--secondary); }
  .comp-rate { background: var(--accent); }
  .comp-value {
    color: #e2e8f0;
    font-weight: 600;
    width: 80px;
    text-align: right;
    flex-shrink: 0;
  }
</style>
