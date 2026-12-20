import { useState } from 'react';
import FormInput from './FormInput';
import { validateTask } from '../utils/validators';

const empty = { title: '', description: '', status: 'todo', dueDate: '' };

const toFormValues = (task) =>
  task
    ? {
        title: task.title,
        description: task.description || '',
        status: task.status,
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      }
    : empty;

export default function TaskForm({ task, onSubmit, onCancel, submitting = false }) {
  const [values, setValues] = useState(toFormValues(task));
  const [errors, setErrors] = useState({});

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validateTask(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    const ok = await onSubmit({ ...values, title: values.title.trim() });
    if (ok !== false && !task) setValues(empty);
  };

  return (
    <form className="card task-form" onSubmit={handleSubmit} noValidate>
      <h2>{task ? 'Edit task' : 'New task'}</h2>
      <FormInput label="Title" id="title" value={values.title} onChange={handleChange} error={errors.title} />
      <FormInput
        label="Description"
        id="description"
        as="textarea"
        rows="3"
        value={values.description}
        onChange={handleChange}
        error={errors.description}
      />
      <div className="row">
        <FormInput label="Status" id="status" as="select" value={values.status} onChange={handleChange}>
          <option value="todo">To do</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </FormInput>
        <FormInput label="Due date" id="dueDate" type="date" value={values.dueDate} onChange={handleChange} />
      </div>
      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {task ? 'Save changes' : 'Add task'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
