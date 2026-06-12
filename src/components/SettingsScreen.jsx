import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

const SettingsScreen = ({ expensesCount }) => {
  const { theme, toggleTheme } = useTheme();
  const { settings, updateSettings, toggleAll, permission } = useNotifications();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="card settings-card fade-in">
      <h2 className="charts-section-title settings-main-title">
        <span className="section-icon">⚙️</span>
        Preferences
      </h2>

      <div className="settings-list">
        {/* Appearance Section */}
        <div className="setting-item">
          <div className="setting-info">
            <span className="setting-icon">{theme === 'dark' ? '🌙' : '☀️'}</span>
            <div className="setting-text">
              <span className="setting-label">Appearance</span>
              <span className="setting-desc">Switch between light and dark modes</span>
            </div>
          </div>
          
          <button 
            className={`toggle-switch ${theme === 'light' ? 'active' : ''}`} 
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            <div className="switch-handle" />
          </button>
        </div>

        <div className="setting-divider" />

        {/* Reminders Section */}
        <div className="settings-group">
          <h3 className="settings-group-title">Reminders & Alerts</h3>
          
          <div className="setting-item">
            <div className="setting-info">
              <span className="setting-icon">🔔</span>
              <div className="setting-text">
                <span className="setting-label">Smart Notifications</span>
                <span className="setting-desc">Enable daily reminders and budget alerts</span>
              </div>
            </div>
            
            <button 
              className={`toggle-switch ${settings.enabled ? 'active' : ''}`} 
              onClick={() => toggleAll(!settings.enabled)}
              aria-label="Toggle all notifications"
            >
              <div className="switch-handle" />
            </button>
          </div>

          {settings.enabled && (
            <div className="nested-settings">
              <div className="setting-item small">
                <div className="setting-text">
                  <span className="setting-label">Daily Reminder</span>
                  <span className="setting-desc">Get a nudge to log your expenses</span>
                </div>
                <div className="setting-controls">
                  {settings.dailyReminderEnabled && (
                    <input 
                      type="time" 
                      className="time-picker"
                      value={settings.reminderTime}
                      onChange={(e) => updateSettings({ reminderTime: e.target.value })}
                    />
                  )}
                  <button 
                    className={`toggle-switch small ${settings.dailyReminderEnabled ? 'active' : ''}`} 
                    onClick={() => updateSettings({ dailyReminderEnabled: !settings.dailyReminderEnabled })}
                    aria-label="Toggle daily reminder"
                  >
                    <div className="switch-handle" />
                  </button>
                </div>
              </div>

              <div className="setting-item small">
                <div className="setting-text">
                  <span className="setting-label">Budget Exceeded Alert</span>
                  <span className="setting-desc">Notify when spending hits 100%</span>
                </div>
                <button 
                  className={`toggle-switch small ${settings.budgetAlerts ? 'active' : ''}`} 
                  onClick={() => updateSettings({ budgetAlerts: !settings.budgetAlerts })}
                  aria-label="Toggle budget alerts"
                >
                  <div className="switch-handle" />
                </button>
              </div>

              <div className="setting-item small">
                <div className="setting-text">
                  <span className="setting-label">Weekly Summary</span>
                  <span className="setting-desc">Summary every Sunday morning</span>
                </div>
                <button 
                  className={`toggle-switch small ${settings.weeklySummary ? 'active' : ''}`} 
                  onClick={() => updateSettings({ weeklySummary: !settings.weeklySummary })}
                  aria-label="Toggle weekly summary"
                >
                  <div className="switch-handle" />
                </button>
              </div>
            </div>
          )}
          
          {permission === 'denied' && (
            <p className="permission-warning">
              ⚠️ Notifications are blocked in your browser settings. Please enable them to receive alerts.
            </p>
          )}
        </div>

        <div className="setting-divider" />

        {/* App Info Section */}
        <div className="setting-item">
          <div className="setting-info">
            <span className="setting-icon">📊</span>
            <div className="setting-text">
              <span className="setting-label">App Statistics</span>
              <span className="setting-desc">You have tracked {expensesCount} expenses</span>
            </div>
          </div>
        </div>

        <div className="setting-divider" />

        <div className="setting-item">
          <div className="setting-info">
            <span className="setting-icon">✨</span>
            <div className="setting-text">
              <span className="setting-label">App Version</span>
              <span className="setting-desc">v1.3.0 - Pro Edition</span>
            </div>
          </div>
        </div>

        <div className="setting-divider" />

        {/* Account Section */}
        <div className="setting-item">
          <div className="setting-info">
            <span className="setting-icon">👤</span>
            <div className="setting-text">
              <span className="setting-label">Account</span>
              <span className="setting-desc">{user?.email || 'Not signed in'}</span>
            </div>
          </div>
        </div>

        <button
          className="auth-signout-btn"
          onClick={handleSignOut}
          id="btn-signout"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Sign Out
        </button>
      </div>

      <style>{`
        .settings-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .settings-group {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
          margin: 0.5rem 0;
        }
        .settings-group-title {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--accent);
          margin-bottom: 0.5rem;
        }
        .setting-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.6rem 0;
        }
        .setting-item.small {
          padding: 0.4rem 0;
        }
        .nested-settings {
          margin-left: 3.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          padding: 0.8rem 1rem;
          background: var(--bg-glass);
          border-radius: var(--radius-sm);
          border: 1px solid var(--border);
        }
        .setting-info {
          display: flex;
          align-items: center;
          gap: 1.2rem;
        }
        .setting-icon {
          font-size: 1.4rem;
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-input);
          border-radius: 12px;
          border: 1px solid var(--border);
        }
        .setting-text {
          display: flex;
          flex-direction: column;
          gap: 0.1rem;
        }
        .setting-label {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .setting-desc {
          font-size: 0.75rem;
          color: var(--text-secondary);
          line-height: 1.4;
          opacity: 0.85;
        }
        .setting-divider {
          height: 1px;
          background: var(--border);
          width: 100%;
          opacity: 0.5;
        }

        /* Toggle Switch */
        .toggle-switch {
          width: 48px;
          height: 26px;
          background: var(--bg-input);
          border: 1.5px solid var(--border);
          border-radius: 100px;
          position: relative;
          cursor: pointer;
          transition: all 0.3s ease;
          flex-shrink: 0;
        }
        .toggle-switch.small {
          width: 40px;
          height: 22px;
        }
        .toggle-switch.active {
          background: var(--accent);
          border-color: var(--accent);
          box-shadow: 0 0 12px var(--accent-glow);
        }
        .switch-handle {
          width: 18px;
          height: 18px;
          background: white;
          border-radius: 50%;
          position: absolute;
          top: 2.5px;
          left: 2.5px;
          transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .toggle-switch.small .switch-handle {
          width: 14px;
          height: 14px;
          top: 2.5px;
          left: 2.5px;
        }
        .toggle-switch.active .switch-handle {
          transform: translateX(22px);
        }
        .toggle-switch.small.active .switch-handle {
          transform: translateX(18px);
        }

        .setting-controls {
          display: flex;
          align-items: center;
          gap: 0.8rem;
        }

        /* Inputs */
        .time-picker {
          background: var(--bg-input);
          border: 1px solid var(--border);
          border-radius: 8px;
          color: var(--text-primary);
          padding: 0.45rem 0.75rem;
          font-family: inherit;
          font-weight: 700;
          font-size: 0.9rem;
          outline: none;
          transition: all 0.2s ease;
          appearance: none;
        }
        .time-picker:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 3px var(--accent-glow);
        }

        /* Fix for the clock icon transparency/visibility */
        .time-picker::-webkit-calendar-picker-indicator {
          filter: invert(0.8) sepia(1) saturate(5) hue-rotate(175deg); /* Match accent color or white */
          cursor: pointer;
          opacity: 0.9;
        }

        .settings-checkbox {
          width: 22px;
          height: 22px;
          accent-color: var(--accent);
          cursor: pointer;
          border-radius: 6px;
        }

        .permission-warning {
          font-size: 0.75rem;
          color: var(--danger);
          font-weight: 600;
          margin-top: 0.5rem;
          background: var(--danger-soft);
          padding: 0.6rem 0.8rem;
          border-radius: 8px;
        }

        @media (max-width: 560px) {
          .settings-main-title {
            display: none; /* Already shown by App.jsx screen-title */
          }
          .nested-settings {
            margin-left: 0.5rem;
            padding: 0.8rem;
          }
          .setting-icon {
            width: 36px;
            height: 36px;
            font-size: 1.2rem;
          }
          .setting-info {
            gap: 0.8rem;
          }
          .setting-label {
            font-size: 0.88rem;
          }
          .setting-item {
            padding: 0.5rem 0;
          }
        }
      `}</style>
    </div>
  );
};

export default SettingsScreen;
