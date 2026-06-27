import React from 'react';
import { 
  MdArrowUpward, 
  MdArrowDownward, 
  MdRemove, 
  MdCheckCircle, 
  MdPlayCircleFilled,
  MdHourglassEmpty 
} from 'react-icons/md';

export default function Badge({ type, value }) {
  if (type === 'priority') {
    let icon = <MdRemove />;
    let className = 'badge-priority-medium';
    
    if (value === 'High') {
      icon = <MdArrowUpward />;
      className = 'badge-priority-high';
    } else if (value === 'Low') {
      icon = <MdArrowDownward />;
      className = 'badge-priority-low';
    }

    return (
      <span className={`badge ${className}`}>
        {icon}
        {value}
      </span>
    );
  }

  if (type === 'status') {
    let icon = <MdHourglassEmpty />;
    let className = 'badge-status-pending';

    if (value === 'In Progress') {
      icon = <MdPlayCircleFilled />;
      className = 'badge-status-inprogress';
    } else if (value === 'Completed') {
      icon = <MdCheckCircle />;
      className = 'badge-status-completed';
    }

    return (
      <span className={`badge ${className}`}>
        {icon}
        {value}
      </span>
    );
  }

  return <span className="badge">{value}</span>;
}
