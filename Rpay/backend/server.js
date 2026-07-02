import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { categorizeTransaction, analyzeHistory, handleNLQuery } from './src/aiEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const DB_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

// Ensure database directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Initial default budgets
const DEFAULT_BUDGETS = {
  'Food & Dining': 8500,
  'Groceries': 5000,
  'Transportation': 3000,
  'Rent': 15000,
  'Utilities': 4000,
  'Entertainment': 2000,
  'Healthcare': 2000,
  'Shopping': 7000,
  'Travel': 10000,
  'Investments': 10000,
  'Others': 3000,
  'Salary Goal': 45000
};

// Generate realistic mock data relative to the current date
function generateSeedData() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth(); // 0-indexed
  
  // Helper to format Date string (YYYY-MM-DD)
  const formatDate = (offsetDays, specificHour = 12, specificMinute = 0) => {
    const d = new Date(year, month, today.getDate() - offsetDays, specificHour, specificMinute);
    return {
      date: d.toISOString().split('T')[0],
      timestamp: d.toISOString()
    };
  };

  const seed = [];
  
  // -- CURRENT MONTH (July/Today onwards) --
  // Salary credit today
  seed.push({
    id: 'tx-curr-1',
    description: 'TechCorp Salary',
    amount: 45000,
    type: 'credit',
    category: 'Income',
    confidence: 99,
    ...formatDate(0, 9, 0) // today at 9:00 AM
  });
  // Uber ride today
  seed.push({
    id: 'tx-curr-2',
    description: 'Uber Ride',
    amount: 250,
    type: 'debit',
    category: 'Transportation',
    confidence: 96,
    ...formatDate(0, 10, 30) // today at 10:30 AM
  });
  // Swiggy lunch today
  seed.push({
    id: 'tx-curr-3',
    description: 'Swiggy Dinner',
    amount: 520,
    type: 'debit',
    category: 'Food & Dining',
    confidence: 98,
    ...formatDate(0, 20, 15) // today at 8:15 PM
  });

  // -- LAST MONTH (June equivalent) --
  // Salary
  seed.push({
    id: 'tx-last-1',
    description: 'TechCorp Salary',
    amount: 45000,
    type: 'credit',
    category: 'Income',
    confidence: 99,
    ...formatDate(30, 9, 0)
  });
  // Rent
  seed.push({
    id: 'tx-last-2',
    description: 'Society House Rent',
    amount: 15000,
    type: 'debit',
    category: 'Rent',
    confidence: 99,
    ...formatDate(29, 11, 0)
  });
  // Broadband Subscription
  seed.push({
    id: 'tx-last-3',
    description: 'Airtel Broadband',
    amount: 799,
    type: 'debit',
    category: 'Utilities',
    confidence: 97,
    ...formatDate(26, 10, 0)
  });
  // Netflix
  seed.push({
    id: 'tx-last-4',
    description: 'Netflix Subscription',
    amount: 499,
    type: 'debit',
    category: 'Entertainment',
    confidence: 98,
    ...formatDate(15, 14, 0)
  });
  // Spotify
  seed.push({
    id: 'tx-last-5',
    description: 'Spotify Premium',
    amount: 119,
    type: 'debit',
    category: 'Entertainment',
    confidence: 98,
    ...formatDate(20, 8, 30)
  });
  // Electricity Bill
  seed.push({
    id: 'tx-last-6',
    description: 'BESCOM Electricity',
    amount: 3100,
    type: 'debit',
    category: 'Utilities',
    confidence: 97,
    ...formatDate(3, 16, 0)
  });
  // Swiggy
  seed.push({ id: 'tx-last-7', description: 'Swiggy Delivery', amount: 650, type: 'debit', category: 'Food & Dining', confidence: 98, ...formatDate(2, 20, 30) });
  seed.push({ id: 'tx-last-8', description: 'Swiggy Delivery', amount: 420, type: 'debit', category: 'Food & Dining', confidence: 98, ...formatDate(9, 13, 15) });
  seed.push({ id: 'tx-last-9', description: 'Swiggy Delivery', amount: 850, type: 'debit', category: 'Food & Dining', confidence: 98, ...formatDate(16, 21, 0) });
  seed.push({ id: 'tx-last-10', description: 'Swiggy Delivery', amount: 710, type: 'debit', category: 'Food & Dining', confidence: 98, ...formatDate(23, 19, 45) });
  // McDonald's
  seed.push({ id: 'tx-last-11', description: 'McDonalds Burger', amount: 420, type: 'debit', category: 'Food & Dining', confidence: 98, ...formatDate(4, 18, 20) });
  seed.push({ id: 'tx-last-12', description: 'McDonalds Family Meal', amount: 980, type: 'debit', category: 'Food & Dining', confidence: 98, ...formatDate(18, 13, 0) });
  // Zomato
  seed.push({ id: 'tx-last-13', description: 'Zomato Food', amount: 1200, type: 'debit', category: 'Food & Dining', confidence: 98, ...formatDate(8, 21, 10) });
  seed.push({ id: 'tx-last-14', description: 'Zomato Office lunch', amount: 550, type: 'debit', category: 'Food & Dining', confidence: 98, ...formatDate(22, 13, 30) });
  // Starbucks
  seed.push({ id: 'tx-last-15', description: 'Starbucks Coffee', amount: 380, type: 'debit', category: 'Food & Dining', confidence: 98, ...formatDate(12, 16, 15) });
  // Uber rides
  seed.push({ id: 'tx-last-16', description: 'Uber Cabs', amount: 180, type: 'debit', category: 'Transportation', confidence: 96, ...formatDate(2, 19, 40) });
  seed.push({ id: 'tx-last-17', description: 'Uber Cabs', amount: 180, type: 'debit', category: 'Transportation', confidence: 96, ...formatDate(2, 19, 45) }); // ANOMALY: Rapid transaction!
  seed.push({ id: 'tx-last-18', description: 'Uber Cabs', amount: 220, type: 'debit', category: 'Transportation', confidence: 96, ...formatDate(10, 8, 30) });
  seed.push({ id: 'tx-last-19', description: 'Uber Cabs', amount: 180, type: 'debit', category: 'Transportation', confidence: 96, ...formatDate(17, 18, 0) });
  // Shell Petrol
  seed.push({ id: 'tx-last-20', description: 'Shell Petrol Station', amount: 1200, type: 'debit', category: 'Transportation', confidence: 96, ...formatDate(15, 12, 0) });
  // Groceries (Zepto/Blinkit)
  seed.push({ id: 'tx-last-21', description: 'Zepto Groceries', amount: 1100, type: 'debit', category: 'Groceries', confidence: 95, ...formatDate(1, 11, 0) });
  seed.push({ id: 'tx-last-22', description: 'Blinkit Delivery', amount: 850, type: 'debit', category: 'Groceries', confidence: 95, ...formatDate(7, 15, 30) });
  seed.push({ id: 'tx-last-23', description: 'Zepto Daily Milk', amount: 620, type: 'debit', category: 'Groceries', confidence: 95, ...formatDate(14, 9, 15) });
  seed.push({ id: 'tx-last-24', description: 'Blinkit Weekend Grocery', amount: 1400, type: 'debit', category: 'Groceries', confidence: 95, ...formatDate(21, 10, 45) });
  // Amazon Shopping
  seed.push({ id: 'tx-last-25', description: 'Amazon.in Shopping', amount: 6300, type: 'debit', category: 'Shopping', confidence: 92, ...formatDate(14, 15, 0) });
  // Zara
  seed.push({ id: 'tx-last-26', description: 'Zara Apparel', amount: 3800, type: 'debit', category: 'Shopping', confidence: 92, ...formatDate(4, 16, 30) });
  // Apollo Pharmacy
  seed.push({ id: 'tx-last-27', description: 'Apollo Pharmacy', amount: 420, type: 'debit', category: 'Healthcare', confidence: 95, ...formatDate(12, 11, 0) });
  // Doctor
  seed.push({ id: 'tx-last-28', description: 'Doctor Consultation', amount: 800, type: 'debit', category: 'Healthcare', confidence: 95, ...formatDate(28, 10, 30) });
  // Investment Groww Mutual Fund SIP
  seed.push({ id: 'tx-last-29', description: 'Groww Mutual Fund SIP', amount: 5000, type: 'debit', category: 'Investments', confidence: 97, ...formatDate(20, 10, 0) });
  
  // -- ANOMALIES --
  // Sheraton Diner (₹5200) - Unusually high restaurant spend
  seed.push({
    id: 'tx-anom-1',
    description: 'Sheraton Diner & Lounge',
    amount: 5200,
    type: 'debit',
    category: 'Food & Dining',
    confidence: 98,
    ...formatDate(18, 21, 30) // 18 days ago at 9:30 PM
  });
  // Late night high value: Apple Store (₹18400)
  seed.push({
    id: 'tx-anom-2',
    description: 'Apple Store Online',
    amount: 18400,
    type: 'debit',
    category: 'Shopping',
    confidence: 92,
    ...formatDate(10, 2, 45) // 10 days ago at 2:45 AM (Late night!)
  });

  // -- TWO MONTHS AGO (May equivalent) --
  // Salary
  seed.push({ id: 'tx-prev-1', description: 'TechCorp Salary', amount: 45000, type: 'credit', category: 'Income', confidence: 99, ...formatDate(60, 9, 0) });
  // Rent
  seed.push({ id: 'tx-prev-2', description: 'Society House Rent', amount: 15000, type: 'debit', category: 'Rent', confidence: 99, ...formatDate(59, 11, 0) });
  // Broadband
  seed.push({ id: 'tx-prev-3', description: 'Airtel Broadband', amount: 799, type: 'debit', category: 'Utilities', confidence: 97, ...formatDate(56, 10, 0) });
  // Netflix
  seed.push({ id: 'tx-prev-4', description: 'Netflix Subscription', amount: 499, type: 'debit', category: 'Entertainment', confidence: 98, ...formatDate(45, 14, 0) });
  // Spotify
  seed.push({ id: 'tx-prev-5', description: 'Spotify Premium', amount: 119, type: 'debit', category: 'Entertainment', confidence: 98, ...formatDate(50, 8, 30) });
  // Shell Petrol
  seed.push({ id: 'tx-prev-6', description: 'Shell Petrol Station', amount: 1200, type: 'debit', category: 'Transportation', confidence: 96, ...formatDate(45, 12, 0) });
  // MakeMyTrip Flight (Travel)
  seed.push({ id: 'tx-prev-7', description: 'MakeMyTrip Flight Booking', amount: 8500, type: 'debit', category: 'Travel', confidence: 94, ...formatDate(50, 14, 0) });
  // Apollo Pharmacy
  seed.push({ id: 'tx-prev-8', description: 'Apollo Pharmacy', amount: 350, type: 'debit', category: 'Healthcare', confidence: 95, ...formatDate(42, 11, 0) });
  // Groww SIP
  seed.push({ id: 'tx-prev-9', description: 'Groww Mutual Fund SIP', amount: 5000, type: 'debit', category: 'Investments', confidence: 97, ...formatDate(50, 10, 0) });
  // Swiggy
  seed.push({ id: 'tx-prev-10', description: 'Swiggy Delivery', amount: 540, type: 'debit', category: 'Food & Dining', confidence: 98, ...formatDate(48, 20, 0) });

  return {
    transactions: seed,
    budgets: DEFAULT_BUDGETS
  };
}

