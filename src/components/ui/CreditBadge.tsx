import './CreditBadge.css';

interface CreditBadgeProps {
  cost: number;
  /** Optional suffix, e.g. "/ email" or "/ influencer" */
  per?: string;
  className?: string;
}

export function CreditBadge({ cost, per, className = '' }: CreditBadgeProps) {
  return (
    <span className={`credit-badge ${className}`}>
      <i className="fas fa-bolt credit-badge__icon" />
      {cost}{per && <span className="credit-badge__per">{per}</span>}
    </span>
  );
}
