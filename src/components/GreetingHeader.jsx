import { useState, useEffect } from 'react';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return { text: 'Good Morning', emoji: '☀️', bg: 'morning' };
  if (hour >= 12 && hour < 17) return { text: 'Good Afternoon', emoji: '🌤️', bg: 'afternoon' };
  if (hour >= 17 && hour < 21) return { text: 'Good Evening', emoji: '🌅', bg: 'evening' };
  return { text: 'Good Night', emoji: '🌙', bg: 'night' };
}

function formatDate() {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function GreetingHeader({ userName = 'User' }) {
  const [greeting, setGreeting] = useState(getGreeting);
  const [dateStr, setDateStr] = useState(formatDate);

  // Update greeting every minute in case the time-of-day boundary crosses
  useEffect(() => {
    const id = setInterval(() => {
      setGreeting(getGreeting());
      setDateStr(formatDate());
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className={`greeting-header greeting-${greeting.bg}`}>
      <div className="greeting-left">
        <span className="greeting-wave">👋</span>
        <div>
          <h2 className="greeting-text">
            {greeting.text}, <span className="greeting-name">{userName}</span>
          </h2>
          <p className="greeting-date">{dateStr}</p>
        </div>
      </div>
      <span className="greeting-emoji">{greeting.emoji}</span>
    </div>
  );
}

export default GreetingHeader;
