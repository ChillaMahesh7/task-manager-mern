import TaskItem from './TaskItem';

export default function TaskList({ tasks, onEdit, onDelete }) {
  if (!tasks.length) {
    return <p className="empty">No tasks yet. Add your first task using the form.</p>;
  }
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem key={task._id} task={task} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </ul>
  );
}
