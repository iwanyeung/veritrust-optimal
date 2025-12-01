'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Card } from '@/components/shared/Card';

interface DatabaseRecordDetail {
  id: string;
  entityName: string;
  entityType: 'company' | 'individual';
  jurisdiction: string;
  status: 'active' | 'sanctioned' | 'pep' | 'cleared';
  riskScore: number;
  dataSource: string;
  lastUpdated: string;
  details: {
    registrationNumber?: string;
    dateOfBirth?: string;
    nationality?: string;
    address?: string;
    sanctions?: string[];
    pepDetails?: string;
  };
}

const mockRecordDetail: DatabaseRecordDetail = {
  id: 'db1',
  entityName: 'Tech Corp Ltd',
  entityType: 'company',
  jurisdiction: 'Hong Kong',
  status: 'active',
  riskScore: 15,
  dataSource: 'Company Registry',
  lastUpdated: '2024-11-30T10:00:00Z',
  details: {
    registrationNumber: 'HK-12345678',
    address: '123 Main Street, Central, Hong Kong',
  },
};

const statusMap: Record<DatabaseRecordDetail['status'], { label: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  active: { label: 'Active', type: 'success' },
  sanctioned: { label: 'Sanctioned', type: 'error' },
  pep: { label: 'PEP', type: 'warning' },
  cleared: { label: 'Cleared', type: 'success' },
};

export default function DatabaseDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [record] = useState<DatabaseRecordDetail>(mockRecordDetail);

  const getRiskColor = (score: number) => {
    if (score >= 70) return 'text-red-500';
    if (score >= 40) return 'text-amber-500';
    return 'text-primary';
  };

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center size-10 rounded-lg bg-card-dark text-text-secondary hover:text-text-primary transition-colors"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div>
            <h2 className="text-text-primary text-xl font-bold leading-tight">{record.entityName}</h2>
            <p className="text-text-secondary text-sm capitalize">{record.entityType} • {record.jurisdiction}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge
            status={statusMap[record.status].type}
            label={statusMap[record.status].label}
          />
          <div className={`text-2xl font-bold ${getRiskColor(record.riskScore)}`}>
            Risk: {record.riskScore}
          </div>
        </div>
      </header>

      <div className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Entity Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Entity Name</p>
                  <p className="text-text-primary">{record.entityName}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Type</p>
                  <p className="text-text-primary capitalize">{record.entityType}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Jurisdiction</p>
                  <p className="text-text-primary">{record.jurisdiction}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Data Source</p>
                  <p className="text-text-primary">{record.dataSource}</p>
                </div>
                {record.details.registrationNumber && (
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Registration Number</p>
                    <p className="text-text-primary font-mono">{record.details.registrationNumber}</p>
                  </div>
                )}
                {record.details.dateOfBirth && (
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Date of Birth</p>
                    <p className="text-text-primary">{record.details.dateOfBirth}</p>
                  </div>
                )}
                {record.details.nationality && (
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Nationality</p>
                    <p className="text-text-primary">{record.details.nationality}</p>
                  </div>
                )}
                {record.details.address && (
                  <div className="md:col-span-2">
                    <p className="text-text-secondary text-sm font-medium mb-1">Address</p>
                    <p className="text-text-primary">{record.details.address}</p>
                  </div>
                )}
              </div>
            </Card>

            {record.details.sanctions && record.details.sanctions.length > 0 && (
              <Card className="p-6 border-red-500/50">
                <h3 className="text-red-500 text-lg font-bold mb-4">Sanctions Information</h3>
                <ul className="space-y-2">
                  {record.details.sanctions.map((sanction, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-red-500 text-sm mt-0.5">warning</span>
                      <span className="text-text-primary text-sm">{sanction}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {record.details.pepDetails && (
              <Card className="p-6 border-amber-500/50">
                <h3 className="text-amber-500 text-lg font-bold mb-4">PEP Information</h3>
                <p className="text-text-primary">{record.details.pepDetails}</p>
              </Card>
            )}
          </div>

          <div className="flex flex-col gap-6">
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Risk Assessment</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-text-secondary text-sm font-medium">Risk Score</p>
                    <span className={`text-xl font-bold ${getRiskColor(record.riskScore)}`}>
                      {record.riskScore}
                    </span>
                  </div>
                  <div className="h-2 bg-card-dark rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        record.riskScore >= 70
                          ? 'bg-red-500'
                          : record.riskScore >= 40
                          ? 'bg-amber-500'
                          : 'bg-primary'
                      }`}
                      style={{ width: `${record.riskScore}%` }}
                    />
                  </div>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Status</p>
                  <StatusBadge
                    status={statusMap[record.status].type}
                    label={statusMap[record.status].label}
                  />
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Last Updated</p>
                  <p className="text-text-primary text-sm">
                    {new Date(record.lastUpdated).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
