const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateLogin = ({ email, password }) => {
  const errors = {};
  if (!email?.trim()) errors.email = 'Email is required';
  else if (!EMAIL_REGEX.test(email.trim())) errors.email = 'Enter a valid email address';
  if (!password) errors.password = 'Password is required';
  return errors;
};

export const validateRegister = ({ name, email, password }) => {
  const errors = validateLogin({ email, password });
  if (!name?.trim()) errors.name = 'Name is required';
  else if (name.trim().length > 50) errors.name = 'Name must be 50 characters or fewer';
  if (password && password.length < 6) errors.password = 'Password must be at least 6 characters';
  return errors;
};

export const validateTask = ({ title, description }) => {
  const errors = {};
  if (!title?.trim()) errors.title = 'Title is required';
  else if (title.trim().length > 100) errors.title = 'Title must be 100 characters or fewer';
  if (description && description.length > 500) errors.description = 'Description must be 500 characters or fewer';
  return errors;
};
