import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Boxes, Check, Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { db, isStockManaged } from '@/lib/db';
import { useAuth } from '@/hooks/use-auth';
import LockedPage from '@/components/LockedPage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/**
 * « Combien j'en ai ? » : le commerçant passe ses produits un par un et tape la quantité.
 * Un produit sans quantité reste « toujours disponible » ; dès qu'on met une quantité, le stock est suivi.
 */
export default function CountStock() {
  const { t } = useTranslation('products');
  const navigate = useNavigate();
  const { can } = useAuth();
  const [values, setValues] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);

  const products = useLiveQuery(() => db.products.filter(p => p.isDeleted === 0).toArray());

  // Les produits sans quantité d'abord : ce sont ceux qu'il reste à compter
  const list = useMemo(() => {
    const rows = [...(products ?? [])];
    rows.sort((a, b) => {
      const ta = isStockManaged(a) ? 1 : 0;
      const tb = isStockManaged(b) ? 1 : 0;
      return ta - tb || a.name.localeCompare(b.name);
    });
    return rows;
  }, [products]);

  if (!can('manage_products')) {
    return <LockedPage title={t('count.title')} permissionLabel={t('count.permission')} />;
  }
  if (products === undefined) return null;

  const filled = Object.entries(values).filter(([, v]) => v !== '' && Number(v) >= 0);
  const toCount = list.filter(p => !isStockManaged(p)).length;

  const set = (id: number, v: string) => setValues(prev => ({ ...prev, [id]: v }));
  const step = (id: number, current: number, delta: number) => {
    const next = Math.max(0, (values[id] !== undefined && values[id] !== '' ? Number(values[id]) : current) + delta);
    set(id, String(next));
  };

  const save = async () => {
    if (filled.length === 0 || saving) return;
    setSaving(true);
    try {
      const now = new Date();
      await db.transaction('rw', db.products, async () => {
        for (const [id, v] of filled) {
          await db.products.update(Number(id), { stock: Number(v), trackStock: true, updatedAt: now });
        }
      });
      toast.success(t('count.saved', { count: filled.length }));
      navigate('/');
    } catch {
      toast.error(t('count.error'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="px-4 pt-5 pb-40 max-w-lg mx-auto">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => navigate(-1)} aria-label={t('count.back')}>
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Boxes className="w-6 h-6 text-primary" />
          {t('count.title')}
        </h1>
      </div>
      <p className="text-base text-muted-foreground mt-2">{t('count.subtitle')}</p>
      {toCount > 0 && (
        <p className="mt-3 rounded-2xl bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100 px-4 py-3 text-base font-semibold">
          {t('count.toCount', { count: toCount })}
        </p>
      )}

      {list.length === 0 ? (
        <div className="text-center py-16">
          <Boxes className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-base text-muted-foreground">{t('count.empty')}</p>
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {list.map((p, i) => {
            const id = p.id!;
            const tracked = isStockManaged(p);
            const typed = values[id] ?? '';
            const done = typed !== '';
            return (
              <div
                key={id}
                className={cn(
                  'rounded-2xl border-2 p-3 transition-colors animate-rise',
                  done ? 'border-primary bg-primary/5' : 'border-border bg-card',
                )}
                style={{ animationDelay: `${Math.min(i, 10) * 30}ms` }}
              >
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-lg font-bold leading-tight truncate">{p.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {tracked ? t('count.current', { qty: p.stock, unit: p.unit }) : t('count.notCounted')}
                    </p>
                  </div>
                  {done && <Check className="w-6 h-6 text-primary shrink-0 animate-pop-in" strokeWidth={3} />}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="-1"
                    onClick={() => step(id, tracked ? p.stock : 0, -1)}
                    className="h-12 w-12 shrink-0 rounded-xl bg-muted flex items-center justify-center active:scale-95 transition-transform"
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <Input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={typed}
                    onChange={e => set(id, e.target.value)}
                    placeholder={t('count.placeholder', { unit: p.unit })}
                    className="h-12 text-xl font-bold text-center"
                  />
                  <button
                    type="button"
                    aria-label="+1"
                    onClick={() => step(id, tracked ? p.stock : 0, 1)}
                    className="h-12 w-12 shrink-0 rounded-xl bg-muted flex items-center justify-center active:scale-95 transition-transform"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="fixed left-0 right-0 bottom-20 z-40 px-4">
        <div className="max-w-lg mx-auto">
          <Button
            className="w-full h-14 text-lg font-extrabold shadow-lg bg-green-600 hover:bg-green-700 text-white disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 disabled:shadow-none"
            disabled={filled.length === 0 || saving}
            onClick={save}
          >
            {filled.length === 0 ? t('count.saveNone') : t('count.save', { count: filled.length })}
          </Button>
        </div>
      </div>
    </div>
  );
}