// Read database helper
function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const data = generateSeedData();
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
      return data;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading DB, resetting to seed:', err);
    const data = generateSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    return data;
  }
}

// Write database helper
function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing DB:', err);
  }
}

// Get transactions
app.get('/api/transactions', (req, res) => {
  const db = readDB();
  res.json(db.transactions);
});

// Add new transaction (triggers auto-categorization & anomaly alerts)
app.post('/api/transactions', (req, res) => {
  const { description, amount, type = 'debit', date, timestamp } = req.body;
  
  if (!description || !amount) {
    return res.status(400).json({ error: 'Description and amount are required.' });
  }

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return res.status(400).json({ error: 'Amount must be a positive number.' });
  }

  const db = readDB();
  
  // Categorize using our AI rule engine
  const { category, confidence } = categorizeTransaction(description, parsedAmount);

  // Set date
  const txDate = date || new Date().toISOString().split('T')[0];
  const txTimestamp = timestamp || new Date().toISOString();

  const newTx = {
    id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    description,
    amount: parsedAmount,
    type,
    category,
    confidence,
    date: txDate,
    timestamp: txTimestamp
  };

  // Run anomaly detection for the new transaction specifically
  // We feed it the current transaction and the historical context
  const fullInsights = analyzeHistory([newTx, ...db.transactions], db.budgets);
  const anomalyInfo = fullInsights.anomalies.find(a => a.id === newTx.id);

  // Check budget breach for this category
  const budgetLimit = db.budgets[category] || 0;
  let budgetAlert = null;
  
  if (newTx.type === 'debit' && budgetLimit > 0) {
    const todayObj = new Date(newTx.date);
    const currentYear = todayObj.getFullYear();
    const currentMonth = todayObj.getMonth();
    
    // Sum current month transactions for this category (including the new transaction)
    const currentMonthTx = [newTx, ...db.transactions].filter(t => {
      const d = new Date(t.date);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth && t.category === category && t.type === 'debit';
    });
    
    const totalSpent = currentMonthTx.reduce((sum, t) => sum + t.amount, 0);
    if (totalSpent > budgetLimit) {
      budgetAlert = `The limit of your budget for "${category}" is over! Please use the budget in limited. (Spent: ₹${totalSpent.toLocaleString('en-IN')} / Limit: ₹${budgetLimit.toLocaleString('en-IN')})`;
    }
  }

  // Insert to the DB at the beginning (newest first)
  db.transactions.unshift(newTx);
  writeDB(db);

  res.status(201).json({
    transaction: newTx,
    anomalyAlert: anomalyInfo ? anomalyInfo.reason : null,
    budgetAlert: budgetAlert
  });
});

