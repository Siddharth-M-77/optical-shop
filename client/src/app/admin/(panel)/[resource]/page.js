'use client';

import { use } from 'react';
import { notFound } from 'next/navigation';
import ResourceList from '@/components/admin/ResourceList';
import { RESOURCES } from '@/components/admin/resources';

export default function ResourceListPage({ params }) {
  const { resource } = use(params);
  const config = RESOURCES[resource];
  if (!config) notFound();
  return <ResourceList key={resource} rkey={resource} config={config} />;
}
