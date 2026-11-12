import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, ListChecks } from 'lucide-react';
import { toast } from 'sonner';
import { db, type Product } from '@/lib/db';
import { BUSINESS_PRESETS, CATEGORY_COLORS, getPreset, normalizeItem } from '@/lib/business-presets';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type Pick = { price: string; qty: string };

/**
 * « Mes produits courants » : le commerçant choisit son type de commerce, coche ce qu'il vend et met un prix.
 * Aucun nom à taper, aucune référence à inventer.
 */
export default function Catalog() {
  const { t } = useTranslation('products');
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const storeSettings = useLiveQuery(() => db.storeSettings.toCollection().first());
  const existingProducts = useLiveQuery(() => db.products.filter(p => p.isDeleted === 0).toArray());

  const [pickedType, setPickedType] = useState<string | null>(null);
  const [picks, setPicks] = useState<Record<string, Pick>>({});
  const [saving, setSaving] = useState(false);

  // Type affiché : celui que l'utilisateur vient de toucher, sinon celui choisi à l'installation
  const savedType = storeSettings?.businessType && storeSettings.businessType !== 'autre' && getPreset(storeSettings.businessType)
    ? storeSettings.businessType
    : 'epicerie';
  const typeId = pickedType ?? savedType;

  const preset = getPreset(typeId)!;
  const existingNames = useMemo(
    () => new Set((existingProducts ?? []).map(p => p.name.trim().toLowerCase())),
    [existingProducts],
  );

  const keyOf = (cat: string, name: string) => `${typeId}|${cat}|${name}`;

  const toggle = (key: string) => {
    setPicks(prev => {
      const next = { ...prev };
      if (next[key]) delete next[key];
      else next[key] = { price: '', qty: '' };
      return next;
    });
  };
  const setField = (key: string, field: keyof Pick, value: string) =>
    setPicks(prev => ({ ...prev, [key]: { ...prev[key], [field]: value } }));

  // Tous les produits cochés (tous types confondus, on peut changer d'onglet sans perdre ses choix)
  const chosen = useMemo(() => {
    const out: { key: string; preset: string; category: string; name: string; unit: string; trackStock: boolean; price: number; qty: number; catIndex: number }[] = [];
    for (const p of BUSINESS_PRESETS) {
      p.categories.forEach((c, catIndex) => {
        for (const raw of c.items) {
          const it = normalizeItem(raw);
          const k = `${p.id}|${c.name}|${it.name}`;
          const pick = picks[k];
          if (pick) out.push({ key: k, preset: p.id, category: c.name, ...it, price: Number(pick.price) || 0, qty: Number(pick.qty) || 0, catIndex });
        }
      });
    }
    return out;
  }, [picks]);

  const ready = chosen.filter(c => c.price > 0);
  const missingPrice = chosen.length - ready.length;

  const handleSave = async () => {
    if (ready.length === 0 || saving) return;
    setSaving(true);
    try {
      const now = new Date();

      // Rayons : on réutilise ceux qui existent déjà (même nom), sinon on les crée
      const cats = await db.categories.where('isDeleted').equals(0).toArray();
      const catIds = new Map(cats.map(c => [c.name.trim().toLowerCase(), c.id!]));
      for (const item of ready) {
        const k = item.category.trim().toLowerCase();
        if (!catIds.has(k)) {
          const id = await db.categories.add({
            name: item.category,
            color: CATEGORY_COLORS[item.catIndex % CATEGORY_COLORS.length],
            icon: '',
            createdAt: now,
            isDeleted: 0,
            deletedAt: null,
          });
          catIds.set(k, id as number);
        }
      }

      // Unités nécessaires (ignorer si elle existe déjà)
      const units = await db.units.toArray();
      const unitNames = new Set(units.map(u => u.name));
      for (const u of new Set(ready.map(r => r.unit))) {
        if (unitNames.has(u)) continue;
        try {
          await db.units.add({ name: u, isDefault: 0, createdAt: now, isDeleted: 0, deletedAt: null });
          unitNames.add(u);
        } catch {
          /* déjà créée entre-temps */
        }
      }

      // Références automatiques, uniques
      const usedSkus = new Set((await db.products.toArray()).map(p => p.sku));
      const newSku = () => {
        let s: string;
        do s = 'P' + Math.random().toString(36).slice(2, 7).toUpperCase();
        while (usedSkus.has(s));
        usedSkus.add(s);
        return s;
      };

      const rows: Product[] = ready.map(r => ({
        name: r.name,
        sku: newSku(),
        categoryId: catIds.get(r.category.trim().toLowerCase())!,
        price: r.price,
        hpp: 0,
        // Quantité remplie -> on suit le stock. Vide -> toujours disponible (modifiable plus tard).
        stock: r.trackStock && r.qty > 0 ? r.qty : 0,
        trackStock: r.trackStock && r.qty > 0,
        unit: r.unit,
        createdAt: now,
        updatedAt: now,
        createdBy: currentUser?.id,
        isDeleted: 0,
        deletedAt: null,
      }));
      await db.products.bulkAdd(rows);

      if (storeSettings?.id && !storeSettings.businessType) {
        await db.storeSettings.update(storeSettings.id, { businessType: typeId });
      }

      toast.success(t('catalog.added', { count: rows.length }));
      navigate('/');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('catalog.error'));
    } finally {
      setSaving(false);
    }
  };

  if (storeSettings === undefined) return null;

  return (
    <div className="px-4 pt-5 pb-40 max-w-lg mx-auto">
      <h1 className="text-2xl font-extrabold flex items-center gap-2">
        <ListChecks className="w-6 h-6 text-primary" />
        {t('catalog.title')}
      </h1>
      <p className="text-base text-muted-foreground mt-1">{t('catalog.subtitle')}</p>

      {/* Type de commerce */}
      <p className="text-base font-bold mt-5 mb-2">{t('catalog.pickType')}</p>
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 -mx-1 px-1" style={{ touchAction: 'pan-x' }}>
        {BUSINESS_PRESETS.filter(p => p.id !== 'autre').map(p => {
          const Icon = p.icon;
          const active = p.id === typeId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPickedType(p.id)}
              className={cn(
                'shrink-0 flex flex-col items-center gap-1.5 w-28 rounded-2xl border-2 px-2 py-3 text-center transition-colors active:scale-95',
                active ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-foreground',
              )}
            >
              <Icon className="w-7 h-7" />
              <span className="text-sm font-bold leading-tight">{p.label}</span>
            </button>
          );
        })}
      </div>
      <p className="text-sm text-muted-foreground mt-1">{preset.hint}</p>

      {/* Produits par rayon */}
      <div className="mt-5 space-y-6">
        {preset.categories.map(cat => (
          <section key={cat.name}>
            <h2 className="text-lg font-extrabold mb-2">{cat.name}</h2>
            <div className="space-y-2">
              {cat.items.map(raw => {
                const it = normalizeItem(raw);
                const key = keyOf(cat.name, it.name);
                const pick = picks[key];
                const already = existingNames.has(it.name.trim().toLowerCase());
                return (
                  <div
                    key={key}
                    className={cn(
                      'rounded-2xl border-2 transition-colors',
                      pick ? 'border-primary bg-primary/5' : 'border-border bg-card',
                      already && 'opacity-50',
                    )}
                  >
                    <button
                      type="button"
                      disabled={already}
                      onClick={() => toggle(key)}
                      className="w-full flex items-center gap-3 p-3 text-left min-h-[56px]"
                    >
                      <span
                        className={cn(
                          'w-8 h-8 shrink-0 rounded-full border-2 flex items-center justify-center',
                          pick ? 'bg-primary border-primary text-primary-foreground' : 'border-muted-foreground/40',
                        )}
                      >
                        {pick && <Check className="w-5 h-5 animate-pop-in" strokeWidth={3} />}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-base font-bold leading-tight">{it.name}</span>
                        <span className="block text-sm text-muted-foreground">
                          {already ? t('catalog.alreadyAdded') : it.unit}
                        </span>
                      </span>
                    </button>
                    {pick && (
                      <div className={cn('grid gap-2 px-3 pb-3 animate-in fade-in slide-in-from-top-1 duration-200', it.trackStock ? 'grid-cols-2' : 'grid-cols-1')}>
                        <div className="relative">
                          <Input
                            autoFocus
                            type="number"
                            inputMode="numeric"
                            value={pick.price}
                            onChange={e => setField(key, 'price', e.target.value)}
                            placeholder={t('catalog.pricePlaceholder')}
                            className="h-12 text-lg font-bold pr-16"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">FCFA</span>
                        </div>
                        {it.trackStock && (
                          <Input
                            type="number"
                            inputMode="numeric"
                            value={pick.qty}
                            onChange={e => setField(key, 'qty', e.target.value)}
                            placeholder={t('catalog.qtyPlaceholder')}
                            className="h-12 text-lg"
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Barre d'action fixe, au-dessus du menu */}
      <div className="fixed left-0 right-0 bottom-20 z-40 px-4">
        <div className="max-w-lg mx-auto">
          {missingPrice > 0 && (
            <p className="text-center text-sm font-semibold text-destructive mb-1 bg-background/90 rounded-lg py-1">
              {t('catalog.missingPrice', { count: missingPrice })}
            </p>
          )}
          <Button
            className="w-full h-14 text-lg font-extrabold shadow-lg bg-green-700 hover:bg-green-800 text-white disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 disabled:shadow-none"
            disabled={ready.length === 0 || saving}
            onClick={handleSave}
          >
            {ready.length === 0 ? t('catalog.addNone') : t('catalog.addButton', { count: ready.length })}
          </Button>
        </div>
      </div>
    </div>
  );
}
