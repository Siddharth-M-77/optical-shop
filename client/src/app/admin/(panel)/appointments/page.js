'use client';

import { Suspense } from 'react';
import LeadsPage from '@/components/admin/LeadsPage';

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LeadsPage kind="appointments" />
    </Suspense>
  );
}
