'use client';

import { useState } from 'react';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';

export default function WorkflowEditorPage() {
  const [workflows] = useState([
    { id: 'wf1', name: 'Standard KYC Workflow', status: 'active', lastModified: '2024-11-30' },
    { id: 'wf2', name: 'High Risk Review Workflow', status: 'active', lastModified: '2024-11-28' },
    { id: 'wf3', name: 'Fast Track Approval', status: 'draft', lastModified: '2024-11-25' },
  ]);

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <h2 className="text-text-primary text-xl font-bold leading-tight">Workflow Builder</h2>
        <div className="flex items-center gap-3 ml-4 flex-1 justify-end">
          <Button variant="primary" size="md" className="flex-shrink-0">
            <span className="material-symbols-outlined mr-2">add</span>
            New Workflow
          </Button>
          <button className="relative flex cursor-pointer items-center justify-center rounded-lg h-10 w-10 min-w-[40px] min-h-[40px] bg-card-dark text-text-secondary hover:text-text-primary transition-colors duration-200 flex-shrink-0">
            <span className="material-symbols-outlined text-xl">notifications</span>
            <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-primary text-black text-[10px] font-semibold leading-none">
              3
            </span>
          </button>
          <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 flex-shrink-0" />
        </div>
      </header>

      <div className="p-8">
        <div className="mb-6">
          <p className="text-text-secondary mb-4">
            No-Code Workflow Editor allows you to create and manage compliance workflows visually.
            Drag and drop nodes to build your workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {workflows.map((workflow) => (
            <Card key={workflow.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-text-primary text-lg font-bold">{workflow.name}</h3>
                <span className={`px-2 py-1 rounded text-xs ${
                  workflow.status === 'active' ? 'bg-primary/20 text-primary' : 'bg-text-secondary/20 text-text-secondary'
                }`}>
                  {workflow.status}
                </span>
              </div>
              <p className="text-text-secondary text-sm mb-4">
                Last modified: {workflow.lastModified}
              </p>
              <div className="flex gap-2">
                <Button variant="primary" size="sm" className="flex-1">
                  Edit
                </Button>
                <Button variant="secondary" size="sm" className="flex-1">
                  Duplicate
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-8">
          <div className="text-center">
            <span className="material-symbols-outlined text-text-secondary text-6xl mb-4">
              account_tree
            </span>
            <h3 className="text-text-primary text-xl font-bold mb-2">Workflow Editor</h3>
            <p className="text-text-secondary mb-6">
              The visual workflow editor will be implemented here using a drag-and-drop library like React Flow.
            </p>
            <Button variant="primary" size="md">
              <span className="material-symbols-outlined mr-2">add</span>
              Create New Workflow
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
