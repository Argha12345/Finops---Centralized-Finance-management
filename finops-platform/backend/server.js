const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'finops_secret_key_2024';

app.use(cors());
app.use(express.json());

// ─── In-Memory Data Store ────────────────────────────────────────────────────

let users = [
  { id: 'u1', name: 'Alice Johnson', email: 'alice@corp.com', password: bcrypt.hashSync('password123', 10), role: 'admin', department: 'Finance', avatar: 'AJ' },
  { id: 'u2', name: 'Bob Martinez', email: 'bob@corp.com', password: bcrypt.hashSync('password123', 10), role: 'manager', department: 'Engineering', avatar: 'BM' },
  { id: 'u3', name: 'Carol White', email: 'carol@corp.com', password: bcrypt.hashSync('password123', 10), role: 'analyst', department: 'Marketing', avatar: 'CW' },
  { id: 'u4', name: 'David Lee', email: 'david@corp.com', password: bcrypt.hashSync('password123', 10), role: 'manager', department: 'Sales', avatar: 'DL' },
];

let departments = [
  { id: 'd1', name: 'Engineering', budget: 500000, spent: 312000, head: 'Bob Martinez', color: '#6366f1', employees: 45 },
  { id: 'd2', name: 'Marketing', budget: 200000, spent: 178000, head: 'Carol White', color: '#ec4899', employees: 20 },
  { id: 'd3', name: 'Sales', budget: 350000, spent: 220000, head: 'David Lee', color: '#f59e0b', employees: 35 },
  { id: 'd4', name: 'Finance', budget: 150000, spent: 89000, head: 'Alice Johnson', color: '#10b981', employees: 15 },
  { id: 'd5', name: 'Operations', budget: 280000, spent: 265000, head: 'Mark Chen', color: '#3b82f6', employees: 30 },
  { id: 'd6', name: 'HR', budget: 120000, spent: 67000, head: 'Sara Kim', color: '#8b5cf6', employees: 12 },
];

let projects = [
  { id: 'p1', name: 'Cloud Migration', department: 'Engineering', budget: 120000, spent: 85000, status: 'active', startDate: '2024-01-15', endDate: '2024-06-30', manager: 'Bob Martinez', description: 'Migrating on-prem infrastructure to AWS' },
  { id: 'p2', name: 'Brand Relaunch', department: 'Marketing', budget: 60000, spent: 58000, status: 'at-risk', startDate: '2024-02-01', endDate: '2024-05-31', manager: 'Carol White', description: 'Complete brand identity revamp' },
  { id: 'p3', name: 'CRM Implementation', department: 'Sales', budget: 80000, spent: 42000, status: 'active', startDate: '2024-03-01', endDate: '2024-08-31', manager: 'David Lee', description: 'Implementing Salesforce CRM' },
  { id: 'p4', name: 'ERP Upgrade', department: 'Finance', budget: 95000, spent: 31000, status: 'active', startDate: '2024-01-01', endDate: '2024-12-31', manager: 'Alice Johnson', description: 'Upgrading ERP system to latest version' },
  { id: 'p5', name: 'DevOps Pipeline', department: 'Engineering', budget: 45000, spent: 44500, status: 'at-risk', startDate: '2024-02-15', endDate: '2024-04-30', manager: 'Bob Martinez', description: 'CI/CD pipeline setup' },
  { id: 'p6', name: 'Market Research', department: 'Marketing', budget: 25000, spent: 12000, status: 'active', startDate: '2024-04-01', endDate: '2024-07-31', manager: 'Carol White', description: 'Q2 market research initiative' },
];

