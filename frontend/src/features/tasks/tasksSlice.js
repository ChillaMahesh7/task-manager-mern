import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import getErrorMessage from '../../utils/getErrorMessage';
import { logout } from '../auth/authSlice';

const makeThunk = (type, request) =>
  createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      return await request(arg);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  });

export const fetchTasks = makeThunk('tasks/fetch', async () => (await api.get('/tasks')).data);
export const createTask = makeThunk('tasks/create', async (data) => (await api.post('/tasks', data)).data);
export const updateTask = makeThunk('tasks/update', async ({ id, data }) => (await api.put(`/tasks/${id}`, data)).data);
export const deleteTask = makeThunk('tasks/delete', async (id) => {
  await api.delete(`/tasks/${id}`);
  return id;
});

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: { items: [], loading: false, error: null },
  reducers: {
    clearTasksError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const i = state.items.findIndex((t) => t._id === action.payload._id);
        if (i !== -1) state.items[i] = action.payload;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t._id !== action.payload);
      })
      .addCase(logout, (state) => {
        state.items = [];
        state.error = null;
      })
      .addMatcher(
        (a) => a.type.startsWith('tasks/') && a.type.endsWith('/rejected'),
        (state, action) => {
          state.loading = false;
          state.error = action.payload || 'Something went wrong';
        }
      );
  },
});

export const { clearTasksError } = tasksSlice.actions;
export default tasksSlice.reducer;
