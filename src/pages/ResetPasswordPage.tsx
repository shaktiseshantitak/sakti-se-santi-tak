import { useSiteContent } from '../lib/useSiteContent';
import React, { useState, useEffect } from 'react';
import { KeyRound, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface ResetPasswordPageProps {
  onNavigate: (page: string, params?: Record<string, any>) => void;
}

// This is where the password-reset email link lands the user.
//
// FIXED: previously relied entirely on Supabase's default template
// ({{ .ConfirmationURL }}), which sends the browser to a raw
// https://<project-ref>.supabase.co/auth/v1/verify URL before redirecting
// back here — exposing the Supabase project URL to the customer and letting
// email-security link-scanners consume the one-time recovery token before
// the user clicks it themselves. The template should now link to our own
// domain (`{{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=recovery`),
// and this page completes the recovery itself via verifyOtp().
//
// The old getSession() fallback below keeps working for links sent before
// the email template is updated.
export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ onNavigate }) => {
  const tx = useSiteContent();

  const c = useSiteContent();
  const { updatePassword } = useAuth();
  const [hasRecoverySession, setHasRecoverySession] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [linkProblem, setLinkProblem] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setHasRecoverySession(false);
      return;
    }
    const client = supabase;
    let settled = false;
    const settle = (ok: boolean, problem?: string) => {
      if (settled) return;
      settled = true;
      if (!ok && problem) setLinkProblem(problem);
      setHasRecoverySession(ok);
    };

    const params = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const tokenHash = params.get('token_hash');
    const type = params.get('type');
    const code = params.get('code');

    // Supabase reports a used/expired/blocked link through the URL itself
    // (?error=... or #error_code=otp_expired). Show that plainly instead of
    // an unexplained blank state.
    const urlError = hash.get('error_description') || params.get('error_description');
    const urlErrorCode = hash.get('error_code') || params.get('error_code');
    if (urlError || urlErrorCode) {
      settle(false, urlErrorCode === 'otp_expired'
        ? 'यह लिंक समाप्त हो चुका है या पहले ही उपयोग हो चुका है (कुछ ईमेल ऐप लिंक को पहले ही खोल देती हैं)। कृपया नया लिंक मंगाएँ।'
        : 'यह लिंक सही नहीं है। कृपया नया लिंक मंगाएँ।');
      return;
    }

    // Any of these means the recovery session got established.
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session)) settle(true);
    });

    if (tokenHash && type === 'recovery') {
      client.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' }).then(({ error }) => {
        if (error) settle(false, 'यह लिंक समाप्त हो चुका है या पहले ही उपयोग हो चुका है। कृपया नया लिंक मंगाएँ।');
        else settle(true);
      });
    } else if (code) {
      client.auth.exchangeCodeForSession(code).then(({ error }) => {
        if (error) settle(false, 'यह लिंक समाप्त हो चुका है या इस ब्राउज़र में नहीं खुला। कृपया नया लिंक मंगाएँ और उसी ब्राउज़र में खोलें।');
        else settle(true);
      });
    } else {
      // Older link style: tokens arrive in the #hash and supabase-js turns
      // them into a session. Give it a moment before concluding there is none.
      client.auth.getSession().then(({ data: { session } }) => { if (session) settle(true); });
      setTimeout(() => settle(false, 'रीसेट लिंक नहीं मिला या अधूरा खुला। ईमेल से लिंक दोबारा खोलें, या नया लिंक मंगाएँ।'), 5000);
    }

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('पासवर्ड कम से कम 8 अक्षरों का होना चाहिए। / Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('दोनों पासवर्ड मेल नहीं खाते। / Passwords do not match.');
      return;
    }

    setLoading(true);
    const result = await updatePassword(password);
    setLoading(false);

    if (result.success) {
      setSuccess(true);
      // End the temporary recovery session so the customer signs in fresh
      // with the new password.
      try { await supabase?.auth.signOut(); } catch { /* ignore */ }
      setTimeout(() => onNavigate('login'), 2000);
    } else {
      setError(result.error || 'कुछ गड़बड़ हुई। / Something went wrong.');
    }
  };

  return (
    <div className="py-16 bg-[color:var(--c-page)] text-[color:var(--c-text)] min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-[color:var(--c-surface)] border border-[color:var(--c-accent)]/40 rounded-3xl p-8 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-[color:var(--c-primary)]/10 text-[color:var(--c-primary)] mx-auto flex items-center justify-center border border-[color:var(--c-primary)]/20 mb-4">
          <KeyRound className="w-7 h-7" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-[color:var(--c-primary)] text-center mb-2">
          {c('reset.title')}
        </h1>

        {hasRecoverySession === null && (
          <p className="text-center text-sm text-[color:var(--c-text-muted)]">{tx('t.ResetPasswordPage.e86c01ea')}</p>
        )}

        {hasRecoverySession === false && (
          <div className="text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
            <p className="text-sm text-[color:var(--c-text-muted)]">
              {linkProblem || tx('t.ResetPasswordPage.f971d6f8')}
            </p>
            <button
              onClick={() => onNavigate('login')}
              className="text-[color:var(--c-primary)] font-bold underline"
            >
              {c('reset.back')}
            </button>
            <p className="text-xs text-[color:var(--c-text-muted)]">नया लिंक मंगाने के लिए लॉगिन पेज पर "पासवर्ड भूल गए" चुनें।</p>
          </div>
        )}

        {hasRecoverySession === true && !success && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[color:var(--c-primary)] mb-1">{c('reset.newPass')}</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[color:var(--c-accent)]/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-[color:var(--c-primary)]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[color:var(--c-primary)] mb-1">{c('reset.repeatPass')}</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[color:var(--c-accent)]/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-[color:var(--c-primary)]"
                required
              />
            </div>
            {error && <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[color:var(--c-primary)] hover:bg-[color:var(--c-primary-deep)] text-amber-100 font-bold py-2.5 rounded-xl transition-colors disabled:opacity-60"
            >
              {loading ? 'सेव हो रहा है...' : 'पासवर्ड अपडेट करें'}
            </button>
          </form>
        )}

        {success && (
          <div className="text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <p className="text-sm text-[color:var(--c-text-muted)]">
              {tx('t.ResetPasswordPage.b256c3cf')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