let expenses = [
  { id: 'e1', title: 'AWS EC2 Instances', amount: 12500, department: 'Engineering', project: 'Cloud Migration', category: 'Cloud Services', date: '2024-03-01', status: 'approved', submittedBy: 'Bob Martinez', approvedBy: 'Alice Johnson', vendor: 'Amazon Web Services', receipt: true },
  { id: 'e2', title: 'Google Ads Campaign', amount: 18000, department: 'Marketing', project: 'Brand Relaunch', category: 'Advertising', date: '2024-03-02', status: 'approved', submittedBy: 'Carol White', approvedBy: 'Alice Johnson', vendor: 'Google', receipt: true },
  { id: 'e3', title: 'Salesforce License', amount: 8500, department: 'Sales', project: 'CRM Implementation', category: 'Software', date: '2024-03-03', status: 'pending', submittedBy: 'David Lee', approvedBy: null, vendor: 'Salesforce', receipt: false },
  { id: 'e4', title: 'Office Equipment', amount: 3200, department: 'Finance', project: null, category: 'Equipment', date: '2024-03-05', status: 'approved', submittedBy: 'Alice Johnson', approvedBy: 'Alice Johnson', vendor: 'Dell Technologies', receipt: true },
  { id: 'e5', title: 'Team Training Workshop', amount: 5600, department: 'Engineering', project: 'DevOps Pipeline', category: 'Training', date: '2024-03-06', status: 'pending', submittedBy: 'Bob Martinez', approvedBy: null, vendor: 'Linux Foundation', receipt: true },
  { id: 'e6', title: 'Marketing Collateral Printing', amount: 2800, department: 'Marketing', project: 'Brand Relaunch', category: 'Printing', date: '2024-03-07', status: 'rejected', submittedBy: 'Carol White', approvedBy: 'Alice Johnson', vendor: 'PrintCo', receipt: false },
  { id: 'e7', title: 'Azure DevOps Subscription', amount: 1200, department: 'Engineering', project: 'DevOps Pipeline', category: 'Software', date: '2024-03-08', status: 'approved', submittedBy: 'Bob Martinez', approvedBy: 'Alice Johnson', vendor: 'Microsoft', receipt: true },
  { id: 'e8', title: 'Conference Registration', amount: 4500, department: 'Sales', project: null, category: 'Travel', date: '2024-03-09', status: 'pending', submittedBy: 'David Lee', approvedBy: null, vendor: 'SalesConf 2024', receipt: false },
  { id: 'e9', title: 'Data Analytics Tools', amount: 6700, department: 'Finance', project: 'ERP Upgrade', category: 'Software', date: '2024-03-10', status: 'approved', submittedBy: 'Alice Johnson', approvedBy: 'Alice Johnson', vendor: 'Tableau', receipt: true },
  { id: 'e10', title: 'Social Media Management', amount: 3900, department: 'Marketing', project: 'Market Research', category: 'Software', date: '2024-03-11', status: 'approved', submittedBy: 'Carol White', approvedBy: 'Alice Johnson', vendor: 'Hootsuite', receipt: true },
  { id: 'e11', title: 'Server Hardware Upgrade', amount: 22000, department: 'Engineering', project: 'Cloud Migration', category: 'Hardware', date: '2024-03-12', status: 'pending', submittedBy: 'Bob Martinez', approvedBy: null, vendor: 'HP Enterprise', receipt: true },
  { id: 'e12', title: 'Legal Consulting', amount: 8000, department: 'Finance', project: null, category: 'Professional Services', date: '2024-03-13', status: 'approved', submittedBy: 'Alice Johnson', approvedBy: 'Alice Johnson', vendor: 'LexCorp', receipt: true },
];

let budgetAlerts = [
  { id: 'a1', department: 'Marketing', message: 'Marketing budget is at 89% utilization', severity: 'warning', threshold: 85, current: 89, createdAt: '2024-03-10T09:00:00Z', resolved: false },
  { id: 'a2', department: 'Operations', message: 'Operations budget has exceeded 90% threshold', severity: 'critical', threshold: 90, current: 95, createdAt: '2024-03-11T14:30:00Z', resolved: false },
  { id: 'a3', department: 'Engineering', project: 'DevOps Pipeline', message: 'DevOps Pipeline project is nearly over budget', severity: 'critical', threshold: 95, current: 99, createdAt: '2024-03-12T10:15:00Z', resolved: false },
  { id: 'a4', department: 'Sales', message: 'Sales monthly forecast exceeds approved budget by 12%', severity: 'warning', threshold: 80, current: 63, createdAt: '2024-03-09T08:00:00Z', resolved: true },
];

