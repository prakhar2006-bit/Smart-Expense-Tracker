import { useMemo } from 'react';

function Summary({ expenses }) {
  const totalExpenses = useMemo(() => 
    expenses.reduce((sum, exp) => sum + exp.amount, 0),
  [expenses]);

  const count = expenses.length;

  const categoryTotals = useMemo(() => 
    expenses.reduce((acc, exp) => {
      if (!acc[exp.category]) {
        acc[exp.category] = { total: 0, icon: exp.categoryIcon || '📦' };
      }
      acc[exp.category].total += exp.amount;
      return acc;
    }, {}),
  [expenses]);

  return (
    <div className="card summary">
      <h2>
        <span className="section-icon">📊</span>
        Summary
      </h2>

      {/* Gradient Summary Cards — mimicking expo-linear-gradient */}
      <div className="summary-stats">
        <div className="stat-card stat-total">
          <span className="stat-emoji">💰</span>
          <span className="stat-label">Total Spent</span>
          <span className="stat-value">₹{totalExpenses.toFixed(2)}</span>
        </div>
        <div className="stat-card stat-count">
          <span className="stat-emoji">🧾</span>
          <span className="stat-label">Transactions</span>
          <span className="stat-value">{count}</span>
        </div>
      </div>

      {Object.keys(categoryTotals).length > 0 && (
        <div className="category-breakdown">
          <h3>By Category</h3>
          <ul>
            {Object.entries(categoryTotals)
              .sort(([, a], [, b]) => b.total - a.total)
              .map(([category, { total, icon }]) => {
                const percent = totalExpenses
                  ? ((total / totalExpenses) * 100).toFixed(0)
                  : 0;
                return (
                  <li key={category} className="category-item">
                    <div className="cat-left">
                      <span className="cat-icon">{icon}</span>
                      <span>{category}</span>
                    </div>
                    <div className="cat-right">
                      <div className="cat-bar-bg">
                        <div
                          className="cat-bar-fill"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="cat-amount">₹{total.toFixed(2)}</span>
                    </div>
                  </li>
                );
              })}
          </ul>
        </div>
      )}
    </div>
  );
}

export default Summary;
