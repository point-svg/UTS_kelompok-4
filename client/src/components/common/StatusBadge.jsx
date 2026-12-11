import React from 'react';
import { getStatusVariant } from '../../utils/formatters';

const StatusBadge = ({ status, variant }) => {
  const resolvedVariant = variant || getStatusVariant(status);
  return <span className={`badge badge-${resolvedVariant}`}>{status}</span>;
};

export default StatusBadge;
