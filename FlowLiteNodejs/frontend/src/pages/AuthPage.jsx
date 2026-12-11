import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LuCommand, LuEye, LuEyeOff } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';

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

  if (loading) return <div className="grid min-h-svh place-items-center text-sm text-gray-500">Loading…</div>;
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
    <main className="grid min-h-svh w-full bg-white lg:grid-cols-10">
      <section className="col-span-4 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <form onSubmit={submit} className="flex flex-col gap-6">
            <div className="flex flex-col items-center gap-2 text-center">
              <LuCommand className="mb-2 h-6 w-6" aria-hidden="true" />
              <h1 className="text-2xl font-semibold sm:text-3xl">{isRegister ? 'Create your account' : 'Welcome back'}</h1>
              <p className="text-sm text-gray-500 sm:text-base">{isRegister ? 'Sign up to start creating your flows' : 'Sign in to your account to continue'}</p>
            </div>

            {error && <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

            {isRegister && (
              <label className="grid gap-2 text-sm font-medium">Name
                <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required minLength={2} maxLength={80} className="h-11 rounded-md border border-gray-300 px-3 font-normal outline-none focus:border-gray-800 focus:ring-2 focus:ring-gray-200" placeholder="Your name" />
              </label>
            )}

            <label className="grid gap-2 text-sm font-medium">Email
              <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" spellCheck="false" required maxLength={254} className="h-11 rounded-md border border-gray-300 px-3 font-normal outline-none focus:border-gray-800 focus:ring-2 focus:ring-gray-200" placeholder="name@example.com" />
            </label>

            <label className="grid gap-2 text-sm font-medium">Password
              <span className="relative block">
                <input value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 12 : 1} maxLength={256} className="h-11 w-full rounded-md border border-gray-300 px-3 pr-11 font-normal outline-none focus:border-gray-800 focus:ring-2 focus:ring-gray-200" placeholder={isRegister ? 'At least 12 characters' : 'Your password'} />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-gray-500 hover:text-gray-900">{showPassword ? <LuEyeOff /> : <LuEye />}</button>
              </span>
            </label>

            <button disabled={busy} type="submit" className="h-11 rounded-md bg-gray-900 px-4 font-medium text-white transition hover:bg-gray-700 disabled:cursor-wait disabled:opacity-60">
              {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Login'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            {isRegister ? 'Already have an account? ' : 'Don’t have an account? '}
            <Link className="font-medium text-gray-900 underline underline-offset-4" to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Sign up'}</Link>
          </p>
        </div>
      </section>

      <aside className="relative col-span-6 hidden overflow-hidden bg-gray-900 lg:block">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/screenshot.png')" }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
        <div className="relative z-10 flex h-full flex-col justify-end p-10 text-white">
          <blockquote className="max-w-xl text-2xl font-medium leading-snug">“It’s so wonderful to see your ideas take shape.”</blockquote>
          <p className="mt-3 text-sm text-white/80">FlowLite · Create and share user flows</p>
        </div>
      </aside>
    </main>
  );
};

export default AuthPage;
