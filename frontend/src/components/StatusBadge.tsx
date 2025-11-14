import { statusColor } from '../utils/format';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const color = statusColor(status);
  return (
    <span className="badge" style={{ backgroundColor: `${color}1a`, color }}>
      {status.toLowerCase()}
    </span>
  );
};


