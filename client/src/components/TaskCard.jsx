import React from 'react';
import Badge from './Badge';
import { MdEdit, MdDelete, MdCalendarToday, MdAccessTime } from 'react-icons/md';

export default function TaskCard({ task, onEdit, onDelete }) {
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="task-card">
      <div className="task-card-header">
        <h4 className="task-card-title">{task.title}</h4>
      </div>
      
      <p className="task-card-desc">{task.description}</p>
      
      <div className="task-card-meta">
        <Badge type="priority" value={task.priority} />
        <Badge type="status" value={task.status} />
        
        <div className="task-date" title="Due Date">
          <MdCalendarToday />
          <span>Due: {formatDate(task.dueDate)}</span>
        </div>
        
        <div className="task-date" title="Created Date">
          <MdAccessTime />
          <span>Created: {formatDate(task.createdAt)}</span>
        </div>
      </div>
      
      <div className="task-card-actions">
        <button 
          className="btn-icon btn-icon-edit" 
          onClick={() => onEdit(task)} 
          title="Edit Task"
          aria-label={`Edit task ${task.title}`}
        >
          <MdEdit />
        </button>
        <button 
          className="btn-icon btn-icon-delete" 
          onClick={() => onDelete(task._id)} 
          title="Delete Task"
          aria-label={`Delete task ${task.title}`}
        >
          <MdDelete />
        </button>
      </div>
    </div>
  );
}
