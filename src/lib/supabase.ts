import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Create client only if credentials are available
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createBrowserClient(supabaseUrl, supabaseAnonKey)
  : null as any; // Will be properly initialized at runtime

// Helper to handle Supabase errors
export function handleSupabaseError(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    return (error as { message: string }).message;
  }
  return 'An unexpected error occurred';
}

// ============================================
// AUTH HELPERS (Client-side)
// ============================================

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  
  if (error) throw new Error(error.message);
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function signUp(email: string, password: string, fullName: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });
  
  if (error) throw new Error(error.message);
  return data;
}

export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw new Error(error.message);
  return session;
}

export async function getUser() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) return null;
  return user;
}

// Check invitation token
export async function checkInvitation(token: string) {
  const { data, error } = await supabase
    .rpc('check_invitation', { p_token: token });
  
  if (error) throw new Error(error.message);
  return data?.[0] || null;
}

// Complete registration with invitation
export async function registerWithInvitation(
  token: string,
  password: string,
  fullName: string
) {
  // First, check the invitation
  const invitation = await checkInvitation(token);
  
  if (!invitation || !invitation.is_valid) {
    throw new Error('Invalid or expired invitation');
  }
  
  // Sign up the user
  const { data: authData, error: signUpError } = await supabase.auth.signUp({
    email: invitation.email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });
  
  if (signUpError) throw new Error(signUpError.message);
  
  if (!authData.user) {
    throw new Error('Failed to create user');
  }
  
  // Accept the invitation (creates profile with full_name)
  const { data: accepted, error: acceptError } = await supabase
    .rpc('accept_invitation', { 
      p_token: token, 
      p_user_id: authData.user.id,
      p_full_name: fullName
    });
  
  if (acceptError) throw new Error(acceptError.message);
  
  if (!accepted) {
    throw new Error('Failed to complete registration');
  }
  
  return authData;
}
