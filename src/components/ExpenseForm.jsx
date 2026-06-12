import { useState, useRef, useEffect, useCallback } from 'react';

export const CATEGORIES = [
  { value: 'Food', icon: '🍔' },
  { value: 'Transport', icon: '🚗' },
  { value: 'Shopping', icon: '🛒' },
  { value: 'Bills', icon: '📄' },
  { value: 'Entertainment', icon: '🎬' },
  { value: 'Health', icon: '💊' },
  { value: 'Other', icon: '📦' },
];

/** Web equivalent of expo-haptics — uses the Vibration API where available */
function triggerHaptic(style = 'light') {
  if (!navigator.vibrate) return;
  switch (style) {
    case 'light':   navigator.vibrate(8);  break;
    case 'medium':  navigator.vibrate(15); break;
    case 'success': navigator.vibrate([10, 30, 10]); break;
    default:        navigator.vibrate(8);
  }
}

function ExpenseForm({ onAddExpense, onClose }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [isOpen, setIsOpen] = useState(false);
  const [btnState, setBtnState] = useState('idle'); // 'idle' | 'success'
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState('Monthly');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;

    triggerHaptic('success');

    const cat = CATEGORIES.find((c) => c.value === category);

    const getNextDueDate = (freq) => {
      const d = new Date();
      if (freq === 'Daily') d.setDate(d.getDate() + 1);
      else if (freq === 'Weekly') d.setDate(d.getDate() + 7);
      else if (freq === 'Monthly') d.setMonth(d.getMonth() + 1);
      return d.getTime();
    };

    onAddExpense({
      id: Date.now(),
      title: title.trim(),
      amount: parseFloat(amount),
      category,
      categoryIcon: cat?.icon || '📦',
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      isRecurring,
      frequency: isRecurring ? frequency : null,
      nextDueDate: isRecurring ? getNextDueDate(frequency) : null,
    });

    setBtnState('success');
    setTimeout(() => {
      setBtnState('idle');
      if (onClose) onClose(); // auto-close bottm sheet after adding
    }, 1200);

    setTitle('');
    setAmount('');
    setCategory('Food');
    setIsOpen(false);
    setIsRecurring(false);
  }, [title, amount, category, onAddExpense, isRecurring, frequency, onClose]);

  const selectedCat = CATEGORIES.find((c) => c.value === category);

  return (
    <form className="expense-form-inner" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="title">Title</label>
        <div className="input-wrapper">
          <span className="input-icon">🏷️</span>
          <input
            id="title"
            type="text"
            placeholder="What did you spend on?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoComplete="off"
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="amount">Amount (₹)</label>
        <div className="input-wrapper">
          <span className="input-icon">💵</span>
          <input
            id="amount"
            type="number"
            placeholder="0.00"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label>Category</label>
        <div className="custom-dropdown" ref={dropdownRef}>
          <div
            className={`dropdown-trigger ${isOpen ? 'active' : ''}`}
            onClick={() => {
              triggerHaptic('light');
              setIsOpen(!isOpen);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setIsOpen(!isOpen)}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
          >
            <div className="dropdown-trigger-content">
              <span className="dropdown-icon">{selectedCat.icon}</span>
              <span className="dropdown-text">{selectedCat.value}</span>
            </div>
            <span className={`dropdown-arrow ${isOpen ? 'up' : ''}`}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6"/>
              </svg>
            </span>
          </div>

          <div
            className={`dropdown-menu ${isOpen ? 'show' : ''}`}
            role="listbox"
            aria-label="Category options"
          >
            {CATEGORIES.map((cat) => (
              <div
                key={cat.value}
                className={`dropdown-option ${category === cat.value ? 'selected' : ''}`}
                role="option"
                aria-selected={category === cat.value}
                onClick={() => {
                  triggerHaptic('light');
                  setCategory(cat.value);
                  setIsOpen(false);
                }}
              >
                <div className="option-left">
                  <span className="option-icon">{cat.icon}</span>
                  <span className="option-label">{cat.value}</span>
                </div>
                {category === cat.value && (
                  <span className="selected-indicator">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      
      {/* Recurring Support */}
      <div className="form-group recurring-section">
        <div className="recurring-toggle-row">
          <label>Recurring Expense? 🔁</label>
          <label className="switch">
            <input 
              type="checkbox" 
              checked={isRecurring} 
              onChange={(e) => {
                triggerHaptic('light');
                setIsRecurring(e.target.checked);
              }} 
            />
            <span className="slider round"></span>
          </label>
        </div>
        
        {isRecurring && (
          <div className="frequency-picker animate-fade-in">
            {['Daily', 'Weekly', 'Monthly'].map((freq) => (
              <button
                key={freq}
                type="button"
                className={`freq-chip ${frequency === freq ? 'active' : ''}`}
                onClick={() => {
                  triggerHaptic('light');
                  setFrequency(freq);
                }}
              >
                {freq}
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type="submit"
        id="add-expense-btn"
        className={`btn-primary ${btnState === 'success' ? 'btn-success' : ''}`}
        onClick={() => triggerHaptic('medium')}
      >
        {btnState === 'success' ? (
          <>
            <span className="btn-icon">✅</span>
            Added Successfully!
          </>
        ) : (
          <>
            <span className="btn-icon">+</span>
            Add Expense
          </>
        )}
      </button>
    </form>
  );
}

export default ExpenseForm;
