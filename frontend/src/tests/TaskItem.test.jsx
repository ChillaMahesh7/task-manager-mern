import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskItem from '../components/TaskItem';
import TaskList from '../components/TaskList';

const task = { _id: 't1', title: 'Deploy app', description: 'To staging', status: 'in-progress', dueDate: '2030-01-15T00:00:00.000Z' };

describe('TaskItem', () => {
  it('renders task details', () => {
    render(<ul><TaskItem task={task} onEdit={vi.fn()} onDelete={vi.fn()} /></ul>);
    expect(screen.getByText('Deploy app')).toBeInTheDocument();
    expect(screen.getByText('To staging')).toBeInTheDocument();
    expect(screen.getByText('In progress')).toBeInTheDocument();
  });

  it('calls onEdit and onDelete', async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(<ul><TaskItem task={task} onEdit={onEdit} onDelete={onDelete} /></ul>);
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onEdit).toHaveBeenCalledWith(task);
    expect(onDelete).toHaveBeenCalledWith('t1');
  });
});

describe('TaskList', () => {
  it('shows an empty state', () => {
    render(<TaskList tasks={[]} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
  });

  it('renders every task', () => {
    const tasks = [task, { ...task, _id: 't2', title: 'Second' }];
    render(<TaskList tasks={tasks} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});
