// AI Smart Transaction Insights Engine

const CATEGORIES = {
  FOOD: 'Food & Dining',
  GROCERIES: 'Groceries',
  TRANSPORT: 'Transportation',
  RENT: 'Rent',
  UTILITIES: 'Utilities',
  ENTERTAINMENT: 'Entertainment',
  HEALTHCARE: 'Healthcare',
  SHOPPING: 'Shopping',
  TRAVEL: 'Travel',
  INVESTMENTS: 'Investments',
  INCOME: 'Income',
  OTHERS: 'Others'
};

const CATEGORY_MAP = [
  { keywords: ['mcdonald', 'burger king', 'swiggy', 'zomato', 'starbucks', 'subway', 'domino', 'pizza', 'restaurant', 'cafe', 'taco bell', 'kfc', 'diner', 'food'], category: CATEGORIES.FOOD, confidence: 0.98 },
  { keywords: ['zepto', 'blinkit', 'instamart', 'bigbasket', 'reliance fresh', 'dmart', 'walmart', 'grocery', 'supermarket', 'mart', 'provision'], category: CATEGORIES.GROCERIES, confidence: 0.95 },
  { keywords: ['uber', 'ola', 'rapido', 'metro', 'fuel', 'shell', 'petrol', 'hp pump', 'railway', 'train', 'bus', 'cab', 'taxi', 'parking', 'auto'], category: CATEGORIES.TRANSPORT, confidence: 0.96 },
  { keywords: ['rent', 'landlord', 'flat rent', 'pg rent', 'housing society'], category: CATEGORIES.RENT, confidence: 0.99 },
  { keywords: ['electricity', 'water bill', 'bescom', 'gas', 'broadband', 'wifi', 'jio', 'airtel', 'vi bill', 'recharge', 'dth', 'utilities'], category: CATEGORIES.UTILITIES, confidence: 0.97 },
  { keywords: ['netflix', 'spotify', 'prime video', 'hotstar', 'bookmyshow', 'pvr', 'cinema', 'gym', 'youtube premium', 'playstation', 'steam', 'clubhouse'], category: CATEGORIES.ENTERTAINMENT, confidence: 0.98 },
  { keywords: ['apollo', 'pharmacy', 'medplus', 'doctor', 'clinic', 'hospital', 'lab test', 'medication', 'dentist', 'chemist'], category: CATEGORIES.HEALTHCARE, confidence: 0.95 },
  { keywords: ['amazon', 'flipkart', 'myntra', 'zara', 'h&m', 'shopping', 'apparel', 'electronics', 'nike', 'decathlon', 'clothing', 'fashion'], category: CATEGORIES.SHOPPING, confidence: 0.92 },
  { keywords: ['makemytrip', 'easemytrip', 'indigo', 'air india', 'hotel', 'airbnb', 'flight', 'booking.com', 'travel', 'resort'], category: CATEGORIES.TRAVEL, confidence: 0.94 },
  { keywords: ['zerodha', 'groww', 'mutual fund', 'sip', 'stock', 'invest', 'etf', 'gold', 'wint wealth'], category: CATEGORIES.INVESTMENTS, confidence: 0.97 },
  { keywords: ['salary', 'refund', 'cashback', 'interest', 'freelance', 'dividend', 'income', 'bonus'], category: CATEGORIES.INCOME, confidence: 0.99 }
];

export function categorizeTransaction(description, amount) {
  const descLower = description.toLowerCase();
  
  for (const mapping of CATEGORY_MAP) {
    for (const keyword of mapping.keywords) {
      if (descLower.includes(keyword)) {
        return {
          category: mapping.category,
          confidence: Math.round(mapping.confidence * 100)
        };
      }
    }
  }

  // Fallback defaults based on description or amount
  if (amount > 15000 && descLower.includes('owner')) {
    return { category: CATEGORIES.RENT, confidence: 80 };
  }
  
  return { category: CATEGORIES.OTHERS, confidence: 50 };
}

