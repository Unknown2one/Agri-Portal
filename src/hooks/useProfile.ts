import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

export type UserRole = 'admin' | 'manager' | 'farmer' | 'officer';

export interface Profile {
  id: string;
  full_name: string | null;
  role: UserRole;
}

export const useProfile = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (!error && data) {
          setProfile(data as Profile);
        } else if (error && error.code === 'PGRST116') {
          // If profile doesn't exist, create a default one
          const newProfile = {
            id: user.id,
            full_name: user.email?.split('@')[0] || 'User',
            role: 'farmer'
          };
          await supabase.from('profiles').upsert(newProfile);
          setProfile(newProfile as Profile);
        }
      }
      setLoading(false);
    };

    fetchProfile();
  }, []);

  return { profile, loading };
};
