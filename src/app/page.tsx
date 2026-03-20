'use client';

import dynamic from 'next/dynamic';

const TemplateBuilder = dynamic(
  () => import('@/components/TemplateBuilder'),
  { ssr: false, loading: () => (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <p className="text-gray-500">로딩 중...</p>
    </div>
  )}
);

export default function Home() {
  return <TemplateBuilder />;
}
