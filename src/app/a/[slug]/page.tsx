import { Suspense } from 'react';
import TenantReceptionistLoader from '@/components/saas/TenantReceptionistLoader';

export default function HostedAssistantPage() {
  return (
    <Suspense fallback={null}>
      <TenantReceptionistLoader paramName="slug" />
    </Suspense>
  );
}
