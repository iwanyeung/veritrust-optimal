'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DataTable, Column } from '@/components/compliance/DataTable';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Card } from '@/components/shared/Card';

interface Role {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  permissions: string[];
  status: 'active' | 'inactive';
  createdAt: string;
}

const mockRoles: Role[] = [
  {
    id: 'role1',
    name: 'Compliance Officer',
    description: 'Full access to compliance operations and review processes',
    memberCount: 5,
    permissions: ['view_applicants', 'review_applicants', 'approve_applicants', 'manage_documents', 'view_reports'],
    status: 'active',
    createdAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'role2',
    name: 'Reviewer',
    description: 'Can review and flag applications for further review',
    memberCount: 12,
    permissions: ['view_applicants', 'review_applicants', 'flag_applicants'],
    status: 'active',
    createdAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'role3',
    name: 'Viewer',
    description: 'Read-only access to compliance data',
    memberCount: 8,
    permissions: ['view_applicants', 'view_documents', 'view_reports'],
    status: 'active',
    createdAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'role4',
    name: 'Admin',
    description: 'Full system administration access',
    memberCount: 2,
    permissions: ['*'],
    status: 'active',
    createdAt: '2024-01-10T00:00:00Z',
  },
];

export default function TeamRolesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRoles = useMemo(() => {
    return mockRoles.filter((role) => {
      return (
        searchQuery === '' ||
        role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        role.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [searchQuery]);

  const handleRowClick = (role: Role) => {
    router.push(`/compliance/team-roles/${role.id}`);
  };

  const columns: Column<Role>[] = [
    {
      key: 'name',
      label: 'Role Name',
      render: (item) => (
        <Link
          href={`/compliance/team-roles/${item.id}`}
          className="text-primary hover:underline font-medium"
          onClick={(e) => e.stopPropagation()}
        >
          {item.name}
        </Link>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (item) => <span className="text-text-primary">{item.description}</span>,
    },
    {
      key: 'memberCount',
      label: 'Members',
      render: (item) => <span className="text-text-primary">{item.memberCount}</span>,
    },
    {
      key: 'permissions',
      label: 'Permissions',
      render: (item) => (
        <span className="text-text-secondary text-sm">
          {item.permissions.length === 1 && item.permissions[0] === '*' ? 'All Permissions' : `${item.permissions.length} permissions`}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (item) => (
        <StatusBadge
          status={item.status === 'active' ? 'success' : 'pending'}
          label={item.status.charAt(0).toUpperCase() + item.status.slice(1)}
        />
      ),
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <h2 className="text-text-primary text-xl font-bold leading-tight">Team Roles Management</h2>
        <div className="flex items-center gap-3 ml-4 flex-1 justify-end">
          <label className="flex flex-col !h-10 max-w-[280px] flex-shrink-0">
            <div className="flex items-stretch rounded-lg h-full focus-within:ring-2 focus-within:ring-primary/50 focus-within:outline-none">
              <div className="text-text-secondary flex items-center justify-center pl-3 pr-3 bg-card-dark rounded-l-lg min-w-[44px] flex-shrink-0">
                <span className="material-symbols-outlined text-text-secondary text-xl">
                  search
                </span>
              </div>
              <input
                className="flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-text-primary focus:outline-0 border-none bg-card-dark h-full placeholder:text-text-secondary p-2 text-sm font-normal leading-normal"
                placeholder="Search roles..."
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </label>
          <Link
            href="/compliance/team-roles/new"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium flex-shrink-0"
          >
            <span className="material-symbols-outlined text-lg">add</span>
            <span>New Role</span>
          </Link>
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Total Roles</p>
            <p className="text-text-primary text-2xl font-bold">{mockRoles.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Active Roles</p>
            <p className="text-primary text-2xl font-bold">
              {mockRoles.filter((r) => r.status === 'active').length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Total Members</p>
            <p className="text-text-primary text-2xl font-bold">
              {mockRoles.reduce((sum, role) => sum + role.memberCount, 0)}
            </p>
          </Card>
        </div>

        <Card className="p-0">
          <DataTable
            data={filteredRoles}
            columns={columns}
            onRowClick={handleRowClick}
            getRowId={(item) => item.id}
            emptyMessage="No roles found"
          />
        </Card>
      </div>
    </>
  );
}
