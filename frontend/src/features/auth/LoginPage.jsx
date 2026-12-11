import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { apiErrorMessage } from '../../services/api';

export function LoginPage() {
  const { login } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' }); const [error, setError] = useState(''); const [isSubmitting, setIsSubmitting] = useState(false);
  const submit = async (event) => { event.preventDefault(); setError(''); setIsSubmitting(true); try { await login(form); navigate(location.state?.from?.pathname ?? '/dashboard', { replace: true }); } catch (err) { setError(apiErrorMessage(err)); } finally { setIsSubmitting(false); } };
  return <><div className="auth-heading"><p className="auth-eyebrow">WELCOME BACK</p><h1>Sign in to your orbit.</h1><p>Pick up where your next opportunity begins.</p></div><form onSubmit={submit} className="auth-form"><Field label="Email address" type="email" value={form.email} onChange={(email) => setForm({ ...form, email })} /><Field label="Password" type="password" value={form.password} onChange={(password) => setForm({ ...form, password })} />{error && <p role="alert" className="auth-error">{error}</p>}<button disabled={isSubmitting} className="auth-submit">{isSubmitting ? 'Signing you in…' : 'Sign in to SkillOrbit'}<span>→</span></button></form><p className="auth-switch">New to SkillOrbit? <Link to="/register" state={location.state}>Create an account</Link></p></>;
}
export function Field({ label, type = 'text', value, onChange, min, max, required = true }) { const id = label.toLowerCase().replaceAll(' ', '-'); return <label className="auth-field" htmlFor={id}><span>{label}</span><input id={id} type={type} value={value} min={min} max={max} required={required} onChange={(event) => onChange(event.target.value)} /></label>; }
