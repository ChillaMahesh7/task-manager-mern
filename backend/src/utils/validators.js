const STATUSES = ['todo', 'in-progress', 'done'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isBlank = (v) => typeof v !== 'string' || v.trim() === '';

const validateRegister = ({ name, email, password } = {}) => {
  const errors = [];
  if (isBlank(name)) errors.push('Name is required');
  else if (name.trim().length > 50) errors.push('Name must be at most 50 characters');
  if (isBlank(email)) errors.push('Email is required');
  else if (!EMAIL_REGEX.test(email.trim())) errors.push('Email is invalid');
  if (typeof password !== 'string' || password === '') errors.push('Password is required');
  else if (password.length < 6) errors.push('Password must be at least 6 characters');
  return errors;
};

const validateLogin = ({ email, password } = {}) => {
  const errors = [];
  if (isBlank(email)) errors.push('Email is required');
  if (typeof password !== 'string' || password === '') errors.push('Password is required');
  return errors;
};

// partial = true for updates: only validate the fields that are present
const validateTask = (body = {}, partial = false) => {
  const errors = [];
  const { title, description, status, dueDate } = body;

  if (!partial || title !== undefined) {
    if (isBlank(title)) errors.push('Title is required');
    else if (title.trim().length > 100) errors.push('Title must be at most 100 characters');
  }
  if (description !== undefined && description !== null) {
    if (typeof description !== 'string') errors.push('Description must be text');
    else if (description.length > 500) errors.push('Description must be at most 500 characters');
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${STATUSES.join(', ')}`);
  }
  if (dueDate !== undefined && dueDate !== null && dueDate !== '') {
    if (Number.isNaN(new Date(dueDate).getTime())) errors.push('Due date is invalid');
  }
  return errors;
};

module.exports = { validateRegister, validateLogin, validateTask, STATUSES };
