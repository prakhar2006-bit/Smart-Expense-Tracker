import { useState, useRef, useEffect } from 'react';
import { exportToPDF, exportToExcel } from '../utils/exportUtils';
import { useTheme } from '../context/ThemeContext';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Sector,
  Label,
} from 'recharts';

const COLORS = [
  '#7c6aff',
  '#38d9a9',
  '#ffc078',
  '#ff6b6b',
  '#74c0fc',
  '#f783ac',
  '#a9e34b',
];

const CATEGORY_ICONS = {
  Food: '🍔',
  Transport: '🚗',
  Shopping: '🛒',
  Bills: '📄',
  Entertainment: '🎬',
  Health: '💊',
  Other: '📦',
};

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const renderActiveShape = (props) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, cornerRadius } = props;
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 8} // scales the slice slightly up
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        cornerRadius={cornerRadius}
      />
    </g>
  );
};

function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const data = payload[0];
    const categoryName = data.name || data.payload?.name;
    return (
      <div 
        className="chart-tooltip" 
        key={categoryName} // Forces React to re-mount the DOM node so CSS animation re-runs per slice
      >
        <p className="tooltip-label">{categoryName}</p>
        <p className="tooltip-value">₹{data.value?.toFixed(2)}</p>
      </div>
    );
  }
  return null;
}

