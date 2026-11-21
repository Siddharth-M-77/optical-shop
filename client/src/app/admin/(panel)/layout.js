import { getSettings } from '@/lib/api';
import AdminShell from '@/components/admin/AdminShell';

export default async function PanelLayout({ children }) {
  const settings = await getSettings();
  return <AdminShell shopName={settings?.shopName || 'Admin'}>{children}</AdminShell>;
}
