import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LuEye, LuEyeOff } from 'react-icons/lu';
import { SiApple, SiGoogle } from 'react-icons/si';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';
import './AuthPage.css';

const AuthPage = ({ mode = 'login' }) => {
  const isRegister = mode === 'register';
  const { user, loading, signIn, signUp } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (loading) return <div className="auth-loading">Loading…</div>;
  if (user) return <Navigate to="/workspace/all" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isRegister) await signUp({ name, email, password });
      else await signIn({ email, password });
      navigate(location.state?.from || '/workspace/all', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'We could not complete that request. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-form-panel">
        <div className="auth-form-wrap">
          <form className="auth-form" onSubmit={submit}>
            <div className="auth-heading">
              <div className="auth-brand"><BrandLogo /><span>MapPlan</span></div>
              <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
              <p>{isRegister ? 'Sign up to start creating your flows' : 'Sign in to your account to continue'}</p>
            </div>

            {error && <div role="alert" className="auth-error">{error}</div>}

            {isRegister && (
              <div className="auth-field">
                <label htmlFor="auth-name">Name</label>
                <input id="auth-name" name="name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required minLength={2} maxLength={80} placeholder="Your name" />
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">Email</label>
              <input id="auth-email" name="email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" spellCheck="false" required maxLength={254} placeholder="m@example.com" />
            </div>

            <div className="auth-field">
              <div className="auth-label-row">
                <label htmlFor="auth-password">Password</label>
                {!isRegister && <a className="auth-forgot" href="#" onClick={(event) => event.preventDefault()}>Forgot your password?</a>}
              </div>
              <div className="auth-password-wrap">
                <input id="auth-password" name="password" value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 12 : 1} maxLength={256} placeholder={isRegister ? 'At least 12 characters' : '••••••••'} />
                <button className="auth-eye" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <LuEyeOff /> : <LuEye />}</button>
              </div>
            </div>

            <button className="auth-submit" disabled={busy} type="submit">{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Login'}</button>
          </form>

          {!isRegister && (
            <>
              <div className="auth-separator"><span>Or authorize with</span></div>
              <div className="auth-social-row">
                <button type="button" className="auth-social" aria-label="Apple"><SiApple /><span>Apple</span></button>
                <button type="button" className="auth-social" aria-label="Google"><SiGoogle /><span>Google</span></button>
              </div>
            </>
          )}

          <p className="auth-switch">
            {isRegister ? 'Already have an account? ' : 'Don’t have an account? '}
            <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Sign up'}</Link>
          </p>
        </div>
      </section>

      <aside className="auth-art" aria-label="MapPlan welcome image">
        <div className="auth-art-image" />
        <div className="auth-art-scrim" />
        <div className="auth-testimonial">
          <blockquote>“It’s so wonderful to see you all!”</blockquote>
          <div className="auth-founder">
            <img src="https://github.com/ri0n-dev.png" alt="" />
            <div><strong>Rion</strong><span>Founder</span></div>
          </div>
        </div>
      </aside>
    </main>
  );
};

export default AuthPage;
