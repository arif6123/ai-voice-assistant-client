import { Suspense } from 'react';
import TenantReceptionistLoader from '@/components/saas/TenantReceptionistLoader';

export default function EmbedWidgetPage() {
  return (
    <Suspense fallback={null}>
      <TenantReceptionistLoader paramName="publicKey" mode="widget" />
    </Suspense>
  );
}