let monthlySpend = [
  { month: 'Jan', Engineering: 42000, Marketing: 28000, Sales: 35000, Finance: 12000, Operations: 38000, HR: 9000 },
  { month: 'Feb', Engineering: 38000, Marketing: 32000, Sales: 28000, Finance: 14000, Operations: 41000, HR: 8500 },
  { month: 'Mar', Engineering: 55000, Marketing: 40000, Sales: 38000, Finance: 16000, Operations: 48000, HR: 11000 },
  { month: 'Apr', Engineering: 48000, Marketing: 36000, Sales: 42000, Finance: 13000, Operations: 45000, HR: 9500 },
  { month: 'May', Engineering: 62000, Marketing: 22000, Sales: 48000, Finance: 18000, Operations: 52000, HR: 10000 },
  { month: 'Jun', Engineering: 67000, Marketing: 20000, Sales: 29000, Finance: 16000, Operations: 41000, HR: 9000 },
];

let approvalRules = [
  { id: 'r1', name: 'Standard Approval', description: 'Expenses up to $5,000 need single manager approval', threshold: 5000, approvers: 1, departments: ['all'], active: true },
  { id: 'r2', name: 'Senior Approval', description: 'Expenses $5,000-$20,000 need CFO sign-off', threshold: 20000, approvers: 2, departments: ['all'], active: true },
  { id: 'r3', name: 'Executive Approval', description: 'Expenses above $20,000 need board approval', threshold: 999999, approvers: 3, departments: ['all'], active: true },
  { id: 'r4', name: 'Marketing Fast-Track', description: 'Marketing ad spend under $10,000 auto-approved', threshold: 10000, approvers: 0, departments: ['Marketing'], active: false },
];

// ─── Auth Middleware ─────────────────────────────────────────────────────────

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

const requireRole = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden: Insufficient privileges' });
  }
  next();
};

// ─── Auth Routes ─────────────────────────────────────────────────────────────

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, role: user.role, name: user.name, department: user.department }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department, avatar: user.avatar } });
});

app.get('/api/auth/me', auth, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, department: user.department, avatar: user.avatar });
});

// ─── Dashboard Stats ─────────────────────────────────────────────────────────

app.get('/api/dashboard/stats', auth, (req, res) => {
  const totalBudget = departments.reduce((sum, d) => sum + d.budget, 0);
  const totalSpent = departments.reduce((sum, d) => sum + d.spent, 0);
  const pendingApprovals = expenses.filter(e => e.status === 'pending').length;
  const activeAlerts = budgetAlerts.filter(a => !a.resolved).length;
  const savingsIdentified = totalBudget - totalSpent;
  const budgetUtilization = ((totalSpent / totalBudget) * 100).toFixed(1);

  res.json({
    totalBudget,
    totalSpent,
    savingsIdentified,
    pendingApprovals,
    activeAlerts,
    budgetUtilization: parseFloat(budgetUtilization),
    topSpendingDept: departments.sort((a, b) => b.spent - a.spent)[0].name,
    monthlySpend,
    categoryBreakdown: [
      { name: 'Cloud Services', value: 45000, color: '#6366f1' },
      { name: 'Software', value: 32000, color: '#ec4899' },
      { name: 'Advertising', value: 28000, color: '#f59e0b' },
      { name: 'Hardware', value: 22000, color: '#10b981' },
      { name: 'Professional Services', value: 18000, color: '#3b82f6' },
      { name: 'Travel', value: 12000, color: '#8b5cf6' },
      { name: 'Training', value: 8000, color: '#ef4444' },
      { name: 'Other', value: 6000, color: '#6b7280' },
    ]
  });
});

// ─── Departments ─────────────────────────────────────────────────────────────

app.get('/api/departments', auth, (req, res) => res.json(departments));

