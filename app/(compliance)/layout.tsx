import { Navigation } from '@/components/shared/Navigation';

export default function ComplianceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden">
      <div className="layout-container flex h-full grow flex-col">
        <Navigation />
        {children}
      </div>
    </div>
  );
}

