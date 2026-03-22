
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { User } from '@supabase/supabase-js';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const isConfigured = !!(import.meta as any).env?.VITE_SUPABASE_URL && !!(import.meta as any).env?.VITE_SUPABASE_ANON_KEY;
    
    // Check for guest mode in local storage
    const guestMode = localStorage.getItem('1flow_guest_mode') === 'true';
    setIsGuest(guestMode);

    if (!isConfigured) {
      setLoading(false);
      return;
    }

    // Check active sessions and sets the user
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error('Auth session error:', error);
        // If refresh token is invalid or not found, sign out to clear state and local storage
        const isTokenError = error.message?.includes('Refresh Token Not Found') || 
                            error.message?.includes('Invalid Refresh Token') ||
                            error.message?.includes('refresh_token_not_found') ||
                            error.message?.includes('invalid_grant');
        
        if (isTokenError) {
          console.warn('Stale session detected, clearing auth state...');
          supabase.auth.signOut().catch(() => {
            // Ignore sign out errors if session is already invalid
            localStorage.removeItem('supabase.auth.token'); // Fallback manual clear if needed
          }).finally(() => {
            setUser(null);
            setLoading(false);
          });
          return;
        }
      } else {
        setUser(session?.user ?? null);
        if (session?.user) {
          setIsGuest(false);
          localStorage.removeItem('1flow_guest_mode');
        }
      }
      setLoading(false);
    }).catch(err => {
      console.error('Auth session catch error:', err);
      setLoading(false);
    });

    // Listen for changes on auth state (logged in, signed out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state change event:', event);
      
      if (event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
        setUser(session?.user ?? null);
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        setUser(session?.user ?? null);
        if (session?.user) {
          setIsGuest(false);
          localStorage.removeItem('1flow_guest_mode');
        }
      } else if (session?.user) {
        setUser(session.user);
        setIsGuest(false);
        localStorage.removeItem('1flow_guest_mode');
      } else {
        setUser(null);
      }
      
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const setGuestMode = (value: boolean) => {
    setIsGuest(value);
    if (value) {
      localStorage.setItem('1flow_guest_mode', 'true');
    } else {
      localStorage.removeItem('1flow_guest_mode');
    }
  };

  return { user, isGuest, loading, setGuestMode };
}
