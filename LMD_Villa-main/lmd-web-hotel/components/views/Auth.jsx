'use client';
// Sign in · Sign up · Forgot password · OTP verification · Edit profile (website, phone + desktop).
// Back end: /auth/signin, /auth/signup(+/verify), /auth/forgot, /auth/reset, /auth/otp, /auth/verify, /auth/resend, /me.
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { CONFIG } from '@/lib/config';
import { useStore } from '@/lib/store';
import { toast } from '@/components/Providers';
import { Icon } from '@/lib/icons';
import { Topbar, Tabs } from '@/components/ui';

const Serif = ({ c = '#3B4048', children }) => <span className="serif" style={{ color: c }}>{children}</span>;

const red = { color: '#000', fontSize: 13, marginTop: 8 };
const okId = v => /^\S+@\S+\.\S+$/.test(v) || /^\+?[0-9 ]{10,15}$/.test(v.trim());
const okPhone = v => /^\+?[0-9 ]{10,15}$/.test(v.trim());
const okPass = v => v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v);
const nextUrl = () => { const n = new URLSearchParams(location.search).get('next'); return n && n.startsWith('/') ? n : '/trips'; };
const keep = (q) => { const n = typeof location !== 'undefined' && new URLSearchParams(location.search).get('next'); return n ? `${q}${q.includes('?') ? '&' : '?'}next=${encodeURIComponent(n)}` : q; };

function Shell({ title, accent, sub, children, back = '/' }) {
  return (<div className="page narrow auth-shell">
    <section className="hero auth-hero">
      <Link className="back" href={back} aria-label="Back" style={{ background: '#fff' }}><Icon name="back" size={18} sw={2} /></Link>
      <h1 style={{ margin: '20px 0 6px', fontFamily: 'var(--display)', fontSize: 26, fontWeight: 700 }}>{title} <Serif c="#fff">{accent}</Serif></h1>
      {sub && <p className="meta" style={{ margin: 0, fontSize: 14 }}>{sub}</p>}
    </section>
    <section className="card auth-card">{children}</section>
  </div>);
}
function Field({ id, label, ...p }) { return <div style={{ marginTop: 12 }}><label className="lbl" htmlFor={id}>{label}</label><input id={id} className="field" {...p} /></div>; }
function Password({ id = 'pw', label = 'Password', value, onChange, auto = 'current-password', hint }) {
  const [show, setShow] = useState(false);
  return (<div style={{ marginTop: 12 }}><label className="lbl" htmlFor={id}>{label}</label>
    <div style={{ position: 'relative' }}><input id={id} className="field" type={show ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} autoComplete={auto} style={{ paddingRight: 64 }} />
      <button type="button" className="see" onClick={() => setShow(!show)} style={{ position: 'absolute', right: 12, top: 14 }} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button></div>
    {hint && <div className="meta" style={{ marginTop: 4 }}>{hint}</div>}</div>);
}
const Legal = () => <div className="meta" style={{ marginTop: 14 }}>By continuing you agree to our <Link href="/policy/terms" style={{ color: '#000' }}>Terms</Link> and <Link href="/policy/privacy" style={{ color: '#000' }}>Privacy policy</Link>.</div>;

// ---------- Google sign in (back end: /auth/customer/sign-in-google → /oauth-callback) ----------
// The button leaves the site for the back end's Passport flow; the destination after
// the round trip is kept in sessionStorage and read back on /oauth-callback.
function GoogleButton({ label = 'Continue with Google' }) {
  const save = () => { try { const n = new URLSearchParams(location.search).get('next'); sessionStorage.setItem('lmd.oauth.next', n && n.startsWith('/') ? n : '/trips'); } catch {} };
  return (<a className="btn ghost" href="/api/auth/google" onClick={save} rel="nofollow" style={{ width: '100%' }}>
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.4 17.6 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-2.8-.4-4.1H24v8.4h12.8c-.3 2.1-1.6 5.2-4.6 7.3l7.6 5.9c4.5-4.2 6.7-10.3 6.7-17.5z" />
      <path fill="#FBBC05" d="M10.4 28.7A14.6 14.6 0 0 1 9.6 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.8-5.9l-7.6-5.9c-2 1.4-4.8 2.4-8.2 2.4-6.4 0-11.7-3.9-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
    {label}
  </a>);
}

