const STATUS_LABELS = { todo: 'To do', 'in-progress': 'In progress', done: 'Done' };

export default function TaskItem({ task, onEdit, onDelete }) {
  return (
    <li className="card task-item">
      <div className="task-main">
        <h3>{task.title}</h3>
        {task.description && <p>{task.description}</p>}
        <div className="task-meta">
          <span className={`badge badge-${task.status}`}>{STATUS_LABELS[task.status]}</span>
          {task.dueDate && (
            <span>Due {new Date(task.dueDate).toLocaleDateString(undefined, { timeZone: 'UTC' })}</span>
          )}
        </div>
      </div>
      <div className="actions">
        <button className="btn btn-ghost" onClick={() => onEdit(task)}>Edit</button>
        <button className="btn btn-danger" onClick={() => onDelete(task._id)}>Delete</button>
      </div>
    </li>
  );
}
