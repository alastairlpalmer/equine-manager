'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  Mail,
  Copy,
  Check,
  Clock,
  UserCheck,
  Shield,
  User,
  Trash2,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { formatDateTime } from '@/lib/utils';

interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
}

interface Invitation {
  id: string;
  email: string;
  role: string;
  token: string;
  invited_at: string;
  expires_at: string;
  accepted_at: string | null;
}

export default function UsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  
  // Invite modal
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('staff');
  const [inviting, setInviting] = useState(false);
  
  // Copy link state
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        setCurrentUser(profile);
      }

      // Get all users
      const { data: usersData, error: usersError } = await supabase
        .from('user_profiles')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (usersError) throw usersError;
      setUsers(usersData || []);

      // Get pending invitations
      const { data: invitationsData, error: invitationsError } = await supabase
        .from('invitations')
        .select('*')
        .is('accepted_at', null)
        .order('invited_at', { ascending: false });
      
      if (invitationsError) throw invitationsError;
      setInvitations(invitationsData || []);
    } catch (err) {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  }

  const generateToken = () => {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  };

  const handleInvite = async () => {
    if (!inviteEmail.trim()) {
      showToast('Please enter an email address', 'error');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteEmail)) {
      showToast('Please enter a valid email address', 'error');
      return;
    }

    // Check if email already has account
    const existingUser = users.find(u => u.email.toLowerCase() === inviteEmail.toLowerCase());
    if (existingUser) {
      showToast('This email already has an account', 'error');
      return;
    }

    // Check if email already has pending invitation
    const existingInvite = invitations.find(
      i => i.email.toLowerCase() === inviteEmail.toLowerCase() && new Date(i.expires_at) > new Date()
    );
    if (existingInvite) {
      showToast('This email already has a pending invitation', 'error');
      return;
    }

    setInviting(true);
    try {
      const token = generateToken();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

      const { error } = await supabase
        .from('invitations')
        .insert({
          email: inviteEmail.toLowerCase(),
          token,
          role: inviteRole,
          invited_by: currentUser?.id,
          expires_at: expiresAt.toISOString(),
        });

      if (error) throw error;

      showToast('Invitation created successfully', 'success');
      setShowInviteModal(false);
      setInviteEmail('');
      setInviteRole('staff');
      loadData();
    } catch (err) {
      showToast('Failed to create invitation', 'error');
    } finally {
      setInviting(false);
    }
  };

  const copyInviteLink = async (token: string) => {
    const link = `${window.location.origin}/register/${token}`;
    await navigator.clipboard.writeText(link);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
    showToast('Invitation link copied!', 'success');
  };

  const deleteInvitation = async (id: string) => {
    try {
      const { error } = await supabase
        .from('invitations')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      
      setInvitations(prev => prev.filter(i => i.id !== id));
      showToast('Invitation deleted', 'success');
    } catch (err) {
      showToast('Failed to delete invitation', 'error');
    }
  };

  const isAdmin = currentUser?.role === 'admin';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-stone-500">Loading...</div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="card p-8 text-center">
        <Shield className="w-12 h-12 text-stone-400 mx-auto mb-4" />
        <h2 className="text-lg font-semibold text-stone-800">Admin Access Required</h2>
        <p className="text-stone-500 mt-2">You need administrator privileges to manage users.</p>
        <Link href="/" className="btn btn-primary mt-4">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="btn btn-ghost p-2">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="page-title">User Management</h1>
            <p className="page-description">Manage users and send invitations</p>
          </div>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          className="btn btn-primary"
        >
          <Plus className="w-4 h-4" />
          Invite User
        </button>
      </div>

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <div className="card">
          <div className="card-header flex items-center gap-2">
            <Clock className="w-5 h-5 text-stone-600" />
            <h2 className="font-semibold text-stone-800">Pending Invitations</h2>
            <span className="badge bg-yellow-100 text-yellow-700">{invitations.length}</span>
          </div>
          <div className="divide-y divide-stone-100">
            {invitations.map((invite) => {
              const isExpired = new Date(invite.expires_at) < new Date();
              return (
                <div key={invite.id} className="px-5 py-4 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-stone-400" />
                      <span className="font-medium text-stone-800">{invite.email}</span>
                      <span className={`badge ${invite.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-stone-100 text-stone-600'}`}>
                        {invite.role}
                      </span>
                      {isExpired && (
                        <span className="badge bg-red-100 text-red-700">Expired</span>
                      )}
                    </div>
                    <div className="text-xs text-stone-500 mt-1">
                      Invited {formatDateTime(invite.invited_at)}
                      {!isExpired && ` • Expires ${formatDateTime(invite.expires_at)}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!isExpired && (
                      <button
                        onClick={() => copyInviteLink(invite.token)}
                        className="btn btn-secondary btn-sm"
                        title="Copy invitation link"
                      >
                        {copiedToken === invite.token ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    )}
                    <button
                      onClick={() => deleteInvitation(invite.id)}
                      className="btn btn-ghost btn-sm text-red-600"
                      title="Delete invitation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Users List */}
      <div className="card">
        <div className="card-header flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-stone-600" />
          <h2 className="font-semibold text-stone-800">Active Users</h2>
          <span className="badge bg-stone-100 text-stone-600">{users.length}</span>
        </div>
        {users.length === 0 ? (
          <div className="card-body text-center text-stone-500 py-8">
            No users yet. Send an invitation to get started.
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-stone-100 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-stone-600" />
                        </div>
                        <div>
                          <div className="font-medium text-stone-800">
                            {user.full_name || 'Unnamed'}
                            {user.id === currentUser?.id && (
                              <span className="text-xs text-stone-500 ml-2">(you)</span>
                            )}
                          </div>
                          <div className="text-xs text-stone-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${
                        user.role === 'admin' 
                          ? 'bg-purple-100 text-purple-700' 
                          : 'bg-stone-100 text-stone-600'
                      }`}>
                        {user.role === 'admin' && <Shield className="w-3 h-3 mr-1" />}
                        {user.role}
                      </span>
                    </td>
                    <td className="text-stone-600">
                      {formatDateTime(user.created_at)}
                    </td>
                    <td>
                      <span className={`badge ${
                        user.is_active 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invite Modal */}
      <Modal
        isOpen={showInviteModal}
        onClose={() => { setShowInviteModal(false); setInviteEmail(''); }}
        title="Invite New User"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowInviteModal(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleInvite}
              disabled={inviting}
            >
              {inviting ? 'Sending...' : 'Send Invitation'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-stone-500">
            Enter the email address of the person you want to invite. They'll receive a link to create their account.
          </p>
          
          <div>
            <label className="label">Email Address *</label>
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="input"
              placeholder="user@example.com"
            />
          </div>

          <div>
            <label className="label">Role</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="input"
            >
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
            <p className="text-xs text-stone-500 mt-1">
              Admins can manage users and invitations. Staff have full access to all other features.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
