import { useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabaseSync';

// Quyền admin nằm trong app_metadata của tài khoản Supabase (người dùng không tự sửa được).
// Việc ẩn giao diện chỉ để tiện dùng; khóa thật nằm ở supabase_admin_lock.sql.
const isAdminSession = (session: Session | null): boolean =>
  session?.user?.app_metadata?.role === 'admin';

export function useAdmin(syncNonce: number): boolean {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setIsAdmin(false);
      return;
    }
    client.auth.getSession().then(({ data }) => setIsAdmin(isAdminSession(data.session)));
    const { data } = client.auth.onAuthStateChange((_event, session) =>
      setIsAdmin(isAdminSession(session))
    );
    return () => data.subscription.unsubscribe();
  }, [syncNonce]);

  return isAdmin;
}

export async function signInAdmin(email: string, password: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Chưa cấu hình máy chủ đồng bộ.');
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    throw new Error(
      /invalid login/i.test(error.message)
        ? 'Sai email hoặc mật khẩu.'
        : `Không đăng nhập được: ${error.message}`
    );
  }
  if (!isAdminSession(data.session)) {
    await client.auth.signOut({ scope: 'local' });
    throw new Error('Tài khoản này chưa được cấp quyền admin.');
  }
}

export async function signOutAdmin(): Promise<void> {
  await getSupabaseClient()?.auth.signOut({ scope: 'local' });
}
