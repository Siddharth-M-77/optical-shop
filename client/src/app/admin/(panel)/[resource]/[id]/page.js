'use client';

import { use } from 'react';
import { notFound } from 'next/navigation';
import ResourceForm from '@/components/admin/ResourceForm';
import { RESOURCES } from '@/components/admin/resources';

export default function ResourceEditPage({ params }) {
  const { resource, id } = use(params);
  const config = RESOURCES[resource];
  if (!config) notFound();
  return <ResourceForm key={`${resource}-${id}`} rkey={resource} config={config} id={id} />;
}