// Dynamic AI Insights Generator
export function analyzeHistory(transactions, budgets) {
  if (!transactions || transactions.length === 0) {
    return getEmptyState();
  }

  // Parse transaction dates and ensure sorting
  const parsedTx = transactions.map(t => ({
    ...t,
    amount: parseFloat(t.amount),
    dateObj: new Date(t.date)
  })).sort((a, b) => b.dateObj - a.dateObj);

  // Reference date is either the latest transaction date or today
  const latestDate = parsedTx.length > 0 ? parsedTx[0].dateObj : new Date();
  const currentYear = latestDate.getFullYear();
  const currentMonth = latestDate.getMonth(); // 0-indexed

  // Filters
  const currentMonthTx = parsedTx.filter(t => t.dateObj.getFullYear() === currentYear && t.dateObj.getMonth() === currentMonth);
  const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const lastMonthTx = parsedTx.filter(t => t.dateObj.getFullYear() === lastMonthYear && t.dateObj.getMonth() === lastMonth);

  // 1. Monthly Financial Summary
  let currentMonthIncome = 0;
  let currentMonthExpense = 0;
  const categoryExpenses = {};
  
  // Initialize categories
  Object.values(CATEGORIES).forEach(cat => {
    if (cat !== CATEGORIES.INCOME) categoryExpenses[cat] = 0;
  });

  currentMonthTx.forEach(t => {
    if (t.category === CATEGORIES.INCOME || t.type === 'credit') {
      currentMonthIncome += t.amount;
    } else {
      currentMonthExpense += t.amount;
      categoryExpenses[t.category] = (categoryExpenses[t.category] || 0) + t.amount;
    }
  });

  const savings = Math.max(0, currentMonthIncome - currentMonthExpense);
  const savingsRate = currentMonthIncome > 0 ? (savings / currentMonthIncome) * 100 : 0;

  // Let's calculate Last Month's expenses for comparison
  let lastMonthIncome = 0;
  let lastMonthExpense = 0;
  const lastMonthCategoryExpenses = {};
  Object.values(CATEGORIES).forEach(cat => {
    if (cat !== CATEGORIES.INCOME) lastMonthCategoryExpenses[cat] = 0;
  });

  lastMonthTx.forEach(t => {
    if (t.category === CATEGORIES.INCOME || t.type === 'credit') {
      lastMonthIncome += t.amount;
    } else {
      lastMonthExpense += t.amount;
      lastMonthCategoryExpenses[t.category] = (lastMonthCategoryExpenses[t.category] || 0) + t.amount;
    }
  });

  // 2. Spending Pattern Analysis
  let weekdaySpend = 0;
  let weekendSpend = 0;
  const hourDistribution = Array(24).fill(0);

  currentMonthTx.forEach(t => {
    if (t.category !== CATEGORIES.INCOME && t.type !== 'credit') {
      const day = t.dateObj.getDay();
      if (day === 0 || day === 6) {
        weekendSpend += t.amount;
      } else {
        weekdaySpend += t.amount;
      }
      
      // Parse hour if available, else simulate realistic distributions based on transaction ID/amount
      let hour = 12;
      if (t.timestamp) {
        hour = new Date(t.timestamp).getHours();
      } else {
        // Mock realistic hour based on transaction properties
        const hash = (t.description.length + Math.round(t.amount)) % 24;
        hour = hash;
      }
      hourDistribution[hour] += t.amount;
    }
  });

  // Calculate peak hours
  const timeWindows = {
    'Morning (6 AM - 12 PM)': 0,
    'Afternoon (12 PM - 5 PM)': 0,
    'Evening (5 PM - 10 PM)': 0,
    'Night (10 PM - 6 AM)': 0
  };

  hourDistribution.forEach((spend, hour) => {
    if (hour >= 6 && hour < 12) timeWindows['Morning (6 AM - 12 PM)'] += spend;
    else if (hour >= 12 && hour < 17) timeWindows['Afternoon (12 PM - 5 PM)'] += spend;
    else if (hour >= 17 && hour < 22) timeWindows['Evening (5 PM - 10 PM)'] += spend;
    else timeWindows['Night (10 PM - 6 AM)'] += spend;
  });

  let peakTimeWindow = Object.keys(timeWindows)[0];
  let peakTimeSpend = timeWindows[peakTimeWindow];
  for (const [window, spend] of Object.entries(timeWindows)) {
    if (spend > peakTimeSpend) {
      peakTimeWindow = window;
      peakTimeSpend = spend;
    }
  }

  const weekendPercentage = (weekdaySpend + weekendSpend) > 0 ? Math.round((weekendSpend / (weekdaySpend + weekendSpend)) * 100) : 0;
  
  // Highest category
  let topCategory = null;
  let topCategorySpend = 0;
  for (const [cat, spend] of Object.entries(categoryExpenses)) {
    if (spend > topCategorySpend) {
      topCategory = cat;
      topCategorySpend = spend;
    }
  }

  // 3. Smart Budgets Suggestions & Adherence
  const budgetList = Object.entries(budgets).map(([cat, limit]) => {
    let spent = categoryExpenses[cat] || 0;
    if (cat === 'Salary Goal') {
      spent = currentMonthIncome; // Map actual earned salary to Salary Goal progress!
    }

    // Suggested budget rule: if spent is close to or over budget, suggest standard deviation optimize,
    // or if spent is low, suggest reducing it slightly.
    let suggested = limit;
    if (cat === 'Salary Goal') {
      suggested = limit; // Keep salary goal constant
    } else if (spent > limit) {
      suggested = Math.round(spent * 0.9); // Cut by 10%
    } else if (spent < limit * 0.7 && spent > 0) {
      suggested = Math.round((limit + spent) / 2); // Downsize slightly to unlock savings
    } else {
      suggested = Math.round(limit * 0.95);
    }
    // Round to nearest 500
    suggested = Math.max(500, Math.round(suggested / 500) * 500);

    return {
      category: cat,
      currentBudget: limit,
      spent,
      suggestedBudget: suggested,
      potentialSavings: cat === 'Salary Goal' ? 0 : Math.max(0, limit - suggested)
    };
  });

  // Calculate budget adherence score
  let overBudgetCount = 0;
  let budgetedCategories = 0;
  budgetList.forEach(b => {
    if (b.currentBudget > 0 && b.category !== 'Salary Goal') {
      budgetedCategories++;
      if (b.spent > b.currentBudget) overBudgetCount++;
    }
  });
  const budgetAdherence = budgetedCategories > 0 ? ((budgetedCategories - overBudgetCount) / budgetedCategories) * 100 : 100;

  // 4. Unusual Spending Detection (Anomalies)
  // Calculate average category spends per transaction to detect single-item shocks
  const anomalies = [];
  const categoryAverages = {};
  
  // Historical average for previous transactions
  const historicalTx = parsedTx.filter(t => t.dateObj.getMonth() !== currentMonth);
  
  historicalTx.forEach(t => {
    if (t.type === 'debit') {
      if (!categoryAverages[t.category]) {
        categoryAverages[t.category] = { total: 0, count: 0 };
      }
      categoryAverages[t.category].total += t.amount;
      categoryAverages[t.category].count += 1;
    }
  });

  // Calculate average
  Object.keys(categoryAverages).forEach(cat => {
    categoryAverages[cat].avg = categoryAverages[cat].total / categoryAverages[cat].count;
  });

  // Check current month transactions for anomalies
  currentMonthTx.forEach(t => {
    if (t.type === 'debit') {
      const avg = categoryAverages[t.category]?.avg || 800; // default benchmark
      
      // Anomaly conditions:
      // A: Single transaction amount > 3x average AND amount > 2000
      if (t.amount > avg * 3.0 && t.amount > 2000) {
        anomalies.push({
          id: t.id,
          date: t.date,
          merchant: t.description,
          amount: t.amount,
          category: t.category,
          reason: `Large purchase at merchant (${Math.round(t.amount / avg)}x typical ${t.category} spend)`
        });
      }
      
      // B: Transaction late at night with moderate-to-high value
      const hour = t.timestamp ? new Date(t.timestamp).getHours() : -1;
      if (hour >= 23 || (hour >= 0 && hour < 5)) {
        if (t.amount > 3000) {
          anomalies.push({
            id: t.id,
            date: t.date,
            merchant: t.description,
            amount: t.amount,
            category: t.category,
            reason: `High-value payment late at night (${hour}:00)`
          });
        }
      }
    }
  });

  // Check for rapid transaction sequences (multiple transactions at same merchant within 10 minutes)
  const sortedByTimestamp = [...parsedTx].sort((a,b) => new Date(a.timestamp || a.date) - new Date(b.timestamp || b.date));
  for (let i = 0; i < sortedByTimestamp.length - 1; i++) {
    const t1 = sortedByTimestamp[i];
    const t2 = sortedByTimestamp[i+1];
    if (t1.type === 'debit' && t2.type === 'debit' && t1.description === t2.description) {
      const time1 = new Date(t1.timestamp || t1.date).getTime();
      const time2 = new Date(t2.timestamp || t2.date).getTime();
      const diffMin = Math.abs(time2 - time1) / (1000 * 60);
      if (diffMin <= 10 && t1.id !== t2.id) {
        anomalies.push({
          id: t2.id,
          date: t2.date,
          merchant: t2.description,
          amount: t2.amount,
          category: t2.category,
          reason: `Rapid subsequent payments: 2 transactions in ${Math.round(diffMin)} minutes`
        });
      }
    }
  }

  // Deduplicate anomalies by transaction ID
  const uniqueAnomalies = [];
  const seenAnomalyIds = new Set();
  anomalies.forEach(a => {
    if (!seenAnomalyIds.has(a.id)) {
      seenAnomalyIds.add(a.id);
      uniqueAnomalies.push(a);
    }
  });

  // 5. Recurring Payment (Subscriptions) Detection
  // Group by merchant and check interval consistency
  const merchantGroups = {};
  parsedTx.forEach(t => {
    if (t.type === 'debit') {
      if (!merchantGroups[t.description]) {
        merchantGroups[t.description] = [];
      }
      merchantGroups[t.description].push(t);
    }
  });

  const recurringPayments = [];
  Object.entries(merchantGroups).forEach(([merchant, txs]) => {
    if (txs.length >= 2) {
      // Sort ascending by date
      const sortedTxs = txs.sort((a,b) => new Date(a.date) - new Date(b.date));
      const intervals = [];
      const amounts = [];

      for (let i = 0; i < sortedTxs.length - 1; i++) {
        const d1 = new Date(sortedTxs[i].date);
        const d2 = new Date(sortedTxs[i+1].date);
        const days = Math.round(Math.abs(d2 - d1) / (1000 * 60 * 60 * 24));
        intervals.push(days);
        amounts.push(sortedTxs[i].amount);
      }
      amounts.push(sortedTxs[sortedTxs.length - 1].amount);

      // Check interval variance and amount variance
      const avgInterval = intervals.reduce((s, x) => s + x, 0) / intervals.length;
      const avgAmount = amounts.reduce((s, x) => s + x, 0) / amounts.length;
      
      const intervalVariance = intervals.every(days => Math.abs(days - avgInterval) <= 4);
      const amountVariance = amounts.every(amt => Math.abs(amt - avgAmount) <= avgAmount * 0.1); // within 10%

      // A subscription usually repeats monthly (approx 27-33 days) or weekly (approx 6-8 days)
      const isMonthly = avgInterval >= 25 && avgInterval <= 33;
      const isWeekly = avgInterval >= 6 && avgInterval <= 8;

      if ((isMonthly || isWeekly) && intervalVariance && amountVariance) {
        // Estimate next payment date
        const lastTxDate = new Date(sortedTxs[sortedTxs.length - 1].date);
        const nextDate = new Date(lastTxDate);
        nextDate.setDate(lastTxDate.getDate() + Math.round(avgInterval));

        recurringPayments.push({
          merchant,
          category: sortedTxs[0].category,
          amount: Math.round(avgAmount),
          interval: isMonthly ? 'Monthly' : 'Weekly',
          lastPaymentDate: sortedTxs[sortedTxs.length - 1].date,
          nextEstimatedDate: nextDate.toISOString().split('T')[0]
        });
      }
    }
  });

  // 6. Personalized Saving Suggestions
  const suggestions = [];
  
  // Check food delivery habits
  const foodSpend = categoryExpenses[CATEGORIES.FOOD] || 0;
  if (foodSpend > 5000) {
    suggestions.push({
      type: 'food',
      title: 'Reduce Food Deliveries',
      desc: `You spent ₹${foodSpend.toLocaleString('en-IN')} on food and dining this month. Cooking at home more often or ordering less could save around ₹${Math.round(foodSpend * 0.35).toLocaleString('en-IN')}/month.`,
      potentialSaving: Math.round(foodSpend * 0.35)
    });
  }

  // Check transport spending
  const transportSpend = categoryExpenses[CATEGORIES.TRANSPORT] || 0;
  if (transportSpend > 3000) {
    suggestions.push({
      type: 'transport',
      title: 'Switch to Public Transport',
      desc: `Your commute cost ₹${transportSpend.toLocaleString('en-IN')} this month. Switching to public transit or ridesharing twice a week could save ₹${Math.round(transportSpend * 0.3).toLocaleString('en-IN')}/month.`,
      potentialSaving: Math.round(transportSpend * 0.3)
    });
  }

  // Check Shopping trends
  const shoppingSpend = categoryExpenses[CATEGORIES.SHOPPING] || 0;
  const lastShoppingSpend = lastMonthCategoryExpenses[CATEGORIES.SHOPPING] || 0;
  if (shoppingSpend > lastShoppingSpend && lastShoppingSpend > 0) {
    const pctInc = Math.round(((shoppingSpend - lastShoppingSpend) / lastShoppingSpend) * 100);
    if (pctInc >= 15) {
      suggestions.push({
        type: 'shopping',
        title: 'Shopping Expense Surge',
        desc: `Shopping expenses increased by ${pctInc}% compared to last month. Implementing a 48-hour cool-off rule before online checkout could save ₹${Math.round(shoppingSpend * 0.25).toLocaleString('en-IN')}/month.`,
        potentialSaving: Math.round(shoppingSpend * 0.25)
      });
    }
  } else if (shoppingSpend > 5000) {
    suggestions.push({
      type: 'shopping',
      title: 'Optimize Online Shopping',
      desc: `You spent ₹${shoppingSpend.toLocaleString('en-IN')} on shopping this month. Setting a strict weekly allowance could save ₹${Math.round(shoppingSpend * 0.2).toLocaleString('en-IN')}/month.`,
      potentialSaving: Math.round(shoppingSpend * 0.2)
    });
  }

  // Check unused subscription potentials
  recurringPayments.forEach(sub => {
    // If multiple entertainment subscriptions, raise awareness
    if (sub.category === CATEGORIES.ENTERTAINMENT && sub.amount > 500) {
      // Suggest audit
      suggestions.push({
        type: 'subscription',
        title: `Audit ${sub.merchant} Subscription`,
        desc: `You pay ₹${sub.amount} for ${sub.merchant}. Pausing subscriptions you haven't used this week could save ₹${sub.amount * 12}/year.`,
        potentialSaving: sub.amount
      });
    }
  });

  // Sort suggestions by potential savings descending
  suggestions.sort((a,b) => b.potentialSaving - a.potentialSaving);

  // 7. Merchant Insights
  const merchantTotals = {};
  parsedTx.forEach(t => {
    if (t.type === 'debit') {
      merchantTotals[t.description] = (merchantTotals[t.description] || 0) + t.amount;
    }
  });

  const merchantInsights = Object.entries(merchantTotals)
    .map(([merchant, total]) => ({
      merchant,
      total,
      percentage: currentMonthExpense > 0 ? Math.round((total / currentMonthExpense) * 100) : 0
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5); // top 5 merchants

  // 8. Expense Forecast
  // Project spend based on daily run rate
  const currentDay = latestDate.getDate();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const dailyAverage = currentDay > 0 ? currentMonthExpense / currentDay : 0;
  const predictedTotal = Math.round(dailyAverage * daysInMonth);
  const expectedRemaining = Math.max(0, predictedTotal - currentMonthExpense);

  // 9. AI Financial Health Score (0 - 100)
  let healthScore = 75; // baseline
  const strengths = [];
  const needsAttention = [];

  // Saving rate component (up to +15 or -15)
  if (savingsRate >= 30) {
    healthScore += 12;
    strengths.push('Excellent savings rate (>30% of income saved)');
  } else if (savingsRate >= 15) {
    healthScore += 5;
    strengths.push('Healthy savings rate (15-30% of income saved)');
  } else {
    healthScore -= 10;
    needsAttention.push(`Low savings rate (${Math.round(savingsRate)}% of income saved). Try saving at least 15%.`);
  }

  // Budget Adherence component (up to +10 or -15)
  if (budgetAdherence === 100) {
    healthScore += 10;
    strengths.push('Perfect budget compliance - stayed within all category limits');
  } else if (budgetAdherence >= 70) {
    healthScore += 3;
    strengths.push('Good budget compliance - stayed within most category limits');
  } else {
    healthScore -= 12;
    needsAttention.push(`Budget breached in ${overBudgetCount} active categories`);
  }

  // Spending consistency (compare this month to last month)
  if (lastMonthExpense > 0) {
    const spendingChangePct = ((currentMonthExpense - lastMonthExpense) / lastMonthExpense) * 100;
    if (spendingChangePct < -5) {
      healthScore += 8;
      strengths.push(`Spent ${Math.abs(Math.round(spendingChangePct))}% less than last month`);
    } else if (spendingChangePct > 15) {
      healthScore -= 10;
      needsAttention.push(`Total spending increased by ${Math.round(spendingChangePct)}% compared to last month`);
    } else {
      healthScore += 3;
      strengths.push('Consistent month-on-month spending habits');
    }
  } else {
    healthScore += 2;
  }

  // Anomalies penalty
  if (uniqueAnomalies.length > 2) {
    healthScore -= 5;
    needsAttention.push(`Detected ${uniqueAnomalies.length} instances of highly unusual spending`);
  }

  // Clamp health score between 0 and 100
  healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));

  // Overall spending score (0-10 scale for visual report)
  const overallSpendingScore = Math.round((healthScore / 10) * 10) / 10;

  const lastMonthSavings = Math.max(0, lastMonthIncome - lastMonthExpense);

  return {
    summary: {
      income: currentMonthIncome,
      expenses: currentMonthExpense,
      categoryExpenses,
      savings,
      savingsRate: Math.round(savingsRate),
      spendingScore: overallSpendingScore
    },
    lastMonthSummary: {
      income: lastMonthIncome,
      expenses: lastMonthExpense,
      categoryExpenses: lastMonthCategoryExpenses,
      savings: lastMonthSavings,
      savingsRate: lastMonthIncome > 0 ? Math.round((lastMonthSavings / lastMonthIncome) * 100) : 0
    },
    patterns: {
      weekdaySpend,
      weekendSpend,
      weekendPercentage,
      topCategory,
      topCategorySpend,
      peakTimeWindow,
      peakTimeSpend
    },
    budgets: budgetList,
    anomalies: uniqueAnomalies,
    recurringPayments,
    suggestions,
    merchantInsights,
    forecast: {
      currentSpend: currentMonthExpense,
      predictedTotal,
      expectedRemaining
    },
    health: {
      score: healthScore,
      strengths: strengths.slice(0, 3),
      needsAttention: needsAttention.slice(0, 3)
    }
  };
}

