import { useState, useRef, useEffect } from 'react';
import { User, Check, Plus, BookUser } from 'lucide-react';
import { db, type Customer } from '@/lib/db';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface CustomerPickerProps {
  customers: Customer[];
  value: string;          // customerName (snapshot/free text)
  customerId?: number;    // selected master id, if any
  onChange: (name: string, id?: number) => void;
  className?: string;
}

type ContactsApi = { select: (props: string[], opts?: { multiple?: boolean }) => Promise<{ name?: string[]; tel?: string[] }[]> };
const contactsApi = (): ContactsApi | null =>
  typeof navigator !== 'undefined' && 'contacts' in navigator && typeof window !== 'undefined' && 'ContactsManager' in window
    ? (navigator as unknown as { contacts: ContactsApi }).contacts
    : null;

export default function CustomerPicker({ customers, value, customerId, onChange, className }: CustomerPickerProps) {
  const { t } = useTranslation('settings');
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const query = value.trim().toLowerCase();
  const matches = query
    ? customers.filter(c =>
        c.name.toLowerCase().includes(query) || c.phone.includes(value.trim()),
      )
    : customers;

  const exactMatch = customers.some(c => c.name.trim().toLowerCase() === query);
  const canQuickCreate = query.length > 0 && !exactMatch;

  const selectCustomer = (c: Customer) => {
    onChange(c.name, c.id);
    setOpen(false);
  };

  const handleInput = (text: string) => {
    onChange(text, undefined);
    setOpen(true);
  };

  const quickCreate = async () => {
    const name = value.trim();
    if (!name || creating) return;
    setCreating(true);
    try {
      const id = await db.customers.add({
        name,
        phone: '',
        email: '',
        address: '',
        notes: '',
        createdAt: new Date(),
        isDeleted: 0,
        deletedAt: null,
      });
      onChange(name, id as number);
      toast.success(t('customerPicker.toastAdded', { name }));
      setOpen(false);
    } catch {
      toast.error(t('customerPicker.toastFailed'));
    } finally {
      setCreating(false);
    }
  };

  // Carnet d'adresses du téléphone (Chrome Android) : un contact en deux touches, sans rien taper
  const pickFromContacts = async () => {
    const api = contactsApi();
    if (!api) return;
    try {
      const picked = await api.select(['name', 'tel'], { multiple: false });
      const c = picked?.[0];
      if (!c) return;
      const name = (c.name?.[0] ?? '').trim();
      const phone = (c.tel?.[0] ?? '').trim();
      if (!name && !phone) return;
      const digits = (v: string) => v.replace(/\D/g, '');
      const existing =
        customers.find(x => phone && digits(x.phone) === digits(phone)) ??
        customers.find(x => name && x.name.trim().toLowerCase() === name.toLowerCase());
      if (existing) {
        onChange(existing.name, existing.id);
        setOpen(false);
        return;
      }
      const label = name || phone;
      const id = await db.customers.add({
        name: label,
        phone,
        email: '',
        address: '',
        notes: '',
        createdAt: new Date(),
        isDeleted: 0,
        deletedAt: null,
      });
      onChange(label, id as number);
      toast.success(t('customerPicker.toastAdded', { name: label }));
      setOpen(false);
    } catch {
      /* choix annulé : rien à faire */
    }
  };
  const hasContacts = contactsApi() !== null;

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />
      <Input
        placeholder={t('customerPicker.placeholder')}
        value={value}
        onChange={e => handleInput(e.target.value)}
        onFocus={() => setOpen(true)}
        className={cn('pl-9 h-11 text-base', hasContacts ? 'pr-20' : customerId != null && 'pr-8')}
      />
      {customerId != null && (
        <Check className={cn('absolute top-1/2 -translate-y-1/2 w-4 h-4 text-success z-10', hasContacts ? 'right-12' : 'right-3')} />
      )}
      {hasContacts && (
        <button
          type="button"
          onClick={pickFromContacts}
          aria-label={t('customerPicker.pickContact')}
          className="absolute right-1 top-1/2 -translate-y-1/2 z-10 h-9 w-9 rounded-lg flex items-center justify-center text-primary active:bg-primary/10"
        >
          <BookUser className="w-5 h-5" />
        </button>
      )}

      {open && (matches.length > 0 || canQuickCreate) && (
        <div className="absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-lg border border-border bg-popover shadow-lg">
          {matches.slice(0, 8).map(c => (
            <button
              key={c.id}
              type="button"
              onClick={() => selectCustomer(c)}
              className="w-full flex items-center gap-2 px-3 py-3 text-left hover:bg-muted/60 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-base font-medium truncate">{c.name}</p>
                {c.phone && <p className="text-sm text-muted-foreground truncate">{c.phone}</p>}
              </div>
              {customerId === c.id && <Check className="w-3.5 h-3.5 text-success shrink-0" />}
            </button>
          ))}
          {canQuickCreate && (
            <button
              type="button"
              onClick={quickCreate}
              disabled={creating}
              className="w-full flex items-center gap-2 px-3 py-2 text-left text-primary hover:bg-primary/5 transition-colors border-t border-border disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span className="text-base font-medium truncate">{t('customerPicker.addLabel', { name: value.trim() })}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
