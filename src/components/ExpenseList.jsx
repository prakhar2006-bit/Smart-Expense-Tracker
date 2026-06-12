import { useState, useRef, useEffect } from 'react';
import { CATEGORIES } from './ExpenseForm';
import ExpenseCard from './ExpenseCard';

function ExpenseList({ expenses, onDeleteExpense, isOverview }) {
  const [deletingId, setDeletingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState(false);
  
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsCatDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDelete = (id) => {
    setDeletingId(id);
    setTimeout(() => {
      onDeleteExpense(id);
      setDeletingId(null);
    }, 280);
  };

  // Date Filtering Logic
  const checkDateFilter = (timestamp) => {
    if (dateFilter === 'All') return true;
    
    const d = new Date(timestamp);
    const now = new Date();
    
    if (dateFilter === 'Today') {
      return d.getDate() === now.getDate() &&
             d.getMonth() === now.getMonth() &&
             d.getFullYear() === now.getFullYear();
    }
    
    if (dateFilter === 'This Week') {
      const dayOfWeek = now.getDay();
      const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      const startOfWeek = new Date(now.setDate(diff));
      startOfWeek.setHours(0, 0, 0, 0);
      return d >= startOfWeek;
    }
    
    if (dateFilter === 'This Month') {
      return d.getMonth() === now.getMonth() &&
             d.getFullYear() === now.getFullYear();
    }
    
    return true;
  };

  // Compute filtered expenses
  const filteredExpenses = expenses.filter(expense => {
    // Priority 1: Search Query
    if (searchQuery && !expense.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    // Priority 2: Category Filter
    if (categoryFilter !== 'All' && expense.category !== categoryFilter) {
      return false;
    }
    // Priority 3: Date Filter
    if (!checkDateFilter(expense.id)) {
      return false;
    }
    
    return true;
  });

  const upcomingRecurring = expenses.filter(exp => 
    exp.isRecurring && 
    exp.nextDueDate && 
    exp.nextDueDate > Date.now() &&
    exp.nextDueDate <= Date.now() + 7 * 24 * 60 * 60 * 1000 // Next 7 days
  ).sort((a, b) => a.nextDueDate - b.nextDueDate);

  const selectedCat = categoryFilter === 'All' 
    ? { value: 'All', icon: '🗂️' } 
    : CATEGORIES.find(c => c.value === categoryFilter) || { value: 'All', icon: '🗂️' };

  return (
    <div className="card expense-list">
      <div className="expense-list-header-wrap">
        <h2>
          <span className="section-icon">📋</span>
          Expenses
          {expenses.length > 0 && (
            <span className="badge">{filteredExpenses.length} / {expenses.length}</span>
          )}
        </h2>
        
        {/* Only show filters if there are actually expenses in the app */}
        {expenses.length > 0 && (
          <div className="expense-filters">
            {/* Search Bar */}
            <div className="input-wrapper search-wrapper">
              <span className="input-icon">🔍</span>
              <input
                type="text"
                placeholder="Search expenses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="filters-row">
              {/* Category Dropdown */}
              <div className="custom-dropdown filter-dropdown" ref={dropdownRef}>
                <div
                  className={`dropdown-trigger ${isCatDropdownOpen ? 'active' : ''}`}
                  onClick={() => setIsCatDropdownOpen(!isCatDropdownOpen)}
                >
                  <div className="dropdown-trigger-content">
                    <span className="dropdown-icon">{selectedCat.icon}</span>
                    <span className="dropdown-text">{selectedCat.value}</span>
                  </div>
                  <span className={`dropdown-arrow ${isCatDropdownOpen ? 'up' : ''}`}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m6 9 6 6 6-6"/>
                    </svg>
                  </span>
                </div>

                <div className={`dropdown-menu ${isCatDropdownOpen ? 'show' : ''}`}>
                  <div
                    className={`dropdown-option ${categoryFilter === 'All' ? 'selected' : ''}`}
                    onClick={() => { setCategoryFilter('All'); setIsCatDropdownOpen(false); }}
                  >
                    <div className="option-left">
                      <span className="option-icon">🗂️</span>
                      <span className="option-label">All Categories</span>
                    </div>
                  </div>
                  {CATEGORIES.map((cat) => (
                    <div
                      key={cat.value}
                      className={`dropdown-option ${categoryFilter === cat.value ? 'selected' : ''}`}
                      onClick={() => { setCategoryFilter(cat.value); setIsCatDropdownOpen(false); }}
                    >
                      <div className="option-left">
                        <span className="option-icon">{cat.icon}</span>
                        <span className="option-label">{cat.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Date Filter Chips */}
              <div className="filter-chips-wrapper">
                {['All', 'Today', 'This Week', 'This Month'].map(dateOpt => (
                  <button
                    key={dateOpt}
                    className={`filter-chip ${dateFilter === dateOpt ? 'active' : ''}`}
                    onClick={() => setDateFilter(dateOpt)}
                  >
                    {dateOpt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Upcoming Recurring Section */}
      {isOverview && upcomingRecurring.length > 0 && (
        <div className="upcoming-recurring-section animate-fade-in">
          <h3 className="upcoming-title">
            <span className="upcoming-icon">🔮</span> 
            Upcoming Recurring
          </h3>
          <div className="upcoming-cards">
            {upcomingRecurring.map(rule => (
              <div key={`upcoming-${rule.id}`} className="upcoming-card">
                <div className="upcoming-card-info">
                  <div className="upcoming-card-icon-badge">
                    {rule.categoryIcon}
                  </div>
                  <div className="upcoming-card-details">
                    <span className="upcoming-card-title">{rule.title}</span>
                    <span className="upcoming-card-meta">
                      Due: {new Date(rule.nextDueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} • {rule.frequency}
                    </span>
                  </div>
                </div>
                <div className="upcoming-card-amount">₹{rule.amount.toFixed(0)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="expense-list-content">
        {expenses.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <p className="empty-title">No expenses yet</p>
            <p className="empty-subtitle">Start tracking your spending 🚀</p>
          </div>
        ) : filteredExpenses.length === 0 ? (
          <div className="empty-state empty-search">
            <span className="empty-icon">🔍</span>
            <p className="empty-title">No results found</p>
            <p className="empty-subtitle">Try adjusting your filters.</p>
          </div>
        ) : (
          <ul className="expense-items">
            {filteredExpenses.map((expense, index) => (
              <ExpenseCard 
                key={expense.id}
                expense={expense}
                index={index}
                deletingId={deletingId}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ExpenseList;
