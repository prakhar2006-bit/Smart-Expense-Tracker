import React from 'react';

const ExpenseCard = React.memo(({ expense, index, deletingId, onDelete }) => {
  return (
    <li
      key={expense.id}
      className="expense-item"
      style={{
        animationDelay: `${Math.min(index * 0.05, 0.3)}s`,
        opacity: deletingId === expense.id ? 0 : undefined,
        transform: deletingId === expense.id ? 'translateX(60px) scale(0.92)' : undefined,
        transition: deletingId === expense.id
          ? 'opacity 0.28s ease, transform 0.28s ease'
          : undefined,
      }}
    >
      <div className="expense-icon-badge">
        {expense.categoryIcon || '📦'}
      </div>
      <div className="expense-details">
        <span className="expense-title">{expense.title}</span>
        <div className="expense-meta">
          <span className="expense-category">
            {expense.category}
          </span>
          {expense.isRecurring && (
            <span className="recurring-badge-inline" title={`Recurring: ${expense.frequency}`}>
              🔁 {expense.frequency}
            </span>
          )}
          <span className="meta-dot">·</span>
          <span className="expense-date">📅 {expense.date}</span>
        </div>
      </div>
      <div className="expense-right">
        <span className="expense-amount">
          ₹{expense.amount.toFixed(2)}
        </span>
        <button
          className="delete-btn"
          title="Delete expense"
          aria-label={`Delete ${expense.title}`}
          onClick={() => onDelete(expense.id)}
        >
          🗑️
        </button>
      </div>
    </li>
  );
});

ExpenseCard.displayName = 'ExpenseCard';

export default ExpenseCard;
