import { useLiveQuery } from 'dexie-react-hooks';
import { db, type ExpenseCategory } from '@/lib/db';
import { useState } from 'react';
import { Wallet, Plus, Trash2, Edit2, ChevronLeft } from 'lucide-react';
import { getPresetExtras, CATEGORY_COLORS } from '@/lib/business-presets';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import LockedPage from '@/components/LockedPage';
import { useTranslation } from 'react-i18next';

export default function ExpenseCategoriesSettings() {
  const { t } = useTranslation('settings');
  const { can } = useAuth();
  const expenseCategories = useLiveQuery(() =>
    db.expenseCategories.where('isDeleted').equals(0).toArray(),
  );

  const storeSettings = useLiveQuery(() => db.storeSettings.toCollection().first());
  const [expCatDialog, setExpCatDialog] = useState(false);
  const [expCatName, setExpCatName] = useState('');
  const [expCatColor, setExpCatColor] = useState('#FBBF24');
  const [expCatEditId, setExpCatEditId] = useState<number | null>(null);

  if (!can('manage_categories_payments')) {
    return (
      <LockedPage
        title={t('expenseCategory.locked.title')}
        permissionLabel={t('expenseCategory.locked.permissionLabel')}
      />
    );
  }

  const businessType = storeSettings?.businessType;
  const known = new Set((expenseCategories ?? []).map(c => c.name.trim().toLowerCase()));
  const suggestions = getPresetExtras(businessType).expenses.filter(n => !known.has(n.toLowerCase()));
  const addSuggestion = async (name: string) => {
    await db.expenseCategories.add({
      name,
      icon: '',
      color: CATEGORY_COLORS[(expenseCategories?.length ?? 0) % CATEGORY_COLORS.length],
      isDefault: 0,
      createdAt: new Date(),
      isDeleted: 0,
      deletedAt: null,
    });
    toast.success(t('expenseCategory.toast.saved'));
  };

  const openExpCatAdd = () => { setExpCatEditId(null); setExpCatName(''); setExpCatColor('#FBBF24'); setExpCatDialog(true); };
  const openExpCatEdit = (c: ExpenseCategory) => { setExpCatEditId(c.id!); setExpCatName(c.name); setExpCatColor(c.color); setExpCatDialog(true); };
  const saveExpCat = async () => {
    const name = expCatName.trim();
    if (!name) return;
    if (expCatEditId) {
      await db.expenseCategories.update(expCatEditId, { name, color: expCatColor });
    } else {
      await db.expenseCategories.add({
        name,
        icon: '',
        color: expCatColor,
        isDefault: 0,
        createdAt: new Date(),
        isDeleted: 0,
        deletedAt: null,
      });
    }
    setExpCatDialog(false);
    toast.success(t('expenseCategory.toast.saved'));
  };
  const deleteExpCat = async (cat: ExpenseCategory) => {
    if (!cat.id) return;
    const usage = await db.expenses.where('categoryId').equals(cat.id).filter(e => e.isDeleted === 0).count();
    if (usage > 0) {
      toast.error(t('expenseCategory.toast.inUse', { count: usage }));
      return;
    }
    await db.expenseCategories.update(cat.id, { isDeleted: 1, deletedAt: new Date() });
    toast.success(t('expenseCategory.toast.deleted'));
  };

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link to="/settings">
            <Button variant="ghost" size="icon" aria-label={t('common:a11y.back')} className="h-11 w-11"><ChevronLeft className="w-4 h-4" /></Button>
          </Link>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Wallet className="w-5 h-5 text-foreground" />
            {t('expenseCategory.title')}
          </h1>
        </div>
        <Button size="sm" onClick={openExpCatAdd} className="h-9 gap-1.5"><Plus className="w-4 h-4" /> {t('expenseCategory.addButton')}</Button>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-3 space-y-1">
          {expenseCategories && expenseCategories.length === 0 && (
            <p className="text-xs text-muted-foreground py-1.5">{t('expenseCategory.empty')}</p>
          )}
          {expenseCategories?.map(c => (
            <div key={c.id} className="flex items-center justify-between py-1.5">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded flex items-center justify-center text-sm" style={{ backgroundColor: c.color + '20' }}><span className="inline-block w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} /></span>
                <span className="text-sm font-medium">{c.name}</span>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" aria-label={t('common:a11y.edit')} className="h-11 w-11" onClick={() => openExpCatEdit(c)}><Edit2 className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" aria-label={t('common:a11y.delete')} className="h-11 w-11 text-destructive" onClick={() => deleteExpCat(c)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {suggestions.length > 0 && (
        <div>
          <p className="text-sm font-semibold mb-2">{t('expenseCategory.suggestions')}</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map(n => (
              <button
                key={n}
                type="button"
                onClick={() => addSuggestion(n)}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-dashed border-primary/40 bg-primary/5 text-foreground px-3 h-10 text-sm font-semibold active:scale-95 transition-transform"
              >
                <Plus className="w-4 h-4 text-primary" /> {n}
              </button>
            ))}
          </div>
        </div>
      )}

      <Dialog open={expCatDialog} onOpenChange={setExpCatDialog}>
        <DialogContent className="max-w-[95vw] rounded-xl">
          <DialogHeader><DialogTitle>{expCatEditId ? t('expenseCategory.dialog.editTitle') : t('expenseCategory.dialog.addTitle')}</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label>{t('expenseCategory.dialog.nameLabel')}</Label>
              <Input
                value={expCatName}
                onChange={e => setExpCatName(e.target.value)}
                placeholder={t('expenseCategory.dialog.namePlaceholder')}
                className="h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t('expenseCategory.dialog.colorLabel')}</Label>
              <Input type="color" value={expCatColor} onChange={e => setExpCatColor(e.target.value)} className="h-11 w-20" />
            </div>
            <Button className="w-full h-11" onClick={saveExpCat} disabled={!expCatName.trim()}>{t('expenseCategory.dialog.save')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
