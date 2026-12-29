import { Suspense } from 'react';
import { ProductsPanel } from '@/components/dashboard/products-panel';

export default function ProductsPage() {
  return (
    <Suspense>
      <ProductsPanel />
    </Suspense>
  );
}
