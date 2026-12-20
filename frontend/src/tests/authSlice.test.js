import { configureStore } from '@reduxjs/toolkit';
import authReducer, { loginUser, registerUser, logout } from '../features/auth/authSlice';
import tasksReducer, { fetchTasks, createTask, deleteTask } from '../features/tasks/tasksSlice';
import api from '../api/axios';

vi.mock('../api/axios', () => ({
  default: { post: vi.fn(), get: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const makeStore = () => configureStore({ reducer: { auth: authReducer, tasks: tasksReducer } });

describe('authSlice', () => {
  beforeEach(() => vi.clearAllMocks());

  it('stores token and user on successful login', async () => {
    api.post.mockResolvedValue({ data: { token: 'abc', user: { id: '1', name: 'Ann', email: 'a@b.com' } } });
    const store = makeStore();
    await store.dispatch(loginUser({ email: 'a@b.com', password: 'secret1' }));
    expect(store.getState().auth.token).toBe('abc');
    expect(localStorage.getItem('token')).toBe('abc');
  });

  it('stores the server error message on failed login', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'Invalid email or password' } } });
    const store = makeStore();
    await store.dispatch(loginUser({ email: 'a@b.com', password: 'bad' }));
    expect(store.getState().auth.error).toBe('Invalid email or password');
    expect(store.getState().auth.token).toBeNull();
  });

  it('joins validation errors from register', async () => {
    api.post.mockRejectedValue({ response: { data: { errors: ['Email is invalid', 'Name is required'] } } });
    const store = makeStore();
    await store.dispatch(registerUser({}));
    expect(store.getState().auth.error).toBe('Email is invalid. Name is required');
  });

  it('logout clears auth state, storage and tasks', async () => {
    api.post.mockResolvedValue({ data: { token: 'abc', user: { id: '1', name: 'Ann' } } });
    api.get.mockResolvedValue({ data: [{ _id: 't1', title: 'x' }] });
    const store = makeStore();
    await store.dispatch(loginUser({ email: 'a@b.com', password: 'secret1' }));
    await store.dispatch(fetchTasks());
    expect(store.getState().tasks.items).toHaveLength(1);

    store.dispatch(logout());
    expect(store.getState().auth.token).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
    expect(store.getState().tasks.items).toHaveLength(0);
  });
});

describe('tasksSlice', () => {
  beforeEach(() => vi.clearAllMocks());

  it('adds a created task and removes a deleted one', async () => {
    api.post.mockResolvedValue({ data: { _id: 't1', title: 'New' } });
    api.delete.mockResolvedValue({});
    const store = makeStore();
    await store.dispatch(createTask({ title: 'New' }));
    expect(store.getState().tasks.items).toHaveLength(1);
    await store.dispatch(deleteTask('t1'));
    expect(store.getState().tasks.items).toHaveLength(0);
  });

  it('records an error when fetching fails', async () => {
    api.get.mockRejectedValue({ response: { data: { message: 'Not authorized' } } });
    const store = makeStore();
    await store.dispatch(fetchTasks());
    expect(store.getState().tasks.error).toBe('Not authorized');
  });
});
