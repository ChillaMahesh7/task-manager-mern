import { validateLogin, validateRegister, validateTask } from '../utils/validators';

describe('validators', () => {
  it('validateLogin flags empty fields', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Email is required',
      password: 'Password is required',
    });
  });

  it('validateLogin flags bad email', () => {
    expect(validateLogin({ email: 'nope', password: 'x' }).email).toMatch(/valid email/);
  });

  it('validateRegister enforces name and password length', () => {
    const errors = validateRegister({ name: '', email: 'a@b.com', password: '123' });
    expect(errors.name).toBe('Name is required');
    expect(errors.password).toMatch(/at least 6/);
  });

  it('validateRegister passes valid data', () => {
    expect(validateRegister({ name: 'Ann', email: 'a@b.com', password: 'secret1' })).toEqual({});
  });

  it('validateTask requires a title', () => {
    expect(validateTask({ title: '  ', description: '' }).title).toBe('Title is required');
  });

  it('validateTask limits description length', () => {
    expect(validateTask({ title: 'ok', description: 'x'.repeat(501) }).description).toBeDefined();
  });
});