// ---------- OTP boxes (used by sign up, OTP login, forgot password, change mobile) ----------
export function OtpBoxes({ to, onDone, onResend, busy, err, length = 6 }) {
  const [d, setD] = useState(Array(length).fill('')), refs = useRef([]), [left, setLeft] = useState(30);
  useEffect(() => { refs.current[0]?.focus(); }, []);
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  const put = (i, v) => {
    const chars = v.replace(/\D/g, '').split('');
    if (!chars.length) { const n = [...d]; n[i] = ''; setD(n); return; }
    const n = [...d]; chars.forEach((c, k) => { if (i + k < length) n[i + k] = c; }); setD(n);
    const j = Math.min(i + chars.length, length - 1); refs.current[j]?.focus();
  };
  return (<div>
    <div className="meta" style={{ fontSize: 14 }}>Enter the {length}-digit code sent to <b style={{ color: '#000' }}>{to}</b></div>
    <div className="otp-row" role="group" aria-label="One-time code">
      {d.map((v, i) => <input key={i} className="otp-box" ref={el => (refs.current[i] = el)} value={v} inputMode="numeric" autoComplete={i ? 'off' : 'one-time-code'} maxLength={length} aria-label={`Digit ${i + 1}`}
        onChange={e => put(i, e.target.value)} onKeyDown={e => { if (e.key === 'Backspace' && !d[i] && i) refs.current[i - 1]?.focus(); }}
        style={{ borderColor: v ? '#3B4949' : '#c9ced8' }} />)}
    </div>
    <button className="btn" style={{ width: '100%', marginTop: 16 }} disabled={busy || !d.every(Boolean)} onClick={() => onDone(d.join(''))}>{busy ? 'Checking…' : 'Verify'}</button>
    {err && <div style={red}>{err}</div>}
    <div className="meta" style={{ marginTop: 12, textAlign: 'center' }}>
      {left > 0 ? <>Resend code in 0:{String(left).padStart(2, '0')}</> : <button className="see" onClick={async () => { await onResend(); setLeft(30); setD(Array(length).fill('')); refs.current[0]?.focus(); toast('New code sent'); }}>Resend code</button>}
    </div>
  </div>);
}

// ---------- Sign in ----------
export function SignIn() {
  const { set } = useStore(); const router = useRouter();
  const [id, setId] = useState(''), [pw, setPw] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const go = async (e) => { e?.preventDefault(); if (!okId(id)) return setErr('Enter a valid mobile number or email'); if (!pw) return setErr('Enter your password');
    setErr(''); setBusy(true); try { const r = await api.signIn(id, pw);
      const d = r?.data?.token ? r.data : r; // back end answers { data: { token, user } }
      set({ token: d.token, user: d.user }); toast(d.user?.firstName
  ? `Welcome back, ${d.user.firstName}`
  : 'Welcome back!'); router.push(nextUrl()); } catch (x) { setErr(x.message); } setBusy(false); };
  return (<Shell title="Welcome" accent="back" sub="Sign in to book faster and see your trips." back={keep('/account')}>
    <GoogleButton />
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '16px 0', color: '#8a92a1', fontSize: 12 }}><span style={{ flex: 1, height: 1, background: '#e4e7ec' }} />OR<span style={{ flex: 1, height: 1, background: '#e4e7ec' }} /></div>
    <form onSubmit={go} noValidate>
      <Field id="id" label="Mobile number or email" value={id} onChange={e => setId(e.target.value)} placeholder="+91 98XXX XXXXX or name@email.com" autoComplete="username" />
      <Password value={pw} onChange={setPw} />
      <div style={{ textAlign: 'right', marginTop: 8 }}>{CONFIG.OTP_LOGIN ? <Link className="see" href={keep('/forgot-password')}>Forgot password?</Link> : <span className="meta" style={{ fontSize: 12.5 }}>Forgot password? Continue with Google or <Link href="/contact" style={{ color: '#000', fontWeight: 700 }}>contact support</Link></span>}</div>
      {err && <div style={red}>{err}</div>}
      <button className="btn" type="submit" style={{ width: '100%', marginTop: 14 }} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
    {CONFIG.OTP_LOGIN && <><div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '16px 0', color: '#8a92a1', fontSize: 12 }}><span style={{ flex: 1, height: 1, background: '#e4e7ec' }} />OR<span style={{ flex: 1, height: 1, background: '#e4e7ec' }} /></div>
    <Link className="btn ghost" href={keep('/verify')} style={{ width: '100%' }}>Sign in with OTP</Link></>}
    <div className="meta" style={{ marginTop: 14, textAlign: 'center', fontSize: 14 }}>New here? <Link href={keep('/signup')} style={{ color: '#000', fontWeight: 700 }}>Create account</Link></div>
    <Legal />
  </Shell>);
}

