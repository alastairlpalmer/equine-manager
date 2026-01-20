'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { HopOff, User, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { checkInvitation, registerWithInvitation } from '@/lib/supabase';
import { useToast } from '@/components/ui/Toast';

interface InvitationData {
  invitation_id: string;
  email: string;
  role: string;
  is_valid: boolean;
}

export default function RegisterPage() {
  const router = useRouter();
  const params = useParams();
  const { showToast } = useToast();
  const token = params.token as string;
  
  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    async function validateToken() {
      try {
        const data = await checkInvitation(token);
        if (!data) {
          setError('Invalid invitation link');
        } else if (!data.is_valid) {
          setError('This invitation has expired or has already been used');
        } else {
          setInvitation(data);
        }
      } catch (err) {
        setError('Failed to validate invitation');
      } finally {
        setLoading(false);
      }
    }
    
    if (token) {
      validateToken();
    } else {
      setError('No invitation token provided');
      setLoading(false);
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!fullName.trim()) {
      showToast('Please enter your name', 'error');
      return;
    }
    
    if (password.length < 8) {
      showToast('Password must be at least 8 characters', 'error');
      return;
    }
    
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await registerWithInvitation(token, password, fullName);
      showToast('Account created successfully!', 'success');
      router.push('/');
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create account', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-stone-800 rounded-2xl mb-4">
            <HopOff className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-stone-800">Equine Manager</h1>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-8 text-center">
          <div className="animate-pulse text-stone-500">Validating invitation...</div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !invitation) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-stone-800 rounded-2xl mb-4">
            <HopOff className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-stone-800">Equine Manager</h1>
        </div>
        <div className="bg-white rounded-xl border border-red-200 p-8">
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <h2 className="text-lg font-semibold text-stone-800 mb-2">
              Invalid Invitation
            </h2>
            <p className="text-stone-500 mb-6">
              {error || 'This invitation link is not valid.'}
            </p>
            <Link
              href="/login"
              className="text-stone-600 hover:text-stone-800 font-medium"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Valid invitation - show registration form
  return (
    <div className="space-y-6">
      {/* Logo */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-stone-800 rounded-2xl mb-4">
          <HopOff className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-stone-800">Equine Manager</h1>
        <p className="text-stone-500 mt-1">Create your account</p>
      </div>

      {/* Invitation Info */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-green-800">
            You've been invited to join
          </p>
          <p className="text-sm text-green-700 mt-1">
            Email: <span className="font-medium">{invitation.email}</span>
          </p>
        </div>
      </div>

      {/* Registration Form */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-400 focus:border-transparent"
                placeholder="John Smith"
                autoComplete="name"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-12 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-400 focus:border-transparent"
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-400 focus:border-transparent"
                placeholder="Re-enter password"
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 bg-stone-800 text-white font-medium rounded-lg hover:bg-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
      </div>

      {/* Footer */}
      <p className="text-center text-sm text-stone-500">
        Already have an account?{' '}
        <Link href="/login" className="text-stone-700 hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}
