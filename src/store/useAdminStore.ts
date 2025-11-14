import { create } from 'zustand';
import { getSupabase } from '../lib/supabase';

interface AdminState {
  isAdmin: boolean;
  checking: boolean;
  checkAdmin: () => Promise<void>;
}

export const useAdminStore = create<AdminState>((set) => ({
  isAdmin: false,
  checking: true,
  checkAdmin: async () => {
    try {
      const supabase = getSupabase();
      
      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Admin check timeout')), 3000)
      );
      
      const adminCheckPromise = supabase.auth.getUser();
      
      const { data: { user } } = await Promise.race([adminCheckPromise, timeoutPromise]) as any;
      
      if (!user) {
        set({ isAdmin: false, checking: false });
        return;
      }

      // Check if user is admin by looking in admins table
      const { data } = await supabase
        .from('admins')
        .select('id')
        .eq('id', user.id)
        .single();

      set({ isAdmin: !!data, checking: false });
    } catch (error) {
      console.error('Error checking admin status:', error);
      set({ isAdmin: false, checking: false });
    }
  },
}));