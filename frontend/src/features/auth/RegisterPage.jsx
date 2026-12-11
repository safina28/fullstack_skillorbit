import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { apiErrorMessage } from '../../services/api';
import { Field } from './LoginPage';

export function RegisterPage() {
  const { register } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', college: '', course: '', semester: '1' }); const [error, setError] = useState(''); const [isSubmitting, setIsSubmitting] = useState(false);
  const change = (key) => (value) => setForm({ ...form, [key]: value });
  const submit = async (event) => { event.preventDefault(); setError(''); setIsSubmitting(true); try { await register(form); navigate(location.state?.from?.pathname ?? '/dashboard', { replace: true }); } catch (err) { setError(apiErrorMessage(err)); } finally { setIsSubmitting(false); } };
  return <><div className="auth-heading auth-heading-register"><p className="auth-eyebrow">START YOUR JOURNEY</p><h1>Build your learning orbit.</h1><p>Create your profile, then let the right opportunities find you.</p></div><form onSubmit={submit} className="auth-form auth-register-form"><div className="auth-fields-grid"><Field label="Full name" value={form.name} onChange={change('name')} /><Field label="Email address" type="email" value={form.email} onChange={change('email')} /></div><Field label="Password" type="password" value={form.password} onChange={change('password')} /><p className="auth-field-hint">At least 8 characters, including a letter and a number.</p><div className="auth-fields-grid"><Field label="College" value={form.college} onChange={change('college')} /><Field label="Course" value={form.course} onChange={change('course')} /></div><Field label="Semester" type="number" min="1" max="12" value={form.semester} onChange={change('semester')} />{error && <p role="alert" className="auth-error">{error}</p>}<button disabled={isSubmitting} className="auth-submit">{isSubmitting ? 'Creating your account…' : 'Create my account'}<span>→</span></button></form><p className="auth-switch">Already registered? <Link to="/login">Sign in instead</Link></p></>;
}