app.post('/api/departments', auth, requireRole(['admin']), (req, res) => {
  const dept = { id: uuidv4(), ...req.body, spent: 0 };
  departments.push(dept);
  res.status(201).json(dept);
});

app.put('/api/departments/:id', auth, requireRole(['admin']), (req, res) => {
  const idx = departments.findIndex(d => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Department not found' });
  departments[idx] = { ...departments[idx], ...req.body };
  res.json(departments[idx]);
});

app.delete('/api/departments/:id', auth, requireRole(['admin']), (req, res) => {
  departments = departments.filter(d => d.id !== req.params.id);
  res.json({ success: true });
});

// ─── Projects ────────────────────────────────────────────────────────────────

app.get('/api/projects', auth, (req, res) => res.json(projects));

app.post('/api/projects', auth, requireRole(['admin', 'manager']), (req, res) => {
  const project = { id: uuidv4(), spent: 0, status: 'active', ...req.body };
  projects.push(project);
  res.status(201).json(project);
});

app.put('/api/projects/:id', auth, requireRole(['admin', 'manager']), (req, res) => {
  const idx = projects.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });
  projects[idx] = { ...projects[idx], ...req.body };
  res.json(projects[idx]);
});

app.delete('/api/projects/:id', auth, requireRole(['admin', 'manager']), (req, res) => {
  projects = projects.filter(p => p.id !== req.params.id);
  res.json({ success: true });
});

// ─── Expenses ────────────────────────────────────────────────────────────────

app.get('/api/expenses', auth, (req, res) => {
  let result = [...expenses];
  
  if (req.user.role === 'analyst') {
    result = result.filter(e => e.submittedBy === req.user.name);
  } else if (req.user.role === 'manager') {
    result = result.filter(e => e.department === req.user.department);
  }

  const { department, status, category, search } = req.query;
  if (department) result = result.filter(e => e.department === department);
  if (status) result = result.filter(e => e.status === status);
  if (category) result = result.filter(e => e.category === category);
  if (search) result = result.filter(e => e.title.toLowerCase().includes(search.toLowerCase()) || e.vendor.toLowerCase().includes(search.toLowerCase()));
  res.json(result.sort((a, b) => new Date(b.date) - new Date(a.date)));
});

app.post('/api/expenses', auth, (req, res) => {
  const expense = { id: uuidv4(), status: 'pending', submittedBy: req.user.name, approvedBy: null, receipt: false, date: new Date().toISOString().split('T')[0], ...req.body };
  expenses.push(expense);
  checkBudgetAlerts(expense.department);
  res.status(201).json(expense);
});

app.put('/api/expenses/:id', auth, requireRole(['admin', 'manager']), (req, res) => {
  const idx = expenses.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Expense not found' });
  const old = expenses[idx];
  
  if (req.user.role === 'manager' && old.department !== req.user.department) {
    return res.status(403).json({ error: 'Forbidden: Managers can only update expenses in their department' });
  }

  expenses[idx] = { ...old, ...req.body };
  if (req.body.status === 'approved' && old.status !== 'approved') {
    expenses[idx].approvedBy = req.user.name;
    const dept = departments.find(d => d.name === old.department);
    if (dept) dept.spent += old.amount;
  }
  res.json(expenses[idx]);
});

app.delete('/api/expenses/:id', auth, requireRole(['admin']), (req, res) => {
  expenses = expenses.filter(e => e.id !== req.params.id);
  res.json({ success: true });
});

// ─── Budget Alerts ───────────────────────────────────────────────────────────

