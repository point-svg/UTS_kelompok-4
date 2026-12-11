import React from 'react';
import { Inbox } from 'lucide-react';

const EmptyState = ({
  title = 'Belum Ada Data',
  description = 'Data belum tersedia atau tidak sesuai dengan filter pencarian Anda.',
  icon: Icon = Inbox,
  action,
}) => {
  return (
    <div className="state-box">
      <div className="state-icon">
        <Icon size={22} />
      </div>
      <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{title}</h3>
      <p className="text-muted" style={{ fontSize: '0.875rem', maxWidth: 420 }}>
        {description}
      </p>
      {action && <div style={{ marginTop: '0.4rem' }}>{action}</div>}
    </div>
  );
};

export default EmptyState;