// Get AI Insights (Summary, Forecasts, Subscriptions, Anomalies, Savings suggestions, Patterns)
app.get('/api/insights', (req, res) => {
  const db = readDB();
  const insights = analyzeHistory(db.transactions, db.budgets);
  res.json(insights);
});

// Get current budgets
app.get('/api/budgets', (req, res) => {
  const db = readDB();
  res.json(db.budgets);
});

// Update budgets
app.post('/api/budgets', (req, res) => {
  const newBudgets = req.body;
  if (!newBudgets || typeof newBudgets !== 'object') {
    return res.status(400).json({ error: 'Invalid budgets payload.' });
  }
  
  const db = readDB();
  // Merge incoming budgets
  db.budgets = { ...db.budgets, ...newBudgets };
  writeDB(db);
  
  // Return updated insights
  const insights = analyzeHistory(db.transactions, db.budgets);
  res.json({ budgets: db.budgets, insights });
});

// Delete a transaction (used when user cancels an over-budget transaction)
app.delete('/api/transactions/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.transactions.findIndex(t => t.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Transaction not found.' });
  }
  db.transactions.splice(index, 1);
  writeDB(db);
  res.json({ message: 'Transaction deleted.' });
});

// AI Chatbot NLP query
app.post('/api/chat', (req, res) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: 'Query is required.' });
  }

  const db = readDB();
  const insights = analyzeHistory(db.transactions, db.budgets);
  const reply = handleNLQuery(query, db.transactions, insights);

  res.json({ response: reply });
});

// Reset database
app.post('/api/reset', (req, res) => {
  const data = generateSeedData();
  writeDB(data);
  res.json({ message: 'Database reset to default seed data.', data });
});

app.listen(PORT, () => {
  console.log(`AI Transaction Insights server running on port ${PORT}`);
});