// ---------- Sign up (form → OTP) ----------
export function SignUp() {
  const { set } = useStore(); const router = useRouter();
  const [f, setF] = useState({ firstName: '', lastName: '', phone: '', email: '', password: '' }), [step, setStep] = useState('form'), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const [userId, setUserId] = useState('');
  const u = k => e => setF(prev => ({ ...prev, [k]: e.target.value }));
  const send = async (e) => { e?.preventDefault();
    if (!f.firstName.trim()) return setErr('Enter your first name'); if (!okPhone(f.phone)) return setErr('Enter a valid mobile number');
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter a valid email'); if (!okPass(f.password)) return setErr('Password needs 8+ characters with a letter and a number');
    setErr(''); setBusy(true);
try {
  const r = await api.signUp(f);
  setUserId(r.data?.userId || '');
  setStep('otp');
} catch (x) {
  setErr(x.message);
}
setBusy(false);
};
  const verify = async (code) => { setErr(''); setBusy(true); try { const r = await api.signUpVerify(userId, code); const d = r?.data?.token ? r.data : r; set({ token: d.token, user: d.user }); toast('Account created. Welcome!'); router.push(nextUrl()); } catch (x) { setErr(x.message); } setBusy(false); };
  if (step === 'otp') return (<Shell title="Verify your" accent="mobile" back={keep('/signup')}><OtpBoxes
  to={f.phone}
  busy={busy}
  err={err}
  onDone={verify}
  onResend={() => api.resendCustomerOtp(userId)}
/>
    <button className="see" style={{ marginTop: 10 }} onClick={() => setStep('form')}>Change details</button></Shell>);
  // Without SMS (OTP off) the mobile cannot be verified, so new accounts are made with Google.
  if (!CONFIG.OTP_LOGIN) return (<Shell title="Create your" accent="account" sub="One tap with your Google account. No password to remember." back={keep('/account')}>
    <GoogleButton label="Sign up with Google" />
    <div className="meta" style={{ marginTop: 14, textAlign: 'center', fontSize: 14 }}>Have an account? <Link href={keep('/signin')} style={{ color: '#000', fontWeight: 700 }}>Sign in</Link></div>
    <Legal />
  </Shell>);
  return (<Shell title="Create your" accent="account" sub="Takes 30 seconds. We verify your mobile with a code." back={keep('/account')}>
    <GoogleButton label="Sign up with Google" />
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '16px 0', color: '#8a92a1', fontSize: 12 }}><span style={{ flex: 1, height: 1, background: '#e4e7ec' }} />OR<span style={{ flex: 1, height: 1, background: '#e4e7ec' }} /></div>
    <form onSubmit={send} noValidate>
      <div className="auth-grid2"><Field id="fn" label="First name" value={f.firstName} onChange={u('firstName')} autoComplete="given-name" /><Field id="ln" label="Last name" value={f.lastName} onChange={u('lastName')} autoComplete="family-name" /></div>
      <Field id="ph" label="Mobile number" value={f.phone} onChange={u('phone')} inputMode="tel" placeholder="+91 98XXX XXXXX" autoComplete="tel" />
      <Field id="em" label="Email (optional)" value={f.email} onChange={u('email')} type="email" placeholder="name@email.com" autoComplete="email" />
      <Password label="Create password" value={f.password} onChange={v => setF(prev => ({ ...prev, password: v }))} auto="new-password" hint="8+ characters, with a letter and a number" />
      {err && <div style={red}>{err}</div>}
      <button className="btn" type="submit" style={{ width: '100%', marginTop: 16 }} disabled={busy}>{busy ? 'Sending code…' : 'Continue'}</button>
    </form>
    <div className="meta" style={{ marginTop: 14, textAlign: 'center', fontSize: 14 }}>Have an account? <Link href={keep('/signin')} style={{ color: '#000', fontWeight: 700 }}>Sign in</Link></div>
    <Legal />
  </Shell>);
}

