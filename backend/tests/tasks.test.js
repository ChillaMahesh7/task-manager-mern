const request = require('supertest');
const app = require('../src/app');
const db = require('./db');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const register = async (email) => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'User', email, password: 'password123' });
  return res.body.token;
};

const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe('Tasks API - authentication', () => {
  test('GET /api/tasks without token returns 401', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
  });

  test('POST /api/tasks without token returns 401', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'x' });
    expect(res.status).toBe(401);
  });
});

describe('Tasks API - CRUD', () => {
  let token;
  beforeEach(async () => {
    token = await register('a@example.com');
  });

  test('creates a task with defaults', async () => {
    const res = await request(app).post('/api/tasks').set(auth(token)).send({ title: 'Write tests' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: 'Write tests', status: 'todo', description: '' });
  });

  test('creates a task with all fields', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set(auth(token))
      .send({ title: 'Deploy', description: 'To prod', status: 'in-progress', dueDate: '2030-01-15' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('in-progress');
    expect(res.body.dueDate).toContain('2030-01-15');
  });

  test('lists tasks', async () => {
    await request(app).post('/api/tasks').set(auth(token)).send({ title: 'One' });
    await request(app).post('/api/tasks').set(auth(token)).send({ title: 'Two' });
    const res = await request(app).get('/api/tasks').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  test('gets a single task', async () => {
    const created = await request(app).post('/api/tasks').set(auth(token)).send({ title: 'One' });
    const res = await request(app).get(`/api/tasks/${created.body._id}`).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('One');
  });

  test('updates a task', async () => {
    const created = await request(app).post('/api/tasks').set(auth(token)).send({ title: 'Old' });
    const res = await request(app)
      .put(`/api/tasks/${created.body._id}`)
      .set(auth(token))
      .send({ title: 'New', status: 'done' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ title: 'New', status: 'done' });
  });

  test('clears the due date when sent empty', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .set(auth(token))
      .send({ title: 'Dated', dueDate: '2030-01-15' });
    const res = await request(app).put(`/api/tasks/${created.body._id}`).set(auth(token)).send({ dueDate: '' });
    expect(res.body.dueDate).toBeNull();
  });

  test('deletes a task', async () => {
    const created = await request(app).post('/api/tasks').set(auth(token)).send({ title: 'Bye' });
    const del = await request(app).delete(`/api/tasks/${created.body._id}`).set(auth(token));
    expect(del.status).toBe(200);
    const get = await request(app).get(`/api/tasks/${created.body._id}`).set(auth(token));
    expect(get.status).toBe(404);
  });

  test('returns 404 for an invalid id', async () => {
    const res = await request(app).get('/api/tasks/not-an-id').set(auth(token));
    expect(res.status).toBe(404);
  });
});

describe('Tasks API - validation errors', () => {
  let token;
  beforeEach(async () => {
    token = await register('a@example.com');
  });

  test('rejects a task without title', async () => {
    const res = await request(app).post('/api/tasks').set(auth(token)).send({ description: 'no title' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toContain('Title is required');
  });

  test('rejects invalid status', async () => {
    const res = await request(app).post('/api/tasks').set(auth(token)).send({ title: 'x', status: 'wrong' });
    expect(res.status).toBe(400);
  });

  test('rejects invalid due date', async () => {
    const res = await request(app).post('/api/tasks').set(auth(token)).send({ title: 'x', dueDate: 'abc' });
    expect(res.status).toBe(400);
  });

  test('rejects an update with an empty title', async () => {
    const created = await request(app).post('/api/tasks').set(auth(token)).send({ title: 'Valid' });
    const res = await request(app).put(`/api/tasks/${created.body._id}`).set(auth(token)).send({ title: '  ' });
    expect(res.status).toBe(400);
  });
});

describe('Tasks API - user isolation', () => {
  test('users only see and modify their own tasks', async () => {
    const tokenA = await register('a@example.com');
    const tokenB = await register('b@example.com');

    const taskA = await request(app).post('/api/tasks').set(auth(tokenA)).send({ title: 'A task' });
    await request(app).post('/api/tasks').set(auth(tokenB)).send({ title: 'B task' });

    const listB = await request(app).get('/api/tasks').set(auth(tokenB));
    expect(listB.body).toHaveLength(1);
    expect(listB.body[0].title).toBe('B task');

    const id = taskA.body._id;
    expect((await request(app).get(`/api/tasks/${id}`).set(auth(tokenB))).status).toBe(404);
    expect((await request(app).put(`/api/tasks/${id}`).set(auth(tokenB)).send({ title: 'hack' })).status).toBe(404);
    expect((await request(app).delete(`/api/tasks/${id}`).set(auth(tokenB))).status).toBe(404);

    const stillThere = await request(app).get(`/api/tasks/${id}`).set(auth(tokenA));
    expect(stillThere.body.title).toBe('A task');
  });
});
