'use client';

import { useRouter } from 'next/navigation';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import LightRays from '@/components/shared/LightRays';
import StarBorder from '@/components/shared/StarBorder';

export default function Home() {
  const router = useRouter();
  const cards = [
    {
      id: 'onboarding',
      icon: 'rocket_launch',
      title: 'Onboarding Flow',
      description: 'AI-powered business onboarding system',
      href: '/step1'
    },
    {
      id: 'compliance',
      icon: 'security',
      title: 'Compliance Dashboard',
      description: 'Intelligent compliance management platform',
      href: '/compliance'
    },
    {
      id: 'hub',
      icon: 'hub',
      title: 'TrustNet Hub',
      description: 'Verified business network ecosystem',
      href: '/trustnet'
    }
  ];

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden">
      {/* 背景光效层 */}
      <div className="absolute inset-0 z-0">
        <LightRays
          raysOrigin="top-center"
          raysColor="#ffffff"
          raysSpeed={1}
          lightSpread={1}
          rayLength={2}
          followMouse={true}
          mouseInfluence={0.1}
          pulsating={false}
          fadeDistance={1.0}
          saturation={1.0}
        />
      </div>

      <div className="layout-container flex h-full grow flex-col relative z-10">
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
              {cards.map((card) => (
                <Card
                  key={card.id}
                  data-card={card.id}
                  className="p-6 text-center transition-all duration-300 hover:scale-105 hover:border-white/30"
                  style={{ width: '100%' }}
                >
                <div className="mb-4">
                    <span className="material-symbols-outlined text-4xl text-primary">{card.icon}</span>
                </div>
                  <h3 className="text-lg font-semibold text-text-primary mb-2" style={{ width: '100%' }}>
                    {card.title}
                  </h3>
                <p className="text-sm text-text-secondary mb-4" style={{ width: '100%' }}>
                    {card.description}
                </p>
                  <StarBorder
                    as="div"
                    color="#ffffff"
                    speed="5s"
                    thickness={3}
                    className="w-full"
                  >
                    <Button 
                      variant="primary" 
                      size="sm" 
                      className="w-full"
                      onClick={() => router.push(card.href)}
                    >
                      Enter
                    </Button>
                  </StarBorder>
              </Card>
              ))}
            </div>
        </div>
      </main>
      </div>
    </div>
  );
}
