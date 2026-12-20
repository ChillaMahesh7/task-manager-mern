import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearAuthError } from '../features/auth/authSlice';
import FormInput from '../components/FormInput';
import Alert from '../components/Alert';
import { validateLogin } from '../utils/validators';

export default function Login() {
  const dispatch = useDispatch();
  const { token, loading, error } = useSelector((s) => s.auth);
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  if (token) return <Navigate to="/" replace />;

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    dispatch(loginUser({ ...values, email: values.email.trim() }));
  };

  return (
    <form className="card auth-form" onSubmit={handleSubmit} noValidate>
      <h1>Log in</h1>
      <Alert message={error} />
      <FormInput label="Email" id="email" type="email" value={values.email} onChange={handleChange} error={errors.email} autoComplete="email" />
      <FormInput label="Password" id="password" type="password" value={values.password} onChange={handleChange} error={errors.password} autoComplete="current-password" />
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Logging in…' : 'Log in'}
      </button>
      <p className="auth-switch">
        New here? <Link to="/register">Create an account</Link>
      </p>
    </form>
  );
}
