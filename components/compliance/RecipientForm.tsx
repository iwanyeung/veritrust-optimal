'use client';

import { Card } from '@/components/shared/Card';

interface Recipient {
  id: string;
  name: string;
  email: string;
}

interface RecipientFormProps {
  recipients: Recipient[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  onChange: (id: string, field: 'name' | 'email', value: string) => void;
  signingOrder: boolean;
  onSigningOrderChange: (enabled: boolean) => void;
}

export function RecipientForm({
  recipients,
  onAdd,
  onRemove,
  onChange,
  signingOrder,
  onSigningOrderChange,
}: RecipientFormProps) {
  return (
    <Card className="p-6 h-fit">
      <h3 className="text-lg font-bold text-text-primary mb-4">Add Recipients</h3>
      <p className="text-sm text-text-secondary mb-6">
        Add one or more recipients to this document. You can set a signing order if needed.
      </p>

      <div className="space-y-4">
        {recipients.map((recipient, index) => (
          <div
            key={recipient.id}
            className="bg-container-dark p-4 rounded-lg border border-border-dark"
          >
            <div className="flex justify-between items-center mb-3">
              <p className="text-sm font-medium text-text-primary">
                Recipient {index + 1}
              </p>
              {recipients.length > 1 && (
                <button
                  onClick={() => onRemove(recipient.id)}
                  className="text-text-secondary hover:text-red-500 transition-colors"
                >
                  <span className="material-symbols-outlined text-base">delete</span>
                </button>
              )}
            </div>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Full Name"
                value={recipient.name}
                onChange={(e) => onChange(recipient.id, 'name', e.target.value)}
                className="form-input w-full bg-background-dark border-border-dark rounded-md text-sm text-text-primary placeholder:text-text-secondary focus:ring-primary focus:border-primary px-3 py-2"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={recipient.email}
                onChange={(e) => onChange(recipient.id, 'email', e.target.value)}
                className="form-input w-full bg-background-dark border-border-dark rounded-md text-sm text-text-primary placeholder:text-text-secondary focus:ring-primary focus:border-primary px-3 py-2"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onAdd}
        className="w-full mt-6 text-sm flex items-center justify-center gap-2 h-10 rounded-lg border-2 border-dashed border-border-dark text-text-secondary hover:border-primary hover:text-primary transition-colors"
      >
        <span className="material-symbols-outlined">add</span>
        Add Another Recipient
      </button>

      <label className="flex items-center mt-6 space-x-3 cursor-pointer">
        <input
          type="checkbox"
          checked={signingOrder}
          onChange={(e) => onSigningOrderChange(e.target.checked)}
          className="form-checkbox h-5 w-5 rounded bg-container-dark border-border-dark text-primary focus:ring-primary focus:ring-offset-background-dark"
        />
        <span className="text-sm text-text-primary">Set signing order</span>
      </label>
    </Card>
  );
}

