import Link from 'next/link';
import { Navigation } from '@/components/shared/Navigation';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';

export default function Home() {
  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden">
      <div className="layout-container flex h-full grow flex-col">
        <Navigation />
        
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="w-full" style={{ maxWidth: '896px' }}>
            <div className="text-center mb-12" style={{ width: '100%' }}>
              <h1 className="text-4xl font-bold text-text-primary mb-4" style={{ width: '100%' }}>
                Welcome to VeriTrust
          </h1>
              <p className="text-text-secondary text-lg mb-2" style={{ width: '100%' }}>
                Onboard at the Speed of Trust
              </p>
              <p className="text-text-secondary text-sm" style={{ width: '100%' }}>
                Global business intelligent trust layer
          </p>
        </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" style={{ width: '100%' }}>
              <Card className="p-6 text-center" style={{ width: '100%' }}>
                <div className="mb-4">
                  <span className="material-symbols-outlined text-4xl text-primary">rocket_launch</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2" style={{ width: '100%' }}>Onboarding Flow</h3>
                <p className="text-sm text-text-secondary mb-4" style={{ width: '100%' }}>
                  AI-powered business onboarding system
                </p>
                <Link href="/step1">
                  <Button variant="primary" size="sm" className="w-full">
                    Enter
                  </Button>
                </Link>
              </Card>

              <Card className="p-6 text-center" style={{ width: '100%' }}>
                <div className="mb-4">
                  <span className="material-symbols-outlined text-4xl text-primary">security</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2" style={{ width: '100%' }}>Compliance Dashboard</h3>
                <p className="text-sm text-text-secondary mb-4" style={{ width: '100%' }}>
                  Intelligent compliance management platform
                </p>
                <Link href="/compliance">
                  <Button variant="primary" size="sm" className="w-full">
                    Enter
                  </Button>
                </Link>
              </Card>

              <Card className="p-6 text-center" style={{ width: '100%' }}>
                <div className="mb-4">
                  <span className="material-symbols-outlined text-4xl text-primary">hub</span>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2" style={{ width: '100%' }}>TrustNet Hub</h3>
                <p className="text-sm text-text-secondary mb-4" style={{ width: '100%' }}>
                  Verified business network ecosystem
                </p>
                <Link href="/trustnet">
                  <Button variant="primary" size="sm" className="w-full">
                    Enter
                  </Button>
                </Link>
              </Card>
            </div>
        </div>
      </main>
      </div>
    </div>
  );
}