// ---------- OTP sign in (mobile/email → code) ----------
export function OtpLogin() {
  const { set } = useStore(); const router = useRouter();
  const [to, setTo] = useState(''), [sent, setSent] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const start = async (e) => { e?.preventDefault(); if (!okId(to)) return setErr('Enter a valid mobile number or email'); setErr(''); setBusy(true); try { await api.otpStart(to); setSent(true); } catch (x) { setErr(x.message); } setBusy(false); };
  const verify = async (code) => { setErr(''); setBusy(true); try { const r = await api.otpVerify(to, code); set({ token: r.token, user: r.user }); toast('Welcome!'); router.push(nextUrl()); } catch (x) { setErr(x.message); } setBusy(false); };
  return (<Shell title="OTP" accent="verification" sub={sent ? null : 'We send a one-time code. No password needed.'} back={keep('/signin')}>
    {!sent ? <form onSubmit={start} noValidate><Field id="to" label="Mobile number or email" value={to} onChange={e => setTo(e.target.value)} placeholder="+91 98XXX XXXXX or name@email.com" autoComplete="username" />
      {err && <div style={red}>{err}</div>}<button className="btn" type="submit" style={{ width: '100%', marginTop: 14 }} disabled={busy}>{busy ? 'Sending…' : 'Get code'}</button></form>
      : <><OtpBoxes to={to} busy={busy} err={err} onDone={verify} onResend={() => api.otpStart(to)} /><button className="see" style={{ marginTop: 10 }} onClick={() => setSent(false)}>Change number or email</button></>}
    <Legal />
  </Shell>);
}

