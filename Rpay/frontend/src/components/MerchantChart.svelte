<script>
  // MerchantChart component
  export let insights = {};

  // Derived properties from insights
  $: merchantInsights = insights.merchantInsights || [];
  $: summary = insights.summary || { expenses: 0 };

  // Formatting helper
  function formatINR(val) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  }

  // Get merchant badge style
  function getMerchantColorIndex(idx) {
    const colors = [
      'var(--primary)',
      'var(--secondary)',
      'var(--accent)',
      'var(--color-food)',
      'var(--color-shopping)'
    ];
    return colors[idx % colors.length];
  }
</script>

<div class="merchant-insights-container animate-fade-in">
  <div class="insights-header">
    <h2>Merchant Analytics</h2>
    <p class="section-desc">Analysis of your top spending destinations and platform concentrations</p>
  </div>

  <div class="two-column-layout">
    <!-- Left Column: Detailed Merchant list with progress meters -->
    <div class="merchant-ranking-pane">
      <div class="glass-panel">
        <h3>Top Merchant Concentrations</h3>
        <p class="card-subtitle">Detailed breakdown of transaction values across vendors this month</p>

        {#if merchantInsights.length === 0}
          <div class="empty-state">
            <p>Log transactions to compile merchant analytics.</p>
          </div>
        {:else}
          <div class="merchant-ranks-list">
            {#each merchantInsights as item, idx}
              <div class="merchant-rank-item">
                <div class="merchant-rank-badge" style="background-color: {getMerchantColorIndex(idx)}15; color: {getMerchantColorIndex(idx)};">
                  #{idx + 1}
                </div>
                
                <div class="merchant-details">
                  <div class="merchant-row">
                    <span class="merchant-name">{item.merchant}</span>
                    <span class="merchant-amount">{formatINR(item.total)}</span>
                  </div>
                  
                  <!-- Custom horizontal bar visualizer -->
                  <div class="progress-section">
                    <div class="progress-bar-label">
                      <span>Percentage of total expense:</span>
                      <strong>{item.percentage}%</strong>
                    </div>
                    <div class="progress-container">
                      <div class="progress-fill" 
                           style="width: {item.percentage}%; background-color: {getMerchantColorIndex(idx)};">
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </div>

    <!-- Right Column: Visual Summary Card -->
    <div class="merchant-summary-pane">
      <div class="glass-panel glass-panel-glow summary-visual-card">
        <h3>Merchant Distribution</h3>
        <p class="card-subtitle">Visual representation of merchant spending</p>

        {#if merchantInsights.length === 0}
          <div class="empty-state">
            <p>Awaiting data...</p>
          </div>
        {:else}
          <div class="svg-visualizer-container">
            <!-- Custom responsive SVG Bar Chart representing relative weights -->
            <svg viewBox="0 0 100 80" class="visual-svg">
              {#each merchantInsights as item, idx}
                {@const yPos = 5 + idx * 15}
                {@const barWidth = Math.max(5, (item.total / merchantInsights[0].total) * 70)}
                <!-- Merchant Label -->
                <text x="5" y={yPos + 4} class="chart-text" fill="#94a3b8" font-size="4">{item.merchant}</text>
                <!-- Bar Background -->
                <rect x="25" y={yPos} width="70" height="5" rx="1.5" fill="rgba(255,255,255,0.03)" />
                <!-- Filled Bar -->
                <rect x="25" y={yPos} width={barWidth} height="5" rx="1.5" fill={getMerchantColorIndex(idx)} />
                <!-- Percent value -->
                <text x={28 + barWidth} y={yPos + 4} class="chart-text" fill="#fff" font-size="3.5" font-weight="700">{item.percentage}%</text>
              {/each}
            </svg>
          </div>

          <div class="distribution-footer">
            <div class="stat-insight">
              <span class="stat-insight-icon">💡</span>
              <p>
                Your top merchant is <strong>{merchantInsights[0]?.merchant}</strong>, accounting for 
                <strong>{merchantInsights[0]?.percentage}%</strong> of all recorded expenses.
              </p>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>

<style>
  .insights-header {
    margin-bottom: 24px;
  }

  .section-desc {
    font-size: 0.95rem;
    color: #64748b;
    margin-top: 4px;
  }

  .card-subtitle {
    font-size: 0.8rem;
    color: #64748b;
    margin-bottom: 20px;
  }

  /* Ranks list styling */
  .merchant-ranks-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .merchant-rank-item {
    display: flex;
    gap: 16px;
    align-items: flex-start;
  }

  .merchant-rank-badge {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 0.85rem;
    flex-shrink: 0;
  }

  .merchant-details {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .merchant-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .merchant-name {
    font-weight: 700;
    color: #fff;
    font-size: 0.95rem;
  }

  .merchant-amount {
    font-weight: 700;
    color: #fff;
    font-size: 0.95rem;
  }

  .progress-section {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .progress-bar-label {
    display: flex;
    justify-content: space-between;
    font-size: 0.725rem;
    color: #64748b;
  }

  .progress-bar-label strong {
    color: #e2e8f0;
  }

  /* SVG Visualizer */
  .summary-visual-card {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .svg-visualizer-container {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 0;
  }

  .visual-svg {
    width: 100%;
    max-height: 250px;
  }

  .chart-text {
    font-family: inherit;
    alignment-baseline: middle;
  }

  .distribution-footer {
    border-top: 1px solid var(--border-color);
    padding-top: 16px;
    margin-top: 16px;
  }

  .stat-insight {
    display: flex;
    gap: 10px;
    font-size: 0.85rem;
    line-height: 1.4;
    color: #94a3b8;
  }

  .stat-insight-icon {
    font-size: 1.1rem;
  }

  .empty-state {
    text-align: center;
    padding: 30px;
    color: #64748b;
  }
</style>