function Charts({ expenses }) {
  const { theme } = useTheme();
  const [showExportMenu, setShowExportMenu] = useState(false);
  const menuRef = useRef(null);

  // Dynamic colors for charts based on theme
  const labelColor = theme === 'light' ? '#444466' : '#8888a8';
  const centerValueColor = theme === 'light' ? '#1A1A2E' : '#eaeaf4';
  const gridColor = theme === 'light' ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)';
  const tickColor = theme === 'light' ? '#555577' : '#a0a0b0';

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [activeIndex, setActiveIndex] = useState(null);

  // --- Category Pie Data ---
  let totalExpenses = 0;
  const categoryData = expenses.reduce((acc, exp) => {
    totalExpenses += exp.amount;
    const existing = acc.find((item) => item.name === exp.category);
    if (existing) {
      existing.value += exp.amount;
    } else {
      acc.push({
        name: exp.category,
        value: exp.amount,
        icon: CATEGORY_ICONS[exp.category] || '📦',
      });
    }
    return acc;
  }, []);

  // --- Monthly Bar Data ---
  const monthlyData = expenses.reduce((acc, exp) => {
    const parsed = new Date(exp.date);
    const monthIdx = parsed.getMonth();
    const year = parsed.getFullYear();
    const key = `${year}-${monthIdx}`;
    const existing = acc.find((item) => item.key === key);
    if (existing) {
      existing.amount += exp.amount;
    } else {
      acc.push({
        key,
        name: `${MONTHS[monthIdx]} ${year}`,
        amount: exp.amount,
        sortKey: year * 100 + monthIdx,
      });
    }
    return acc;
  }, []);
  monthlyData.sort((a, b) => a.sortKey - b.sortKey);

  const handleExport = (format) => {
    try {
      if (format === 'pdf') {
        exportToPDF(expenses);
      } else {
        exportToExcel(expenses);
      }
    } catch (err) {
      console.error(`Error in handleExport(${format}):`, err);
    }
    setShowExportMenu(false);
  };

  const renderCustomizedLabel = (props) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, fill, payload, value } = props;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) + 16;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    const isRightHalf = Math.cos(-midAngle * RADIAN) >= 0;

    return (
      <text
        x={x}
        y={y}
        fill={fill}
        textAnchor={isRightHalf ? 'start' : 'end'}
        dominantBaseline="central"
        style={{ fontSize: '0.72rem', transition: 'all 0.3s ease' }}
      >
        <tspan x={x} dy="-0.6em" style={{ fontWeight: 600, fill: labelColor }}>{payload.name}</tspan>
        <tspan x={x} dy="1.4em" style={{ fontWeight: 800, fontSize: '0.8rem', fill: centerValueColor }}>₹{value.toFixed(0)}</tspan>
      </text>
    );
  };

  const renderCenterLabel = (props) => {
    const { value, viewBox } = props;
    if (!viewBox || (viewBox.width === 0 && viewBox.cx === undefined)) return null;
    const cx = viewBox.cx !== undefined ? viewBox.cx : (viewBox.x + viewBox.width / 2);
    const cy = viewBox.cy !== undefined ? viewBox.cy : (viewBox.y + viewBox.height / 2);
    if (isNaN(cx) || isNaN(cy) || cx === 0) return null;

    return (
      <g style={{ pointerEvents: 'none' }}>
        <text
          x={cx}
          y={cy - 12}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={labelColor}
          style={{ 
            fontSize: '0.72rem', 
            fontWeight: 600, 
            textTransform: 'uppercase', 
            letterSpacing: '0.08em'
          }}
        >
          Total
        </text>
        <text
          x={cx}
          y={cy + 18}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={centerValueColor}
          style={{ 
            fontSize: '1.6rem', 
            fontWeight: 800, 
            letterSpacing: '-0.02em'
          }}
        >
          ₹{value.toFixed(0)}
        </text>
      </g>
    );
  };

  if (expenses.length === 0) {
    return (
      <section className="charts-section">
        <h2 className="charts-section-title">
          <span className="section-icon">📈</span>
          Analytics
        </h2>
        <div className="charts-empty">
          <p>Add expenses to see your spending analytics ✨</p>
        </div>
      </section>
    );
  }

  return (
    <section className="charts-section">
      <header className="section-header-row">
        <h2 className="charts-section-title">
          <span className="section-icon">📈</span>
          Analytics
        </h2>
        
        <div className="export-container" ref={menuRef}>
          <button 
            className="export-btn" 
            onClick={() => setShowExportMenu(!showExportMenu)}
            aria-haspopup="true"
            aria-expanded={showExportMenu}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export
          </button>

          {showExportMenu && (
            <div className="export-dropdown glass-effect">
              <button onClick={() => handleExport('pdf')}>
                <span className="dropdown-icon">📄</span> Export PDF
              </button>
              <button onClick={() => handleExport('excel')}>
                <span className="dropdown-icon">📊</span> Export Excel
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="charts-grid">
        <div className="card chart-card">
          <h3>Category Breakdown</h3>
          <div className="chart-container" style={{ position: 'relative' }}>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  cornerRadius={4}
                  activeIndex={activeIndex}
                  activeShape={renderActiveShape}
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  isAnimationActive={true}
                >
                  <Label 
                    content={(props) => renderCenterLabel({ ...props, value: totalExpenses })} 
                    position="center" 
                  />
                  {categoryData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      style={{ transition: 'all 0.3s ease', cursor: 'pointer' }}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={false}
                />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: centerValueColor, fontSize: '0.82rem' }}>
                      {CATEGORY_ICONS[value] || ''} {value}
                    </span>
                  )}
                  iconType="circle"
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card chart-card">
          <h3>Monthly Spending</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyData} barSize={32}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={gridColor}
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: tickColor, fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                  dy={10}
                />
                <YAxis
                  tick={{ fill: tickColor, fontSize: 12, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                  dx={-10}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: theme === 'light' ? 'rgba(0, 0, 0, 0.03)' : 'rgba(255, 255, 255, 0.03)' }} />
                <Bar
                  dataKey="amount"
                  name="Spent"
                  fill="url(#barGradient)"
                  activeBar={{ fill: 'url(#barHoverGradient)', filter: 'drop-shadow(0px 0px 8px rgba(0, 242, 254, 0.4))' }}
                  radius={[6, 6, 0, 0]}
                />
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00f2fe" />
                    <stop offset="100%" stopColor="#4facfe" />
                  </linearGradient>
                  
                  <linearGradient id="barHoverGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#66f4ff" />
                    <stop offset="100%" stopColor="#5bc2ff" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Charts;
