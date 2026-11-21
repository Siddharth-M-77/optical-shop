'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { KeyRound, Loader2 } from 'lucide-react';
import { auth } from '@/lib/admin-api';
import { useAdmin } from '@/components/admin/AdminShell';
import { Card, PageHeader } from '@/components/admin/ui';

export default function AccountPage() {
  const router = useRouter();
  const { user } = useAdmin();
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNew] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirm) return toast.error('New passwords do not match');
    setSaving(true);
    try {
      await auth.changePassword({ currentPassword, newPassword });
      toast.success('Password changed — please sign in again');
      router.replace('/admin/login');
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="My account" subtitle={`${user?.name} · ${user?.email} · ${user?.role}`} />
      <Card title="Change password" description="Use at least 8 characters with a mix of letters, numbers and symbols." className="max-w-lg">
        <form onSubmit={submit} className="space-y-4">
          {[
            ['Current password', currentPassword, setCurrent, 'current-password'],
            ['New password', newPassword, setNew, 'new-password'],
            ['Confirm new password', confirm, setConfirm, 'new-password'],
          ].map(([label, value, set, ac]) => (
            <label key={label} className="block">
              <span className="mb-1.5 block text-xs font-semibold text-neutral-600">{label}</span>
              <input type="password" required autoComplete={ac} value={value} onChange={(e) => set(e.target.value)} className="input" />
            </label>
          ))}
          <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            Update password
          </button>
        </form>
      </Card>
    </div>
  );
}
