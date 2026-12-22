import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  UserPlus,
  Mail,
  Lock,
  User,
  GraduationCap,
  Building2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  RotateCcw,
  ArrowLeft,
} from 'lucide-react';

export const Register = () => {
  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    degree: 'MCA',
    graduationYear: 2026,
  });
  const [otpSession, setOtpSession] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, verifyLoginOtp, resendLoginOtp } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      return setError('Password must be at least 6 characters long.');
    }

    setIsSubmitting(true);
    try {
      const res = await register(formData);
      if (res?.requiresOtp) {
        setOtpSession(res.data);
        setNotice(res.message);
        setOtpCode('');
        setStep('otp');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifySignupOtp = async (e) => {
    e.preventDefault();
    if (otpCode.trim().length !== 6) {
      return setError('Please enter the 6-digit verification OTP.');
    }

    setError('');
    setIsSubmitting(true);
    try {
      await verifyLoginOtp(otpSession.otpSessionId, otpCode.trim());
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'OTP verification failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!otpSession?.otpSessionId) return;
    setError('');
    setIsSubmitting(true);
    try {
      const res = await resendLoginOtp(otpSession.otpSessionId);
      setOtpSession(res.data);
      setNotice(res.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200/90 p-8 shadow-sm space-y-6">
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 bg-accent-50 text-accent-700 rounded-2xl flex items-center justify-center mx-auto mb-2 border border-accent-100">
            {step === 'form' ? <UserPlus className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {step === 'form' ? 'Create Student Account' : 'Verify Your Account'}
          </h2>
          <p className="text-xs text-slate-500">
            {step === 'form'
              ? 'Register with Email OTP Verification'
              : `Enter 6-digit OTP sent to ${otpSession?.maskedDestination}`}
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {step === 'form' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">College / University</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    name="college"
                    value={formData.college}
                    onChange={handleChange}
                    placeholder="Enter your college or university name"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Degree Program</label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    name="degree"
                    value={formData.degree}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                  >
                    <option value="MCA">Master of Computer Applications (MCA)</option>
                    <option value="B.Tech CS/IT">B.Tech / B.E. (CS / IT)</option>
                    <option value="BCA">Bachelor of Computer Applications (BCA)</option>
                    <option value="B.Sc. CS">B.Sc. Computer Science / IT</option>
                    <option value="M.Tech CS">M.Tech Computer Science</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-brand-50/70 border border-brand-200/80 text-xs text-brand-900">
              <Mail className="w-4 h-4 text-brand-600 shrink-0" />
              <span>A 6-digit verification OTP will be sent to your Email via Brevo Authenticator.</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-bold rounded-xl shadow-md text-xs transition-all flex items-center justify-center gap-2 mt-2"
            >
              {isSubmitting ? 'Creating Account & Sending OTP...' : 'Register & Send Email OTP'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {step === 'otp' && otpSession && (
          <form onSubmit={handleVerifySignupOtp} className="space-y-4">
            <div className="p-3.5 rounded-2xl border bg-amber-50 border-amber-200 text-xs text-amber-900 space-y-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{notice}</span>
              </div>
              {otpSession.devOtpPreview && (
                <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-amber-200">
                  <span className="font-bold">
                    Sandbox OTP: <strong className="tracking-widest text-brand-700">{otpSession.devOtpPreview}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setOtpCode(otpSession.devOtpPreview)}
                    className="px-2.5 py-1 bg-brand-600 text-white rounded-lg text-[10px] font-bold"
                  >
                    Auto-Fill Code
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">6-Digit OTP Code</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit OTP"
                className="w-full px-4 py-3 text-center text-lg font-extrabold tracking-widest bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || otpCode.length !== 6}
              className="w-full py-3 bg-accent-600 hover:bg-accent-700 disabled:bg-slate-300 text-white font-extrabold rounded-xl text-xs shadow-md"
            >
              {isSubmitting ? 'Verifying Account...' : 'Verify OTP & Enter Portal'}
            </button>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="text-slate-500 font-bold hover:text-slate-800 flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Edit Details
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleResend}
                className="text-brand-600 font-bold hover:underline flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Resend OTP
              </button>
            </div>
          </form>
        )}

        <div className="text-center pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-brand-600 hover:text-brand-700">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
