import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearAuthError } from '../features/auth/authSlice';
import FormInput from '../components/FormInput';
import Alert from '../components/Alert';
import { validateRegister } from '../utils/validators';

export default function Register() {
  const dispatch = useDispatch();
  const { token, loading, error } = useSelector((s) => s.auth);
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  if (token) return <Navigate to="/" replace />;

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validateRegister(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    dispatch(registerUser({ ...values, name: values.name.trim(), email: values.email.trim() }));
  };

  return (
    <form className="card auth-form" onSubmit={handleSubmit} noValidate>
      <h1>Create account</h1>
      <Alert message={error} />
      <FormInput label="Name" id="name" value={values.name} onChange={handleChange} error={errors.name} autoComplete="name" />
      <FormInput label="Email" id="email" type="email" value={values.email} onChange={handleChange} error={errors.email} autoComplete="email" />
      <FormInput label="Password" id="password" type="password" value={values.password} onChange={handleChange} error={errors.password} autoComplete="new-password" />
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Creating account…' : 'Sign up'}
      </button>
      <p className="auth-switch">
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </form>
  );
}
