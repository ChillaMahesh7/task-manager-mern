import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTasks, createTask, updateTask, deleteTask, clearTasksError } from '../features/tasks/tasksSlice';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';
import Alert from '../components/Alert';

export default function Dashboard() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((s) => s.tasks);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const handleCreate = async (data) => {
    const res = await dispatch(createTask(data));
    return !res.error;
  };

  const handleUpdate = async (data) => {
    const res = await dispatch(updateTask({ id: editing._id, data }));
    if (!res.error) setEditing(null);
    return !res.error;
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this task?')) dispatch(deleteTask(id));
  };

  return (
    <div className="dashboard">
      <section>
        {editing ? (
          <TaskForm key={editing._id} task={editing} onSubmit={handleUpdate} onCancel={() => setEditing(null)} />
        ) : (
          <TaskForm key="new" onSubmit={handleCreate} />
        )}
      </section>
      <section>
        <h2>Your tasks</h2>
        <Alert message={error} />
        {error && <button className="btn btn-ghost" onClick={() => dispatch(clearTasksError())}>Dismiss</button>}
        {loading ? <p className="empty">Loading tasks…</p> : <TaskList tasks={items} onEdit={setEditing} onDelete={handleDelete} />}
      </section>
    </div>
  );
}