// ---------- Forgot password (id → OTP → new password) ----------
export function Forgot() {
  const { set } = useStore(); const router = useRouter();const [id, setId] = useState(''), [userId, setUserId] = useState(''), [step, setStep] = useState('id'), [code, setCode] = useState(''), [pw, setPw] = useState(''), [pw2, setPw2] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState('');

  const send = async (e) => {
  e?.preventDefault();

  if (!okId(id)) {
    return setErr('Enter a valid mobile number or email');
  }

  setErr('');
  setBusy(true);

  try {
    const r = await api.forgot(id);
    const returnedUserId = r.data?.userId;

    if (!returnedUserId) {
      throw new Error('Could not retrieve your account details. Please try again.');
    }

    setUserId(returnedUserId);
    setStep('otp');
  } catch (x) {
    setErr(x.message);
  }

  setBusy(false);
};
  const save = async (e) => {
  e?.preventDefault();

  if (!okPass(pw)) {
    return setErr('Password needs 8+ characters with a letter and a number');
  }

  if (pw !== pw2) {
    return setErr('Passwords do not match');
  }

  setErr('');
  setBusy(true);

  try {
    await api.reset(userId, pw);
    toast('Password changed. Please sign in.');
    router.push(keep('/signin'));
  } catch (x) {
    setErr(x.message);
  } finally {
    setBusy(false);
  }
};
  if (step === 'otp') return (<Shell title="Check your" accent="code" back="/forgot-password"><OtpBoxes to={id} err={err} onDone={async c => {
  setErr('');
  setBusy(true);

  try {
    await api.verifyCustomerOtp(userId, c);
    setCode(c);
    setStep('new');
  } catch (x) {
    setErr(x.message);
  } finally {
    setBusy(false);
  }
}} onResend={async () => {
  setErr('');
  setBusy(true);

  try {
    await api.resendCustomerOtp(userId);
  } catch (x) {
    setErr(x.message);
  } finally {
    setBusy(false);
  }
}} /></Shell>);
  if (step === 'new') return (<Shell title="New" accent="password"><form onSubmit={save} noValidate>
    <Password id="np" label="New password" value={pw} onChange={setPw} auto="new-password" hint="8+ characters, with a letter and a number" />
    <Password id="np2" label="Confirm new password" value={pw2} onChange={setPw2} auto="new-password" />
    {err && <div style={red}>{err}</div>}<button className="btn" type="submit" style={{ width: '100%', marginTop: 16 }} disabled={busy}>{busy ? 'Saving…' : 'Save and sign in'}</button></form></Shell>);
  return (<Shell title="Forgot" accent="password?" sub="Enter your mobile or email. We'll send a code to reset it." back={keep('/signin')}>
    <form onSubmit={send} noValidate><Field id="id" label="Mobile number or email" value={id} onChange={e => setId(e.target.value)} autoComplete="username" />
      {err && <div style={red}>{err}</div>}<button className="btn" type="submit" style={{ width: '100%', marginTop: 14 }} disabled={busy}>{busy ? 'Sending…' : 'Send code'}</button></form>
    <div className="meta" style={{ marginTop: 14, textAlign: 'center', fontSize: 14 }}>Remembered it? <Link href={keep('/signin')} style={{ color: '#000', fontWeight: 700 }}>Sign in</Link></div>
  </Shell>);
}

// ---------- Google OAuth callback (back end redirects here with ?token=…) ----------
export function OAuthCallback() {
  const { s, set } = useStore(); const router = useRouter();
  const [err, setErr] = useState('');
  useEffect(() => {
    if (!s.ready) return;
    const q = new URLSearchParams(window.location.search);
    const token = q.get('token');
    let next = '/trips';
    try {
      const n = sessionStorage.getItem('lmd.oauth.next');
      sessionStorage.removeItem('lmd.oauth.next');
      if (n && n.startsWith('/')) next = n;
    } catch {}
    if (!token) {
      setErr(q.get('error') || 'Google sign-in was cancelled or did not finish. Please try again.');
      return;
    }
    (async () => {
      try {
        const me = await api.profileWithToken(token);
        set({ token, user: { ...me, token } });
        toast('Signed in with Google');
        router.replace(next);
      } catch {
        setErr('We could not load your account. Please sign in again.');
      }
    })();
  }, [s.ready]);
  if (err) return (<Shell title="Google" accent="sign-in" sub="We could not finish signing you in.">
    <div style={red}>{err}</div>
    <Link className="btn" href={keep('/signin')} style={{ width: '100%', marginTop: 16 }}>Back to sign in</Link>
  </Shell>);
  return (<Shell title="Signing you" accent="in" sub="One moment, we are loading your account.">
    <div className="meta" style={{ padding: '18px 0', textAlign: 'center', fontSize: 14 }}>Hold on while we finish signing you in with Google…</div>
  </Shell>);
}

