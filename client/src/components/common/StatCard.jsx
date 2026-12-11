import React from 'react';

const StatCard = ({ label, value, subtext, icon: Icon, tone = 'primary' }) => {
  return (
    <article className="stat-card">
      <div style={{ minWidth: 0 }}>
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
        {subtext && <p className="stat-sub">{subtext}</p>}
      </div>
      {Icon && (
        <div className={`stat-icon stat-icon-${tone}`}>
          <Icon size={20} />
        </div>
      )}
    </article>
  );
};

export default StatCard;
