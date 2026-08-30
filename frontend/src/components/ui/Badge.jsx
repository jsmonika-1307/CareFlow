import React from 'react';

export const Badge = ({ children, variant = 'info', icon }) => {
  return (
    <span className={`badge badge-${variant}`}>
      {icon && <span className="badge-icon">{icon}</span>}
      {children}
    </span>
  );
};

export const ConfidenceBadge = ({ confidence, negated }) => {
  let variant = 'success';
  let label = 'HIGH CONFIDENCE';
  let score = `${Math.round(confidence * 100)}%`;

  if (negated) {
    variant = 'info';
    label = `DENIED (${score})`;
  } else if (confidence >= 0.75) {
    variant = 'success';
    label = `HIGH (${score})`;
  } else if (confidence >= 0.50) {
    variant = 'warning';
    label = `NEEDS REVIEW (${score})`;
  } else {
    variant = 'danger';
    label = `LOW CONFIDENCE (${score})`;
  }

  return (
    <Badge variant={variant}>
      {label}
    </Badge>
  );
};

export const CaseStatusBadge = ({ status }) => {
  if (status === 'verified') {
    return <Badge variant="success">Verified Patient Story</Badge>;
  } else if (status === 'in_review') {
    return <Badge variant="warning">In Review</Badge>;
  }
  return <Badge variant="info">Draft</Badge>;
};
