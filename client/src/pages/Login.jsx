import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import {
  LogIn,
  Mail,
  Lock,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  RotateCcw,
  ArrowLeft,
  CheckCircle2,
  Bot,
  Mic,
  Youtube,
  GitCompare,
  KeyRound,
} from 'lucide-react';

export const Login = () => {
  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp' | 'forgot' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP Step state
  const [otpSession, setOtpSession] = useState(null);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef([]);

  // Forgot/Reset Password state
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');

  const [error, setError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, verifyLoginOtp, resendLoginOtp } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if ((step !== 'otp' && step !== 'reset') || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, secondsLeft]);

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setInfoNotice('');
    setIsSubmitting(true);

    try {
      const res = await login(email, password);
      if (res?.requiresOtp) {
        setOtpSession(res.data);
        setInfoNotice(res.message);
        setOtpDigits(['', '', '', '', '', '']);
        setSecondsLeft(res.data.expiresInSeconds || 300);
        setStep('otp');
        setTimeout(() => inputRefs.current[0]?.focus(), 100);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpDigitChange = (idx, value) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      const copy = [...otpDigits];
      copy[idx] = '';
      setOtpDigits(copy);
      return;
    }

    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      pasted.forEach((d, i) => {
        next[i] = d;
      });
      setOtpDigits(next);
      inputRefs.current[Math.min(5, pasted.length)]?.focus();
      return;
    }

    const copy = [...otpDigits];
    copy[idx] = clean;
    setOtpDigits(copy);
    if (idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== 6) {
      setError('Please enter the complete 6-digit verification OTP.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      const userData = await verifyLoginOtp(otpSession.otpSessionId, code);
      navigate(userData?.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'OTP verification failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!otpSession?.otpSessionId) return;
    setError('');
    setResending(true);
    try {
      const res = await resendLoginOtp(otpSession.otpSessionId);
      setOtpSession(res.data);
      setInfoNotice(res.message);
      setOtpDigits(['', '', '', '', '', '']);
      setSecondsLeft(res.data.expiresInSeconds || 300);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not resend OTP.');
    } finally {
      setResending(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const res = await authService.forgotPassword({
        email: forgotIdentifier,
      });
      if (res.data.success) {
        setOtpSession(res.data.data);
        setInfoNotice(res.data.message);
        setOtpDigits(['', '', '', '', '', '']);
        setResetNewPassword('');
        setSecondsLeft(res.data.data.expiresInSeconds || 300);
        setStep('reset');
        setTimeout(() => inputRefs.current[0]?.focus(), 100);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initiate password reset.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== 6) {
      setError('Enter the 6-digit reset OTP.');
      return;
    }
    if (resetNewPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      const res = await authService.resetPassword({
        otpSessionId: otpSession.otpSessionId,
        otp: code,
        newPassword: resetNewPassword,
      });
      if (res.data.success) {
        setSuccessMsg(res.data.message);
        setStep('credentials');
        setOtpSession(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillSandboxOtp = () => {
    if (!otpSession?.devOtpPreview) return;
    setOtpDigits(otpSession.devOtpPreview.split('').slice(0, 6));
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-5xl bg-white rounded-3xl border border-slate-200/90 shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Showcase */}
        <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-slate-900 via-brand-950 to-brand-900 text-white p-8 flex-col justify-between relative overflow-hidden">
          <div className="space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-accent-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>2-Step OTP Verified Portal</span>
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight leading-snug">
                Welcome Back to <span className="text-accent-400">StudentPulse AI</span>
              </h1>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Your complete career readiness workspace — from skill gap profiling &amp; YouTube study paths to AI voice mock interviews.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {[
                { icon: GitCompare, label: 'AI Skill Gap & Goal Discovery from Resume' },
                { icon: Youtube, label: '50 Topic Study Notes + Direct YouTube Lectures' },
                { icon: Mic, label: 'Voice & Text Technical + HR Mock Interviews' },
                { icon: Bot, label: '24×7 Gemini Career Mentor Grounded in Your Data' },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.label} className="flex items-center gap-3 text-xs text-slate-200">
                    <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5 text-accent-400" />
                    </div>
                    <span>{feat.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/10 space-y-1 relative z-10">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-accent-300">
              Enterprise-Grade Student Security
            </p>
            <p className="text-[11px] text-slate-300">
              Protected with bcrypt password hashing, 6-digit Brevo Email OTP verification, and JWT session tokens.
            </p>
          </div>
        </div>

        {/* Right Interactive Auth Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          {(step === 'credentials' || step === 'otp') && (
            <div className="flex items-center gap-2 mb-6">
              <div className={`flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-1 rounded-full ${step === 'credentials' ? 'bg-brand-600 text-white' : 'bg-accent-100 text-accent-800'}`}>
                <span>1</span>
                <span>Credentials</span>
              </div>
              <div className="h-0.5 w-6 bg-slate-200" />
              <div className={`flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-1 rounded-full ${step === 'otp' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                <span>2</span>
                <span>OTP Verification</span>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-accent-50 border border-accent-200 rounded-xl flex items-start gap-2 text-xs text-accent-800 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-accent-600 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* ==================== STEP 1: CREDENTIALS ==================== */}
          {step === 'credentials' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <LogIn className="w-5 h-5 text-brand-600" />
                  Sign In to Your Account
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your registered email and password to receive a 6-digit Email OTP.
                </p>
              </div>

              <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setSuccessMsg('');
                        setForgotIdentifier(email);
                        setStep('forgot');
                      }}
                      className="text-[11px] font-bold text-brand-600 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-brand-50/70 border border-brand-200/80 text-xs text-brand-900">
                  <Mail className="w-4 h-4 text-brand-600 shrink-0" />
                  <span>
                    <strong>Email Authenticator:</strong> A 6-digit verification OTP will be sent to your email address.
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-bold rounded-xl shadow-md text-xs transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? 'Sending Verification OTP...' : 'Continue & Send Email OTP'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="text-center pt-3 border-t border-slate-100">
                <p className="text-xs text-slate-500">
                  New to StudentPulse AI?{' '}
                  <Link to="/register" className="font-bold text-brand-600 hover:text-brand-700">
                    Create Student Account
                  </Link>
                </p>
              </div>
            </div>
          )}

          {/* ==================== STEP 2: OTP VERIFICATION ==================== */}
          {step === 'otp' && otpSession && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6 text-accent-600" />
                  Enter 6-Digit Verification OTP
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Verification code sent to your email{' '}
                  <strong className="text-brand-700">{otpSession.maskedDestination}</strong>.
                </p>
              </div>

              <div
                className={`p-3.5 rounded-2xl border text-xs space-y-2 ${
                  otpSession.deliveryMode === 'dev-sandbox'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-accent-50 border-accent-200 text-accent-900'
                }`}
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{infoNotice}</span>
                </div>
                {otpSession.devOtpPreview && (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white/90 px-3 py-2 rounded-xl border border-amber-200">
                    <span className="text-[11px] font-bold text-slate-700">
                      Sandbox OTP Code:{' '}
                      <strong className="text-sm font-black tracking-widest text-brand-700">
                        {otpSession.devOtpPreview}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={handleFillSandboxOtp}
                      className="px-2.5 py-1 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-[10px] font-bold shrink-0"
                    >
                      Auto-Fill Code
                    </button>
                  </div>
                )}
              </div>

              <form onSubmit={handleVerifyOtpSubmit} className="space-y-5">
                <div className="flex items-center justify-between gap-1.5 sm:gap-3">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => (inputRefs.current[idx] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="w-10 h-11 sm:w-12 sm:h-14 flex-1 max-w-[3rem] text-center text-base sm:text-lg font-extrabold bg-slate-50 border-2 border-slate-200 focus:border-brand-600 focus:bg-white rounded-xl outline-none transition-all"
                    />
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Code expires in{' '}
                    <strong className={secondsLeft < 60 ? 'text-red-600' : 'text-slate-800'}>
                      {formatTimer(secondsLeft)}
                    </strong>
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={resending}
                      onClick={handleResendOtp}
                      className="font-bold text-brand-600 hover:underline flex items-center gap-1 disabled:opacity-50"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Resend Email OTP
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || otpDigits.join('').length !== 6}
                  className="w-full py-3 bg-accent-600 hover:bg-accent-700 disabled:bg-slate-300 text-white font-extrabold rounded-xl shadow-md text-xs transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? 'Verifying OTP...' : 'Verify OTP & Sign In'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  setStep('credentials');
                  setError('');
                  setOtpSession(null);
                }}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Change Email / Password
              </button>
            </div>
          )}

          {/* ==================== FORGOT PASSWORD STEP 1 ==================== */}
          {step === 'forgot' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-brand-600" />
                  Reset Your Password
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your registered email address to receive a 6-digit Email OTP.
                </p>
              </div>

              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Registered Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotIdentifier}
                    onChange={(e) => setForgotIdentifier(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md"
                >
                  {isSubmitting ? 'Sending Reset OTP...' : 'Send Email Reset OTP'}
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  setStep('credentials');
                  setError('');
                }}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </button>
            </div>
          )}

          {/* ==================== FORGOT PASSWORD STEP 2: VERIFY OTP + NEW PWD ==================== */}
          {step === 'reset' && otpSession && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-accent-600" />
                  Verify OTP &amp; Set New Password
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Resetting password for <strong>{otpSession.maskedDestination}</strong>.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl border bg-amber-50 border-amber-200 text-xs text-amber-900 space-y-2">
                <p>{infoNotice}</p>
                {otpSession.devOtpPreview && (
                  <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-amber-200">
                    <span className="text-[11px] font-bold">
                      Sandbox OTP: <strong className="tracking-widest text-brand-700">{otpSession.devOtpPreview}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={handleFillSandboxOtp}
                      className="px-2.5 py-1 bg-brand-600 text-white rounded-lg text-[10px] font-bold"
                    >
                      Auto-Fill Code
                    </button>
                  </div>
                )}
              </div>

              <form onSubmit={handleResetSubmit} className="space-y-4">
                <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => (inputRefs.current[idx] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="w-10 h-11 sm:w-11 sm:h-12 flex-1 max-w-[2.75rem] text-center text-base sm:text-lg font-extrabold bg-slate-50 border-2 border-slate-200 focus:border-brand-600 rounded-xl outline-none"
                    />
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">New Password (min 6 chars)</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={resetNewPassword}
                    onChange={(e) => setResetNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || otpDigits.join('').length !== 6}
                  className="w-full py-3 bg-accent-600 hover:bg-accent-700 disabled:bg-slate-300 text-white font-extrabold rounded-xl text-xs shadow-md"
                >
                  {isSubmitting ? 'Updating Password...' : 'Verify OTP & Reset Password'}
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  setStep('credentials');
                  setError('');
                }}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Cancel &amp; Back to Sign In
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
