const { validateRegister, validateLogin, validateTask } = require('../src/utils/validators');
const generateToken = require('../src/utils/generateToken');
const jwt = require('jsonwebtoken');

describe('validators (unit)', () => {
  test('validateRegister accepts valid data', () => {
    expect(validateRegister({ name: 'Ann', email: 'ann@test.com', password: 'secret1' })).toEqual([]);
  });

  test('validateRegister reports every problem', () => {
    const errors = validateRegister({ name: '', email: 'bad', password: '123' });
    expect(errors).toEqual(
      expect.arrayContaining([
        'Name is required',
        'Email is invalid',
        'Password must be at least 6 characters',
      ])
    );
  });

  test('validateLogin requires email and password', () => {
    expect(validateLogin({})).toEqual(['Email is required', 'Password is required']);
  });

  test('validateTask requires a title on create', () => {
    expect(validateTask({})).toContain('Title is required');
  });

  test('validateTask rejects bad status and date', () => {
    const errors = validateTask({ title: 'x', status: 'nope', dueDate: 'not-a-date' });
    expect(errors).toEqual(expect.arrayContaining([expect.stringMatching(/Status must be/), 'Due date is invalid']));
  });

  test('validateTask partial mode ignores missing title', () => {
    expect(validateTask({ status: 'done' }, true)).toEqual([]);
  });
});

describe('generateToken (unit)', () => {
  test('creates a JWT containing the user id', () => {
    const decoded = jwt.verify(generateToken('abc123'), process.env.JWT_SECRET);
    expect(decoded.id).toBe('abc123');
  });
});
