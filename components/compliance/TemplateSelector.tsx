'use client';

import { useState, useRef, useEffect } from 'react';
import { clsx } from 'clsx';
import { FileUpload } from './FileUpload';

interface Template {
  id: string;
  name: string;
  description: string;
  category: 'contracts' | 'hr' | 'agreements';
  icon: string;
  previewImage?: string;
}

const mockTemplates: Template[] = [
  {
    id: '1',
    name: 'Standard Client Contract',
    description: 'General purpose service agreement.',
    category: 'contracts',
    icon: 'gavel',
    previewImage: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=400&h=300&fit=crop',
  },
  {
    id: '2',
    name: 'Non-Disclosure Agreement',
    description: 'Confidentiality and IP protection.',
    category: 'contracts',
    icon: 'shield_lock',
    previewImage: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=300&fit=crop',
  },
  {
    id: '3',
    name: 'Employee Onboarding Packet',
    description: 'New hire forms and policies.',
    category: 'hr',
    icon: 'folder_shared',
    previewImage: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=400&h=300&fit=crop',
  },
  {
    id: '4',
    name: 'Vendor Agreement',
    description: 'Terms of service for vendors.',
    category: 'agreements',
    icon: 'handshake',
    previewImage: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=400&h=300&fit=crop',
  },
  {
    id: '5',
    name: 'Statement of Work (SOW)',
    description: 'Defines project-specific activities.',
    category: 'agreements',
    icon: 'work',
    previewImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop',
  },
];

interface TemplateSelectorProps {
  onSelect: (templateId: string, templateName: string) => void;
  onUpload: (file: File) => void;
}

export function TemplateSelector({ onSelect, onUpload }: TemplateSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      Object.keys(menuRefs.current).forEach((id) => {
        const menuRef = menuRefs.current[id];
        if (menuRef && !menuRef.contains(event.target as Node)) {
          setOpenMenuId(null);
        }
      });
    };

    if (openMenuId) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [openMenuId]);

  const handleMenuToggle = (templateId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === templateId ? null : templateId);
  };

  const handleMenuAction = (action: string, templateId: string, templateName: string) => {
    setOpenMenuId(null);
    // TODO: Implement menu actions
    console.log(`Action: ${action}, Template: ${templateName} (${templateId})`);
    
    switch (action) {
      case 'preview':
        // TODO: Open preview modal
        break;
      case 'edit':
        // TODO: Open edit modal
        break;
      case 'duplicate':
        // TODO: Duplicate template
        break;
      case 'delete':
        // TODO: Show delete confirmation
        if (confirm(`Are you sure you want to delete "${templateName}"?`)) {
          // TODO: Delete template
        }
        break;
    }
  };

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'contracts', label: 'Contracts' },
    { id: 'hr', label: 'HR Forms' },
    { id: 'agreements', label: 'Agreements' },
  ];

  const filteredTemplates = mockTemplates.filter((template) => {
    const matchesSearch =
      searchQuery === '' ||
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'all' || template.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="flex-grow min-w-40">
          <label className="flex flex-col h-12 w-full">
            <div className="flex w-full flex-1 items-stretch rounded-lg h-full border border-border-dark focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/50 transition-all">
              <div className="text-text-secondary flex bg-container-dark items-center justify-center pl-4 rounded-l-lg border-r border-border-dark focus-within:border-r-primary">
                <span className="material-symbols-outlined">search</span>
              </div>
              <input
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-text-primary focus:outline-0 border-none bg-container-dark h-full placeholder:text-text-secondary px-4 pl-2 text-base font-normal leading-normal"
                placeholder="Search templates by name or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </label>
        </div>
        <div className="flex gap-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg pl-3 pr-3 transition-colors ${
                selectedCategory === category.id
                  ? 'bg-primary/20 text-primary'
                  : 'bg-container-dark text-text-primary hover:bg-primary/20'
              }`}
            >
              <p className="text-sm font-medium leading-normal">{category.label}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Upload Section */}
      <div className="mb-6">
        <h3 className="text-text-primary text-lg font-bold mb-4">Or Upload a Document</h3>
        <FileUpload onUpload={onUpload} />
      </div>

      {/* Template Grid */}
      <div>
        <h3 className="text-text-primary text-lg font-bold mb-4">Select a Template</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              onClick={() => onSelect(template.id, template.name)}
              className="flex flex-col rounded-lg bg-container-dark hover:ring-2 hover:ring-primary cursor-pointer transition-all border border-border-dark relative"
            >
              {/* Preview Image */}
              <div className="relative w-full h-40 bg-background-dark flex items-center justify-center overflow-hidden rounded-t-lg">
                {template.previewImage ? (
                  <img
                    src={template.previewImage}
                    alt={template.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback to icon if image fails to load
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const fallback = target.nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className={clsx(
                    'absolute inset-0 flex items-center justify-center',
                    template.previewImage ? 'hidden' : 'flex'
                  )}
                >
                  <div className="bg-primary/20 p-4 rounded-lg">
                    <span className="material-symbols-outlined text-primary text-4xl">
                      {template.icon}
                    </span>
                  </div>
                </div>
                {/* More options button */}
                <div className="absolute top-2 right-2 z-10" ref={(el) => { menuRefs.current[template.id] = el; }}>
                  <button
                    onClick={(e) => handleMenuToggle(template.id, e)}
                    className="p-1.5 rounded-lg bg-background-dark/80 hover:bg-background-dark transition-colors"
                  >
                    <span className="material-symbols-outlined text-text-secondary text-lg">
                      more_vert
                    </span>
                  </button>
                </div>
              </div>
              {/* Template Info */}
              <div className="p-3 relative z-0">
                <h3 className="font-bold text-text-primary text-sm mb-1">{template.name}</h3>
                <p className="text-xs text-text-secondary line-clamp-2">{template.description}</p>
              </div>
              {/* Menu Dropdown - positioned at card level */}
              {openMenuId === template.id && (
                <div className="absolute top-10 right-2 w-48 bg-container-dark border border-border-dark rounded-lg shadow-lg z-[100]">
                  <div className="overflow-hidden rounded-lg">
                    <button
                      onClick={() => handleMenuAction('preview', template.id, template.name)}
                      className="w-full text-left px-4 py-2 text-sm text-text-primary hover:bg-primary/20 transition-colors flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-lg">visibility</span>
                      <span>Preview</span>
                    </button>
                    <button
                      onClick={() => handleMenuAction('edit', template.id, template.name)}
                      className="w-full text-left px-4 py-2 text-sm text-text-primary hover:bg-primary/20 transition-colors flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-lg">edit</span>
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleMenuAction('duplicate', template.id, template.name)}
                      className="w-full text-left px-4 py-2 text-sm text-text-primary hover:bg-primary/20 transition-colors flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-lg">content_copy</span>
                      <span>Duplicate</span>
                    </button>
                    <div className="border-t border-border-dark my-1"></div>
                    <button
                      onClick={() => handleMenuAction('delete', template.id, template.name)}
                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-500/20 transition-colors flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-lg">delete</span>
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        {filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-secondary">No templates found</p>
          </div>
        )}
      </div>
    </div>
  );
}