function checkBudgetAlerts(deptName) {
  const dept = departments.find(d => d.name === deptName);
  if (!dept) return;
  const utilization = (dept.spent / dept.budget) * 100;
  if (utilization >= 90) {
    const existing = budgetAlerts.find(a => a.department === deptName && !a.resolved && a.severity === 'critical');
    if (!existing) {
      budgetAlerts.push({ id: uuidv4(), department: deptName, message: `${deptName} budget has exceeded 90% threshold`, severity: 'critical', threshold: 90, current: Math.round(utilization), createdAt: new Date().toISOString(), resolved: false });
    }
  } else if (utilization >= 80) {
    const existing = budgetAlerts.find(a => a.department === deptName && !a.resolved && a.severity === 'warning');
    if (!existing) {
      budgetAlerts.push({ id: uuidv4(), department: deptName, message: `${deptName} budget is at ${Math.round(utilization)}% utilization`, severity: 'warning', threshold: 80, current: Math.round(utilization), createdAt: new Date().toISOString(), resolved: false });
    }
  }
}

app.get('/api/alerts', auth, (req, res) => {
  let result = budgetAlerts;
  if (req.user.role === 'manager') {
    result = result.filter(a => a.department === req.user.department);
  } else if (req.user.role === 'analyst') {
    result = result.filter(a => a.department === req.user.department);
  }
  res.json(result);
});

app.put('/api/alerts/:id/resolve', auth, requireRole(['admin', 'manager']), (req, res) => {
  const alert = budgetAlerts.find(a => a.id === req.params.id);
  if (!alert) return res.status(404).json({ error: 'Alert not found' });
  if (req.user.role === 'manager' && alert.department !== req.user.department) {
    return res.status(403).json({ error: 'Forbidden: Managers can only resolve alerts in their department' });
  }
  alert.resolved = true;
  res.json(alert);
});

// ─── Approval Rules ──────────────────────────────────────────────────────────

app.get('/api/rules', auth, requireRole(['admin']), (req, res) => res.json(approvalRules));

app.post('/api/rules', auth, requireRole(['admin']), (req, res) => {
  const rule = { id: uuidv4(), active: true, ...req.body };
  approvalRules.push(rule);
  res.status(201).json(rule);
});

app.put('/api/rules/:id', auth, requireRole(['admin']), (req, res) => {
  const idx = approvalRules.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Rule not found' });
  approvalRules[idx] = { ...approvalRules[idx], ...req.body };
  res.json(approvalRules[idx]);
});

app.delete('/api/rules/:id', auth, requireRole(['admin']), (req, res) => {
  approvalRules = approvalRules.filter(r => r.id !== req.params.id);
  res.json({ success: true });
});

// ─── Users ───────────────────────────────────────────────────────────────────

app.get('/api/users', auth, requireRole(['admin']), (req, res) => {
  res.json(users.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role, department: u.department, avatar: u.avatar })));
});

app.post('/api/users', auth, requireRole(['admin']), (req, res) => {
  const { name, email, password, role, department } = req.body;
  if (users.find(u => u.email === email)) return res.status(400).json({ error: 'Email already exists' });
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();
  const user = { id: uuidv4(), name, email, password: bcrypt.hashSync(password || 'changeme123', 10), role, department, avatar: initials };
  users.push(user);
  res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role, department: user.department, avatar: user.avatar });
});

// ─── Reports ─────────────────────────────────────────────────────────────────

app.get('/api/reports/spending-trend', auth, (req, res) => res.json(monthlySpend));

app.get('/api/reports/department-comparison', auth, (req, res) => {
  res.json(departments.map(d => ({
    name: d.name,
    budget: d.budget,
    spent: d.spent,
    remaining: d.budget - d.spent,
    utilization: parseFloat(((d.spent / d.budget) * 100).toFixed(1)),
    color: d.color
  })));
});

app.get('/api/reports/expense-summary', auth, (req, res) => {
  const byCategory = {};
  expenses.filter(e => e.status === 'approved').forEach(e => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  });
  res.json(Object.entries(byCategory).map(([name, value]) => ({ name, value })));
});

// ─── Start Server ─────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🚀 FinOps Platform API running on http://localhost:${PORT}`);
  console.log(`\n📋 Demo Credentials:`);
  console.log(`   Admin:   alice@corp.com  / password123`);
  console.log(`   Manager: bob@corp.com    / password123`);
  console.log(`   Analyst: carol@corp.com  / password123\n`);
});
