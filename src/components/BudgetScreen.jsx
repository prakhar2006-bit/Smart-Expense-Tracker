import { useState, useCallback, useMemo } from 'react';

const CATEGORIES = [
  { value: 'Food', icon: '🍔' },
  { value: 'Transport', icon: '🚗' },
  { value: 'Shopping', icon: '🛒' },
  { value: 'Bills', icon: '📄' },
  { value: 'Entertainment', icon: '🎬' },
  { value: 'Health', icon: '💊' },
  { value: 'Other', icon: '📦' },
];

function triggerHaptic(style = 'light') {
  if (!navigator.vibrate) return;
  switch (style) {
    case 'light':   navigator.vibrate(8);  break;
    case 'medium':  navigator.vibrate(15); break;
    default:        navigator.vibrate(8);
  }
}

function BudgetScreen({ expenses, budgets, setBudgets }) {
  // Calculate total spent per category
  const categorySpent = useMemo(() => 
    expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {}),
  [expenses]);

  const handleBudgetChange = useCallback((category, value) => {
    const numValue = parseFloat(value);
    setBudgets((prev) => ({
      ...prev,
      [category]: isNaN(numValue) ? 0 : numValue,
    }));
  }, [setBudgets]);

  const getProgressColor = (percent) => {
    if (percent < 75) return 'var(--success-color)';
    if (percent < 90) return 'var(--warning-color)';
    return 'var(--danger-color)';
  };

  return (
    <div className="section-panel budget-screen">
      <header className="budget-header">
        <h2>🎯 Monthly Budgets</h2>
        <p>Set limits to keep your spending in check</p>
      </header>

      <div className="budget-list">
        {CATEGORIES.map((cat) => {
          const spent = categorySpent[cat.value] || 0;
          const limit = budgets[cat.value] || 0;
          const percent = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
          const barColor = getProgressColor(percent);

          return (
            <div key={cat.value} className="budget-item">
              <div className="budget-item-header">
                <div className="budget-cat-info">
                  <span className="budget-icon">{cat.icon}</span>
                  <span className="budget-name">{cat.value}</span>
                </div>
                <div className="budget-input-wrapper">
                  <span className="currency-symbol">₹</span>
                  <input
                    type="number"
                    className="budget-input"
                    value={budgets[cat.value] === 0 ? '' : budgets[cat.value] || ''}
                    placeholder="0"
                    onChange={(e) => handleBudgetChange(cat.value, e.target.value)}
                    onBlur={() => triggerHaptic('light')}
                  />
                </div>
              </div>

              <div className="budget-progress-info">
                <span className="budget-spent">₹{spent.toLocaleString('en-IN', { maximumFractionDigits: 0 })} spent</span>
                <span className="budget-remaining">
                  {limit > 0 ? `₹${(limit - spent).toLocaleString('en-IN', { maximumFractionDigits: 0 })} left` : 'No limit set'}
                </span>
              </div>

              <div className="budget-progress-bar-bg">
                <div
                  className="budget-progress-bar-fill"
                  style={{
                    width: `${percent}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default BudgetScreen;
