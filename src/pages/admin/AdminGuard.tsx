import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSupabase, hasSupabaseEnv, isAdmin } from '../../lib/supabase';
import { useStore } from '../../store/useStore';

interface Props {
  children: React.ReactNode;
}

const AdminGuard: React.FC<Props> = ({ children }) => {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      console.log('AdminGuard: Checking access...');

      if (!hasSupabaseEnv()) {
        console.log('AdminGuard: No Supabase env');
        setAllowed(false);
        setChecking(false);
        navigate('/login', { replace: true });
        return;
      }
      const supabase = getSupabase();
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUser = sessionData.session?.user;
      console.log('AdminGuard: Session data', { currentUser: currentUser?.id });

      if (!currentUser) {
        console.log('AdminGuard: No authenticated session');
        setAllowed(false);
        setChecking(false);
        navigate('/login', { replace: true });
        return;
      }
      console.log('AdminGuard: Checking admin status for user ID:', currentUser.id);
      // TEMPORARY BYPASS: Allow access for admin@test.com
      const ok = currentUser.email === 'admin@test.com' || await isAdmin(currentUser.id);
      console.log('AdminGuard: Admin check result:', ok);
      if (!active) return;
      setAllowed(ok);
      setChecking(false);
      if (!ok) {
        navigate('/', { replace: true });
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-gray-700">Checking admin access…</div>
      </div>
    );
  }

  if (!allowed) return null;
  return <>{children}</>;
};

export default AdminGuard;
