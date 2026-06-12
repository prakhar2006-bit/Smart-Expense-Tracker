import { useState, useMemo, useEffect } from 'react';

function BudgetRing({ expenses }) {
  const [isEditing, setIsEditing] = useState(false);
  const [budget, setBudget] = useState(() => {
    const saved = localStorage.getItem('monthlyBudget');
    return saved ? JSON.parse(saved) : 0; // Default to 0 (No Limit)
  });
  const [inputVal, setInputVal] = useState(String(budget || ''));

  useEffect(() => {
    localStorage.setItem('monthlyBudget', JSON.stringify(budget));
  }, [budget]);

  const totalSpent = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const hasLimit = budget > 0;
  const percent = hasLimit ? Math.min((totalSpent / budget) * 100, 100) : 0;
  const remaining = Math.max(budget - totalSpent, 0);

  // SVG ring parameters
  const size = 160;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  
  // For no-limit: show a full neutral ring. For with-limit: show progress.
  const dashoffset = hasLimit ? circumference - (percent / 100) * circumference : 0;

  // Color based on spending level
  let ringColor = !hasLimit ? 'rgba(255, 255, 255, 0.12)' : '#3ecfb2'; 
  let statusText = 'On track';
  let statusEmoji = '✅';
  
  if (hasLimit) {
    if (percent >= 100) {
      ringColor = '#ff6b6b'; // red / over
      statusText = 'Budget Exceeded';
      statusEmoji = '🔴';
    } else if (percent > 80) {
      ringColor = '#ff6b6b'; 
      statusText = 'Over budget';
      statusEmoji = '🔴';
    } else if (percent > 60) {
      ringColor = '#ffb142'; // amber / warning
      statusText = 'Watch spending';
      statusEmoji = '⚠️';
    }
  }

  const handleSaveBudget = () => {
    const val = parseFloat(inputVal);
    if (!isNaN(val) && val > 0) {
      setBudget(val);
      setIsEditing(false);
    } else if (inputVal === '' || val === 0) {
      setBudget(0);
      setIsEditing(false);
    }
  };

  const handleRemoveLimit = (e) => {
    e.stopPropagation();
    setBudget(0);
    setInputVal('');
    setIsEditing(false);
  };

  return (
    <div className="budget-ring-card card">
      <div className="budget-ring-wrapper">
        {/* SVG Progress Ring */}
        <div className="budget-ring-svg-wrap">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="budget-ring-svg"
          >
            {/* Background track */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--bg-glass)"
              strokeWidth={stroke}
            />
            {/* Progress arc */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashoffset}
              className="budget-ring-progress"
              style={{
                filter: hasLimit ? `drop-shadow(0 0 8px ${ringColor}66)` : 'none',
                transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.4s ease'
              }}
            />
          </svg>
          {/* Center text */}
          <div className={`budget-ring-center ${!hasLimit ? 'no-limit' : ''}`}>
            {hasLimit ? (
              <>
                <span className="budget-ring-percent">{percent.toFixed(0)}%</span>
                <span className="budget-ring-sublabel">used</span>
              </>
            ) : (
              <>
                <span className="budget-ring-label">Spend</span>
                <span className="budget-ring-value">₹{totalSpent.toFixed(0)}</span>
              </>
            )}
          </div>
        </div>

        {/* Stats Side */}
        <div className="budget-ring-stats">
          <div className="budget-stat-row">
            <span className="budget-stat-label">Monthly Limit</span>
            {isEditing ? (
              <div className="budget-edit-row">
                <span className="budget-edit-prefix">₹</span>
                <input
                  type="number"
                  className="budget-edit-input"
                  placeholder="Enter limit"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveBudget()}
                  autoFocus
                />
                <button className="budget-save-btn" onClick={handleSaveBudget}>Save</button>
              </div>
            ) : hasLimit ? (
              <div className="budget-limit-display">
                <span
                  className="budget-stat-value clickable"
                  onClick={() => {
                    setInputVal(String(budget));
                    setIsEditing(true);
                  }}
                >
                  ₹{budget.toLocaleString('en-IN')}
                  <svg className="budget-edit-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
                  </svg>
                </span>
                <button className="remove-limit-btn" onClick={handleRemoveLimit} title="Remove Limit">
                  ✕
                </button>
              </div>
            ) : (
              <div className="no-limit-row">
                <button 
                  className="set-limit-btn-premium" 
                  onClick={() => setIsEditing(true)}
                >
                  + Set Limit
                </button>
              </div>
            )}
          </div>

          <div className="budget-stat-row">
            <span className="budget-stat-label">Spent</span>
            <span className="budget-stat-value spent">₹{totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 0 })}</span>
          </div>

          {hasLimit && (
            <>
              <div className="budget-stat-row">
                <span className="budget-stat-label">Remaining</span>
                <span className="budget-stat-value remaining">₹{remaining.toLocaleString('en-IN', { minimumFractionDigits: 0 })}</span>
              </div>
              <div className={`budget-status budget-status-${percent >= 100 ? 'danger' : percent > 60 ? 'warn' : 'safe'}`}>
                <span>{statusEmoji}</span>
                <span>{statusText}</span>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}

export default BudgetRing;