// ---------- Edit profile ----------
export function EditProfile() {
  const { s, set } = useStore(); const router = useRouter();
  const [f, setF] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const [phone, setPhone] = useState(''), [phoneStep, setPhoneStep] = useState(null);
  const [pw, setPw] = useState({ current: '', password: '' }), [pwOpen, setPwOpen] = useState(false);
  useEffect(() => {
  if (!s.ready) return;

  if (!s.user) {
    router.replace('/signin?next=/profile');
    return;
  }

  api.me()
    .then(u => {
      setF(u);
      setPhone(u.phone || '');
    })
    .catch(() => setF(s.user || {}));
}, [s.ready, s.user]);
  if (!f) return <><Topbar title="Edit profile" back="/account" /><div className="meta" style={{ padding: 20 }}>Loading…</div></>;
  const save = async () => { if (!String(f.firstName || '').trim()) return setErr('First name is required'); setErr(''); setBusy(true);
    try { const u = await api.updateMe({ firstName: f.firstName, lastName: f.lastName, email: f.email }); set({ user: u }); toast('Profile saved'); } catch (x) { setErr(x.message); } setBusy(false); };
  const initials = `${f.firstName?.[0] || ''}${f.lastName?.[0] || ''}`.toUpperCase() || 'G';
  return (<><Topbar title="Edit profile" back="/account" />
    <div className="page narrow" style={{ maxWidth: 560, padding: '0 16px 110px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '18px 0 6px' }}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: '#141416', color: '#fff', fontSize: 30, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{initials}</div>
        <div className="meta" style={{ marginTop: 8 }}>{f.contact}</div></div>
      <section className="card" style={{ padding: 16, marginTop: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><Field id="fn" label="First name" value={f.firstName || ''} onChange={e => setF(prev => ({ ...prev, firstName: e.target.value }))} autoComplete="given-name" /><Field id="ln" label="Last name" value={f.lastName || ''} onChange={e => setF(prev => ({ ...prev, lastName: e.target.value }))} autoComplete="family-name" /></div>
        <Field id="em" label="Email" type="email" value={f.email || ''} onChange={e => setF(prev => ({ ...prev, email: e.target.value }))} autoComplete="email" />
        {err && <div style={red}>{err}</div>}
        <button className="btn" style={{ width: '100%', marginTop: 16 }} disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save changes'}</button>
      </section>
      <section className="card" style={{ padding: 16, marginTop: 12 }}><h2 className="h2" style={{ margin: 0 }}>Mobile number</h2>
        {phoneStep === 'otp' ? <div style={{ marginTop: 10 }}><OtpBoxes to={phone} onDone={async c => { try { const u = await api.phoneVerify(phone, c); setF(u); set({ user: u }); setPhoneStep(null); toast('Mobile updated'); } catch (x) { toast(x.message); } }} onResend={() => api.phoneStart(phone)} /></div>
          : <><Field id="ph" label="Mobile" value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" />
            <button className="btn ghost" style={{ width: '100%', marginTop: 12 }} disabled={!okPhone(phone) || phone === f.phone} onClick={async () => { try { await api.phoneStart(phone); setPhoneStep('otp'); } catch (x) { toast(x.message); } }}>Verify new number</button></>}
      </section>
      <section className="card" style={{ padding: 16, marginTop: 12 }}>
        <button className="see" onClick={() => setPwOpen(!pwOpen)} style={{ fontSize: 15 }}>{pwOpen ? 'Cancel' : 'Change password'}</button>
        {pwOpen && <><Password id="cp" label="Current password (leave empty if you never set one)" value={pw.current} onChange={v => setPw(prev => ({ ...prev, current: v }))} />
          <Password id="np" label="New password" value={pw.password} onChange={v => setPw(prev => ({ ...prev, password: v }))} auto="new-password" hint="8+ characters, with a letter and a number" />
          <button className="btn" style={{ width: '100%', marginTop: 12 }} disabled={!okPass(pw.password)} onClick={async () => { try { await api.changePassword(pw.current, pw.password); setPwOpen(false); setPw({ current: '', password: '' }); toast('Password changed'); } catch (x) { toast(x.message); } }}>Update password</button></>}
      </section>
      <button
  className="btn ghost"
  style={{ width: '100%', marginTop: 16 }}
  onClick={async () => {
    try {
      await api.logout();
    } catch (x) {
      console.error('Logout API failed:', x);
    } finally {
      set({ token: null, user: null });
      toast('Logged out');
      router.push('/');
    }
  }}
>
  Log out
</button>
    </div><Tabs /></>);
}
