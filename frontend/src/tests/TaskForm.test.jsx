import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskForm from '../components/TaskForm';

describe('TaskForm', () => {
  it('shows a validation error and does not submit without a title', async () => {
    const onSubmit = vi.fn();
    render(<TaskForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: /add task/i }));
    expect(screen.getByText('Title is required')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid values', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(<TaskForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText('Title'), 'Write docs');
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'in-progress');
    await userEvent.click(screen.getByRole('button', { name: /add task/i }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Write docs', status: 'in-progress' })
    );
  });

  it('pre-fills values when editing and can cancel', async () => {
    const onCancel = vi.fn();
    const task = { _id: '1', title: 'Existing', description: 'Desc', status: 'done', dueDate: '2030-01-15T00:00:00.000Z' };
    render(<TaskForm task={task} onSubmit={vi.fn()} onCancel={onCancel} />);
    expect(screen.getByLabelText('Title')).toHaveValue('Existing');
    expect(screen.getByLabelText('Due date')).toHaveValue('2030-01-15');
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalled();
  });
});
