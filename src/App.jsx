import { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import GreetingHeader from './components/GreetingHeader';
import BudgetRing from './components/BudgetRing';
import BottomSheet from './components/BottomSheet';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Summary from './components/Summary';
import BudgetScreen from './components/BudgetScreen';
import SettingsScreen from './components/SettingsScreen';
import Toast from './components/Toast';
import AuthScreen from './components/AuthScreen';
import { useTheme } from './context/ThemeContext';
import { useNotifications } from './context/NotificationContext';
import { useAuth } from './context/AuthContext';

const Charts = lazy(() => import('./components/Charts'));

// Web equivalent of React Native's SafeAreaView to satisfy architecture instructions
function SafeAreaView({ children, style }) {
  return <div style={{ display: 'flex', flexDirection: 'column', ...style }}>{children}</div>;
}

/** Web equivalent of expo-haptics */
function triggerHaptic(style = 'light') {
  if (!navigator.vibrate) return;
  switch (style) {
    case 'light':   navigator.vibrate(8);  break;
    case 'medium':  navigator.vibrate(15); break;
    default:        navigator.vibrate(8);
  }
}

const TABS = [
  { id: 'overview', emoji: '🏠', label: 'Home' },
  { id: 'expenses', emoji: '📋', label: 'Expenses' },
  { id: 'budgets', emoji: '🎯', label: 'Budgets' },
  { id: 'analytics', emoji: '📈', label: 'Analytics' },
  { id: 'settings', emoji: '⚙️', label: 'Settings' },
];

function App() {
  const { theme } = useTheme();
  const { settings, sendNotification, updateSettings } = useNotifications();
  const { user, loading: authLoading, getUserDisplayName } = useAuth();
  const [expenses, setExpenses] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('expenses')) || [];
    } catch {
      return [];
    }
  });
  const [budgets, setBudgets] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('budgets')) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('budgets', JSON.stringify(budgets));
  }, [budgets]);
  
  // --- Recurring Expenses Processing ---
  const processRecurringExpenses = useCallback(() => {
    const now = Date.now();
    let hasChanged = false;
    const todayStr = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    setExpenses(prev => {
      const newGeneratedExpenses = [];
      const updatedMasterExpenses = prev.map(exp => {
        if (exp.isRecurring && exp.nextDueDate && now >= exp.nextDueDate) {
          hasChanged = true;
          
          // 1. Create a new instance (non-recurring expense for today)
          const newInstance = {
            ...exp,
            id: Date.now() + Math.random(), // Unique ID
            isRecurring: false, // Instances are standard expenses
            nextDueDate: null,
            date: todayStr,
            isGenerated: true, // Internal flag for tracking
          };
          newGeneratedExpenses.push(newInstance);

          // 2. Update the master rule's next due date
          const nextDate = new Date(exp.nextDueDate);
          if (exp.frequency === 'Daily') nextDate.setDate(nextDate.getDate() + 1);
          else if (exp.frequency === 'Weekly') nextDate.setDate(nextDate.getDate() + 7);
          else if (exp.frequency === 'Monthly') nextDate.setMonth(nextDate.getMonth() + 1);
          
          return { ...exp, nextDueDate: nextDate.getTime() };
        }
        return exp;
      });

      if (hasChanged) {
        if (settings.enabled && settings.budgetAlerts) {
          sendNotification('Recurring Expenses Processed! 🔁', {
            body: `Automatically added ${newGeneratedExpenses.length} recurring expense(s).`
          });
        }
        return [...newGeneratedExpenses, ...updatedMasterExpenses];
      }
      return prev;
    });
  }, [settings.enabled, settings.budgetAlerts, sendNotification]);

  // Catch-up check on mount
  useEffect(() => {
    processRecurringExpenses();
  }, []); // Run once on startup

  const [activeTab, setActiveTab] = useState('overview');
  const [toasts, setToasts] = useState([]);
  const [sheetOpen, setSheetOpen] = useState(false);

  // --- Smart Notifications Scheduling ---
  useEffect(() => {
    if (!settings.enabled) return;

    const checkSchedules = () => {
      const now = new Date();
      const nowStr = now.toLocaleDateString();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      // 1. Daily Reminder
      if (settings.dailyReminderEnabled && currentTime === settings.reminderTime && settings.lastDailyReminder !== nowStr) {
        sendNotification('Daily Reminder! 💰', {
          body: "Don't forget to log your expenses today! Keep your finances in check. ✨"
        });
        updateSettings({ lastDailyReminder: nowStr });
      }

      // 2. Weekly Summary (Every Sunday)
      const isSunday = now.getDay() === 0;
      if (isSunday && settings.weeklySummary && settings.lastWeeklySummary !== nowStr) {
        // Trigger weekly summary at 9 AM
        if (now.getHours() === 9 && now.getMinutes() === 0) {
          const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          const weeklyTotal = expenses
            .filter(e => new Date(e.date) >= sevenDaysAgo)
            .reduce((sum, e) => sum + e.amount, 0);

          sendNotification('Weekly Spending Summary 📊', {
            body: `You spent ₹${weeklyTotal.toFixed(0)} this week. Take a moment to review your analytics.`
          });
          updateSettings({ lastWeeklySummary: nowStr });
        }
      }
      
      // 3. Process Recurring
      processRecurringExpenses();
    };

    const interval = setInterval(checkSchedules, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [settings, sendNotification, updateSettings, expenses, processRecurringExpenses]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.map((t) => t.id === id ? { ...t, exiting: true } : t));
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 400);
    }, 2600);
  }, []);

  const handleAddExpense = useCallback((expense) => {
    setExpenses((prev) => {
      const newExpenses = [expense, ...prev];
      
      const catTotal = newExpenses
        .filter(e => e.category === expense.category)
        .reduce((sum, e) => sum + e.amount, 0);
      const catBudget = budgets[expense.category];
      
      if (catBudget && catBudget > 0) {
        if (catTotal >= catBudget) {
          addToast(`Budget Exceeded: ${expense.category}! 🚨`, 'warning');
          if (settings.budgetAlerts) {
            sendNotification('Budget Exceeded! 🚨', {
              body: `You've hit your ₹${catBudget} limit for ${expense.category}.`
            });
          }
        } else if (catTotal >= catBudget * 0.8) {
          addToast(`Warning: Splurging on ${expense.category}! (80%+ consumed)`, 'warning');
        } else {
          addToast('Expense added successfully!');
        }
      } else {
        addToast('Expense added successfully!');
      }

      return newExpenses;
    });
  }, [addToast, budgets, sendNotification, settings.budgetAlerts]);

  const handleDeleteExpense = useCallback((id) => {
    setExpenses((prev) => prev.filter((exp) => exp.id !== id));
  }, []);

  const handleTabSwitch = useCallback((tabId) => {
    triggerHaptic('light');
    setActiveTab(tabId);
  }, []);

  const openSheet = useCallback(() => {
    triggerHaptic('medium');
    setSheetOpen(true);
  }, []);

  // --- Auth Loading Screen ---
  if (authLoading) {
    return (
      <div className="auth-loading-screen">
        <div className="auth-loading-logo">
          <span>💰</span>
        </div>
        <div className="auth-loading-bar">
          <div className="auth-loading-bar-inner" />
        </div>
      </div>
    );
  }

  // --- Not authenticated: show auth screen ---
  if (!user) {
    return <AuthScreen />;
  }

  // --- Authenticated: show dashboard ---
  return (
    <SafeAreaView style={{ flex: 1, width: '100%', overflow: 'hidden' }}>
      <div className={`app ${theme === 'light' ? 'light-mode' : ''}`}>
      {/* Header and Content based on active tab */}
      {activeTab === 'overview' ? (
        <div key="overview" className="section-panel fade-in">
          <header className="app-header">
            <GreetingHeader userName={getUserDisplayName()} />
            <BudgetRing expenses={expenses} />
          </header>
          <main className="app-main">
            <aside className="sidebar">
              <Summary expenses={expenses} />
            </aside>
            <section className="content">
              <ExpenseList expenses={expenses} onDeleteExpense={handleDeleteExpense} isOverview={true} />
            </section>
          </main>
          <Suspense fallback={<div className="loading-shimmer">Loading Charts...</div>}>
            <Charts expenses={expenses} />
          </Suspense>
        </div>
      ) : null}

      {activeTab === 'expenses' && (
        <div key="expenses" className="section-panel fade-in">
          <h1 className="screen-title">📋 All Expenses</h1>
          <ExpenseList expenses={expenses} onDeleteExpense={handleDeleteExpense} />
        </div>
      )}

      {activeTab === 'budgets' && (
        <div key="budgets" className="section-panel fade-in">
          <h1 className="screen-title">🎯 Budget Management</h1>
          <BudgetScreen expenses={expenses} budgets={budgets} setBudgets={setBudgets} />
        </div>
      )}

      {activeTab === 'analytics' && (
        <div key="analytics" className="section-panel fade-in">
          <h1 className="screen-title">📈 Analytics Summary</h1>
          <Summary expenses={expenses} />
          <div style={{ marginTop: '1.5rem' }}>
            <Suspense fallback={<div className="loading-shimmer">Loading Analytics...</div>}>
              <Charts expenses={expenses} />
            </Suspense>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div key="settings" className="section-panel fade-in">
          <h1 className="screen-title">⚙️ App Settings</h1>
          <SettingsScreen expensesCount={expenses.length} />
        </div>
      )}

      {/* Floating Action Button — opens the bottom sheet form */}
      <button
        className="fab"
        id="fab-add"
        onClick={openSheet}
        aria-label="Add new expense"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>

      {/* Bottom Sheet with Expense Form */}
      <BottomSheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="✏️ New Expense"
      >
        <ExpenseForm
          onAddExpense={handleAddExpense}
          onClose={() => setSheetOpen(false)}
        />
      </BottomSheet>

      {/* Floating Bottom Tab Bar */}
      <nav className="floating-tabbar" role="navigation" aria-label="Main navigation">
        {TABS.map((tab, index) => (
          <div key={tab.id} className="tab-btn-wrap">
            {index > 0 && <div className="tabbar-divider" />}
            <button
              id={`tab-${tab.id}`}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => handleTabSwitch(tab.id)}
              aria-label={tab.label}
              aria-current={activeTab === tab.id ? 'page' : undefined}
            >
              <span className="tab-emoji">{tab.emoji}</span>
              <span>{tab.label}</span>
            </button>
          </div>
        ))}
      </nav>

      {/* Toast Notifications */}
      <Toast toasts={toasts} />
      </div>
    </SafeAreaView>
  );
}

export default App;