function getEmptyState() {
  return {
    summary: { income: 0, expenses: 0, categoryExpenses: {}, savings: 0, savingsRate: 0, spendingScore: 0 },
    lastMonthSummary: { income: 0, expenses: 0, categoryExpenses: {}, savings: 0, savingsRate: 0 },
    patterns: { weekdaySpend: 0, weekendSpend: 0, weekendPercentage: 0, topCategory: null, topCategorySpend: 0, peakTimeWindow: 'N/A', peakTimeSpend: 0 },
    budgets: [],
    anomalies: [],
    recurringPayments: [],
    suggestions: [],
    merchantInsights: [],
    forecast: { currentSpend: 0, predictedTotal: 0, expectedRemaining: 0 },
    health: { score: 50, strengths: [], needsAttention: ['Add transactions to start generating insights.'] }
  };
}

// Simple AI NLP Assistant
export function handleNLQuery(query, transactions, insights) {
  const q = query.toLowerCase();
  
  if (!transactions || transactions.length === 0) {
    return "I don't see any transaction history. Please add some transactions first!";
  }

  // Parse dates
  const parsedTx = transactions.map(t => ({
    ...t,
    amount: parseFloat(t.amount),
    dateObj: new Date(t.date)
  })).sort((a, b) => b.dateObj - a.dateObj);

  const latestDate = parsedTx.length > 0 ? parsedTx[0].dateObj : new Date();
  const currentMonth = latestDate.getMonth();
  const currentYear = latestDate.getFullYear();

  // Filter helpers
  const currentMonthTx = parsedTx.filter(t => t.dateObj.getFullYear() === currentYear && t.dateObj.getMonth() === currentMonth);
  const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const lastMonthTx = parsedTx.filter(t => t.dateObj.getFullYear() === lastMonthYear && t.dateObj.getMonth() === lastMonth);

  // Intent: Last month savings and spendings
  if (q.includes('last month') && (q.includes('saving') || q.includes('save')) && (q.includes('spend') || q.includes('expense'))) {
    const lastMonthExpense = insights.lastMonthSummary?.expenses || 0;
    const lastMonthSavings = insights.lastMonthSummary?.savings || 0;
    return `Last month, you spent ₹${lastMonthExpense.toLocaleString('en-IN')} and saved ₹${lastMonthSavings.toLocaleString('en-IN')}.`;
  }

  // Intent: Last month savings only
  if (q.includes('last month') && (q.includes('saving') || q.includes('save'))) {
    const lastMonthSavings = insights.lastMonthSummary?.savings || 0;
    return `Last month, you saved ₹${lastMonthSavings.toLocaleString('en-IN')}.`;
  }

  // Intent: Last month spendings only
  if (q.includes('last month') && (q.includes('spend') || q.includes('expense'))) {
    const lastMonthExpense = insights.lastMonthSummary?.expenses || 0;
    return `Last month, you spent ₹${lastMonthExpense.toLocaleString('en-IN')}.`;
  }

  // Intent: Food spending
  if (q.includes('food') || q.includes('restaurant') || q.includes('dining')) {
    if (q.includes('last month')) {
      const foodLast = lastMonthTx.filter(t => t.category === CATEGORIES.FOOD).reduce((s, t) => s + t.amount, 0);
      return `Last month, you spent ₹${foodLast.toLocaleString('en-IN')} on Food & Dining.`;
    }
    const foodCurrent = currentMonthTx.filter(t => t.category === CATEGORIES.FOOD).reduce((s, t) => s + t.amount, 0);
    return `This month, you have spent ₹${foodCurrent.toLocaleString('en-IN')} on Food & Dining. For reference, your suggested budget is ₹${insights.budgets.find(b => b.category === CATEGORIES.FOOD)?.suggestedBudget || 7500}.`;
  }

  // Intent: Compare months
  if (q.includes('compare') || q.includes('last month vs') || q.includes('spending this month vs last month')) {
    const currentExp = currentMonthTx.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0);
    const lastExp = lastMonthTx.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0);
    const diff = currentExp - lastExp;
    const diffText = diff > 0 
      ? `increased by ₹${diff.toLocaleString('en-IN')} (${Math.round((diff / lastExp) * 100)}% higher)`
      : `decreased by ₹${Math.abs(diff).toLocaleString('en-IN')} (${Math.round((Math.abs(diff) / lastExp) * 100)}% lower)`;
    return `Total spending last month was ₹${lastExp.toLocaleString('en-IN')}. This month, you've spent ₹${currentExp.toLocaleString('en-IN')}, which has ${diffText}.`;
  }

  // Intent: Remaining Balance
  if (q.includes('remaining') || q.includes('balance') || q.includes('how much do i have left') || q.includes('money left')) {
    const salaryGoal = insights.budgets.find(b => b.category === 'Salary Goal')?.currentBudget || 45000;
    const spent = insights.summary.expenses || 0;
    const remaining = salaryGoal - spent;
    const isDeficit = remaining < 0;
    
    return `Your expected monthly income (Salary Goal) is set to ₹${salaryGoal.toLocaleString('en-IN')}. You have spent ₹${spent.toLocaleString('en-IN')} this month.
Your remaining monthly balance is ${isDeficit ? '-' : ''}₹${Math.abs(remaining).toLocaleString('en-IN')}.${isDeficit ? ' (You are currently in a budget deficit! Please use your budget in limited.)' : ' (You are doing well!)'}`;
  }

  // Intent: Savings rate / forecast
  if (q.includes('saving') || q.includes('save')) {
    return `This month you've saved ₹${insights.summary.savings.toLocaleString('en-IN')} (${insights.summary.savingsRate}% of income). ${insights.suggestions[0] ? `My top recommendation is: "${insights.suggestions[0].title}" to save another ₹${insights.suggestions[0].potentialSaving.toLocaleString('en-IN')}/month.` : 'You are saving well!'}`;
  }

  // Intent: Subscriptions / recurring
  if (q.includes('subscription') || q.includes('recurring') || q.includes('netflix') || q.includes('spotify')) {
    if (insights.recurringPayments.length === 0) {
      return "I haven't detected any regular monthly subscriptions in your transaction history yet. Subscriptions are recognized when they occur around the same day monthly.";
    }
    const subs = insights.recurringPayments.map(s => `${s.merchant} (₹${s.amount}/${s.interval === 'Monthly' ? 'mo' : 'wk'}, next estimated: ${s.nextEstimatedDate})`).join('\n• ');
    return `Here are the active subscriptions I detected:\n• ${subs}`;
  }

  // Intent: Anomalies / unusual spend
  if (q.includes('anomaly') || q.includes('unusual') || q.includes('flagged') || q.includes('strange')) {
    if (insights.anomalies.length === 0) {
      return "Excellent! I have not detected any unusual or high-risk transaction anomalies in your spending history recently.";
    }
    const anoms = insights.anomalies.map(a => `₹${a.amount} at ${a.merchant} on ${a.date} (${a.reason})`).join('\n• ');
    return `Yes, I flagged these unusual transactions:\n• ${anoms}`;
  }

  // Intent: Budget recommendations
  if (q.includes('budget') || q.includes('recommendation') || q.includes('limit')) {
    const list = insights.budgets.map(b => `${b.category}: Current ₹${b.currentBudget} → Suggested ₹${b.suggestedBudget} (Save ₹${b.potentialSavings})`).join('\n• ');
    return `Based on your spending habits, here are my smart budget suggestions:\n• ${list}`;
  }

  // Intent: How much did I spend / total spend
  if (q.includes('how much') || q.includes('total spend') || q.includes('expense')) {
    const currentExp = currentMonthTx.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0);
    return `Your total expenses for the current month stand at ₹${currentExp.toLocaleString('en-IN')}. I predict your total spending by the end of the month will reach ₹${insights.forecast.predictedTotal.toLocaleString('en-IN')}.`;
  }

  // Intent: Query by specific month name (e.g., "show june spendings", "last month savings")
  const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const shortMonths = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  let targetMonth = null;
  let targetYear = null;

  if (q.includes('last month')) {
    targetMonth = lastMonth;
    targetYear = lastMonthYear;
  }

  if (targetMonth === null) {
    for (let i = 0; i < monthNames.length; i++) {
      if (q.includes(monthNames[i]) || q.includes(shortMonths[i])) {
        targetMonth = i;
        if (i > currentMonth) {
          targetYear = currentYear - 1;
        } else if (i < currentMonth) {
          targetYear = currentYear;
        } else {
          targetYear = currentYear;
        }
        break;
      }
    }
  }

  if (targetMonth !== null) {
    const monthName = monthNames[targetMonth].charAt(0).toUpperCase() + monthNames[targetMonth].slice(1);
    const monthTx = parsedTx.filter(t => t.dateObj.getFullYear() === targetYear && t.dateObj.getMonth() === targetMonth);

    let monthIncome = 0;
    let monthExpense = 0;
    monthTx.forEach(t => {
      if (t.type === 'credit' || t.category === CATEGORIES.INCOME) {
        monthIncome += t.amount;
      } else {
        monthExpense += t.amount;
      }
    });
    const monthSavings = Math.max(0, monthIncome - monthExpense);

    return `In ${monthName} ${targetYear}, you earned ₹${monthIncome.toLocaleString('en-IN')}, spent ₹${monthExpense.toLocaleString('en-IN')} and saved ₹${monthSavings.toLocaleString('en-IN')}.`;
  }

  // Fallback general AI financial response
  return `I am your AI Financial Assistant. You can ask me questions like:
- "How much did I spend on food this month?"
- "Compare my spending this month with last month"
- "Show june spendings"
- "What subscriptions am I paying for?"
- "Are there any unusual transactions?"
- "How can I save more money?"`;
}
