'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';

interface RoleDetail {
  id: string;
  name: string;
  description: string;
  members: Array<{
    id: string;
    name: string;
    email: string;
    joinedAt: string;
  }>;
  permissions: Array<{
    id: string;
    name: string;
    description: string;
    category: string;
  }>;
  status: 'active' | 'inactive';
  createdAt: string;
}

const mockRoleDetail: RoleDetail = {
  id: 'role1',
  name: 'Compliance Officer',
  description: 'Full access to compliance operations and review processes',
  members: [
    { id: 'user1', name: 'Sarah Johnson', email: 'sarah.j@example.com', joinedAt: '2024-01-20T00:00:00Z' },
    { id: 'user2', name: 'David Lee', email: 'david.lee@example.com', joinedAt: '2024-02-15T00:00:00Z' },
  ],
  permissions: [
    { id: 'perm1', name: 'View Applicants', description: 'View all applicant information', category: 'Applicants' },
    { id: 'perm2', name: 'Review Applicants', description: 'Review and process applications', category: 'Applicants' },
    { id: 'perm3', name: 'Approve Applicants', description: 'Approve or reject applications', category: 'Applicants' },
    { id: 'perm4', name: 'Manage Documents', description: 'Upload, verify, and manage documents', category: 'Documents' },
    { id: 'perm5', name: 'View Reports', description: 'Access compliance reports and analytics', category: 'Reports' },
  ],
  status: 'active',
  createdAt: '2024-01-15T00:00:00Z',
};

const permissionCategories = ['Applicants', 'Documents', 'E-Signatures', 'Team Roles', 'Database', 'Reports', 'Settings'];

export default function RoleConfigurationPage() {
  const router = useRouter();
  const params = useParams();
  const [role] = useState<RoleDetail>(mockRoleDetail);
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(
    new Set(role.permissions.map((p) => p.id))
  );

  const togglePermission = (permissionId: string) => {
    const newSelected = new Set(selectedPermissions);
    if (newSelected.has(permissionId)) {
      newSelected.delete(permissionId);
    } else {
      newSelected.add(permissionId);
    }
    setSelectedPermissions(newSelected);
  };

  const groupedPermissions = permissionCategories.map((category) => ({
    category,
    permissions: role.permissions.filter((p) => p.category === category),
  }));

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
            <h2 className="text-text-primary text-xl font-bold leading-tight">{role.name}</h2>
            <p className="text-text-secondary text-sm">{role.description}</p>
          </div>
        </div>
        <StatusBadge
          status={role.status === 'active' ? 'success' : 'pending'}
          label={role.status.charAt(0).toUpperCase() + role.status.slice(1)}
        />
      </header>

      <div className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Permissions */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Permissions</h3>
              <div className="space-y-6">
                {groupedPermissions.map((group) => (
                  group.permissions.length > 0 && (
                    <div key={group.category}>
                      <h4 className="text-text-primary font-medium mb-3">{group.category}</h4>
                      <div className="space-y-2">
                        {group.permissions.map((permission) => (
                          <label
                            key={permission.id}
                            className="flex items-start gap-3 p-3 rounded-lg bg-card-dark border border-border-dark hover:border-primary/50 transition-colors cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              className="mt-1 size-5 cursor-pointer rounded border-white/20 bg-white/5 text-primary focus:ring-primary"
                              checked={selectedPermissions.has(permission.id)}
                              onChange={() => togglePermission(permission.id)}
                            />
                            <div className="flex-1">
                              <p className="text-text-primary font-medium">{permission.name}</p>
                              <p className="text-text-secondary text-xs">{permission.description}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  )
                ))}
              </div>
            </Card>

            {/* Members */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Members ({role.members.length})</h3>
              <div className="space-y-3">
                {role.members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-card-dark border border-border-dark"
                  >
                    <div>
                      <p className="text-text-primary font-medium">{member.name}</p>
                      <p className="text-text-secondary text-xs">{member.email}</p>
                    </div>
                    <button className="text-text-secondary hover:text-red-500 transition-colors">
                      <span className="material-symbols-outlined">remove_circle</span>
                    </button>
                  </div>
                ))}
                <button className="w-full p-4 rounded-lg border-2 border-dashed border-border-dark text-text-secondary hover:border-primary hover:text-primary transition-colors">
                  <span className="material-symbols-outlined mr-2">person_add</span>
                  Add Member
                </button>
              </div>
            </Card>
          </div>

          <div className="flex flex-col gap-6">
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Role Information</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Status</p>
                  <StatusBadge
                    status={role.status === 'active' ? 'success' : 'pending'}
                    label={role.status.charAt(0).toUpperCase() + role.status.slice(1)}
                  />
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Created At</p>
                  <p className="text-text-primary text-sm">
                    {new Date(role.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Total Permissions</p>
                  <p className="text-text-primary">{selectedPermissions.size}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Actions</h3>
              <div className="space-y-3">
                <Button variant="primary" size="md" className="w-full">
                  Save Changes
                </Button>
                <Button variant="secondary" size="md" className="w-full">
                  Cancel
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
