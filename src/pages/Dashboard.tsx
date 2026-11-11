import { useLiveQuery } from 'dexie-react-hooks';
import { db, isStockManaged } from '@/lib/db';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import type { Locale } from 'date-fns';
import { Volume2, ListChecks, Boxes, ChevronRight, ShoppingCart, Package, Truck, HandCoins, Wallet, BarChart3, History, AlertTriangle, Clock, TrendingUp, MousePointerClick, type LucideIcon } from 'lucide-react';
import BackupReminder, { shouldShowBackupReminder, exportBackupData } from '@/components/BackupReminder';
import { useAuth } from '@/hooks/use-auth';
import type { PermissionKey } from '@/lib/db';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { speak } from '@/lib/speech';
import { useCountUp } from '@/hooks/use-count-up';

const LOCALES: Record<string, Locale> = { fr, en: enUS };
const NUMBER_LOCALES: Record<string, string> = { fr: 'fr-FR', en: 'en-US' };

type Tile = { to: string; icon: LucideIcon; labelKey: string; color: string; perm?: PermissionKey; anyOf?: PermissionKey[] };

const TILES: Tile[] = [
  { to: '/products', icon: Package, labelKey: 'home.tiles.products', color: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-100', perm: 'manage_products' },
  { to: '/stock-in', icon: Truck, labelKey: 'home.tiles.stockIn', color: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100', perm: 'manage_stock_inout' },
  { to: '/debts', icon: HandCoins, labelKey: 'home.tiles.debts', color: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-100', perm: 'manage_customers' },
  { to: '/expenses', icon: Wallet, labelKey: 'home.tiles.expenses', color: 'bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-100', anyOf: ['view_expenses', 'manage_expenses'] },
  { to: '/reports', icon: BarChart3, labelKey: 'home.tiles.reports', color: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100', perm: 'view_reports' },
  { to: '/history', icon: History, labelKey: 'home.tiles.history', color: 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100' },
];

export default function Dashboard() {
  const { can } = useAuth();
  const { t, i18n } = useTranslation('dashboard');
  const [backupDismissed, setBackupDismissed] = useState(false);

  const dateLocale = LOCALES[i18n.language] ?? fr;
  const numberLocale = NUMBER_LOCALES[i18n.language] ?? 'fr-FR';
  const money = (n: number) => `${n.toLocaleString(numberLocale).replace(/[  ]/g, ' ')} FCFA`;

  const storeSettings = useLiveQuery(() => db.storeSettings.toCollection().first());

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayTransactions = useLiveQuery(async () => {
    const all = await db.transactions.where('date').aboveOrEqual(today).toArray();
    return all.filter((tx) => tx.status !== 'open');
  }, []);

  const openBillsCount = useLiveQuery(async () => {
    const open = await db.transactions.where('status').equals('open').toArray();
    return open.length;
  }, []);

  const lowStockProducts = useLiveQuery(() =>
    db.products.filter((p) => p.isDeleted === 0 && isStockManaged(p) && p.stock <= 5).toArray(),
  );

  const salesTotalLive = todayTransactions?.reduce((sum, tx) => sum + tx.total, 0) ?? 0;
  const salesShown = useCountUp(salesTotalLive);
  const salesEver = useLiveQuery(() => db.transactions.count(), []);
  const productCount = useLiveQuery(() => db.products.filter((p) => p.isDeleted === 0).count());
  const uncountedCount = useLiveQuery(() => db.products.filter((p) => p.isDeleted === 0 && !isStockManaged(p)).count());

  if (storeSettings === undefined) return null; // chargement

  const totalSales = todayTransactions?.reduce((sum, tx) => sum + tx.total, 0) ?? 0;
  const totalProfit = todayTransactions?.reduce((sum, tx) => sum + tx.profit, 0) ?? 0;
  const txCount = todayTransactions?.length ?? 0;
  const showBackup =
    !backupDismissed && storeSettings && shouldShowBackupReminder(storeSettings.lastBackupAt) && can('manage_backup') && (salesEver ?? 0) > 0;

  const tiles = TILES.filter((tile) => {
    if (tile.perm) return can(tile.perm);
    if (tile.anyOf) return tile.anyOf.some((p) => can(p));
    return true;
  });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('home.goodMorning') : hour < 18 ? t('home.goodAfternoon') : t('home.goodEvening');

  const summarySpeech = [
    `${greeting}.`,
    txCount === 0
      ? t('home.speech.noSale')
      : t('home.speech.sold', { count: txCount, amount: totalSales.toLocaleString(numberLocale).replace(/[  ]/g, ' ') }),
    can('view_reports') && txCount > 0
      ? t('home.speech.gain', { amount: totalProfit.toLocaleString(numberLocale).replace(/[  ]/g, ' ') })
      : '',
    lowStockProducts && lowStockProducts.length > 0
      ? t('home.speech.low', { names: lowStockProducts.slice(0, 3).map((p) => p.name).join(', ') })
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  const firstTime = txCount === 0 && (productCount ?? 0) > 0;

  return (
    <div className="px-4 pt-5 pb-4 space-y-4 max-w-lg mx-auto">
      {/* En-tête */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground capitalize">
            {format(new Date(), 'EEEE d MMMM', { locale: dateLocale })}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight truncate">
            {greeting}
          </h1>
          <p className="text-base text-muted-foreground truncate">
            {storeSettings?.storeName || t('title.storeNameFallback')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => speak(summarySpeech, i18n.language === 'en' ? 'en' : 'fr')}
          aria-label={t('home.listen')}
          className="shrink-0 flex flex-col items-center gap-1 rounded-2xl bg-primary/10 text-primary px-3 py-2 active:scale-95 transition-transform"
        >
          <Volume2 className="w-7 h-7" />
          <span className="text-[11px] font-bold leading-none">{t('home.listen')}</span>
        </button>
      </div>

      {showBackup && (
        <BackupReminder
          lastBackupAt={storeSettings?.lastBackupAt ?? null}
          onDismiss={() => setBackupDismissed(true)}
          onBackup={exportBackupData}
        />
      )}

      {/* Gros bouton VENDRE */}
      {can('create_transaction') && (
        <Link
          to="/cashier"
          className={cn(
            'flex items-center justify-center gap-4 rounded-3xl bg-green-600 text-white shadow-lg active:scale-[0.98] transition-transform py-7',
            firstTime && 'animate-breathe',
          )}
        >
          <ShoppingCart className="w-12 h-12" strokeWidth={2.25} aria-hidden />
          <span className="text-3xl font-black tracking-wide">{t('home.sell')}</span>
        </Link>
      )}
      {firstTime && (
        <p className="text-center text-base font-semibold text-green-700 dark:text-green-400">
          <MousePointerClick className="inline w-5 h-5 mr-1.5 -mt-1" aria-hidden />{t('home.firstSaleHint')}
        </p>
      )}

      {/* Aucun produit : on propose le catalogue prêt à l'emploi */}
      {productCount === 0 && can('manage_products') && (
        <Link
          to="/catalog"
          className="flex items-center gap-4 rounded-3xl bg-primary text-primary-foreground p-5 shadow-lg active:scale-[0.98] transition-transform"
        >
          <span className="flex items-center justify-center w-14 h-14 rounded-2xl bg-white/20 shrink-0">
            <ListChecks className="w-8 h-8" />
          </span>
          <span className="flex-1">
            <span className="block text-xl font-extrabold leading-tight">{t('home.addProductsTitle')}</span>
            <span className="block text-base opacity-90">{t('home.addProductsDesc')}</span>
          </span>
          <ChevronRight className="w-6 h-6 shrink-0" />
        </Link>
      )}

      {/* Produits sans quantité : on propose de les compter */}
      {(uncountedCount ?? 0) > 0 && (productCount ?? 0) > 0 && can('manage_products') && (
        <Link
          to="/count-stock"
          className="flex items-center gap-4 rounded-3xl bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100 p-5 shadow-sm active:scale-[0.98] transition-transform animate-rise"
        >
          <span className="flex items-center justify-center w-14 h-14 rounded-2xl bg-white/70 dark:bg-white/10 shrink-0">
            <Boxes className="w-8 h-8" />
          </span>
          <span className="flex-1">
            <span className="block text-xl font-extrabold leading-tight">{t('home.countTitle')}</span>
            <span className="block text-base opacity-90">{t('home.countDesc', { count: uncountedCount })}</span>
          </span>
          <ChevronRight className="w-6 h-6 shrink-0" />
        </Link>
      )}

      {/* Ventes du jour */}
      <div className="rounded-3xl bg-card shadow-sm border p-5">
        <p className="text-base text-muted-foreground">{t('home.soldToday')}</p>
        <p className="text-4xl font-black mt-1 text-foreground tabular-nums">{money(salesShown)}</p>
        <p className="text-base text-muted-foreground mt-1">{t('home.salesCount', { count: txCount })}</p>
        {can('view_reports') && txCount > 0 && (
          <p className="mt-3 flex items-center gap-2 text-lg font-bold text-green-700 dark:text-green-400">
            <TrendingUp className="w-5 h-5" aria-hidden />
            {t('home.gainToday')} : {money(totalProfit)}
          </p>
        )}
      </div>

      {/* Notes en attente */}
      {openBillsCount != null && openBillsCount > 0 && (
        <Link
          to="/cashier"
          state={{ openBills: true }}
          className="flex items-center gap-3 rounded-2xl bg-amber-100 text-amber-900 p-4 active:scale-[0.98] transition-transform"
        >
          <Clock className="w-8 h-8 shrink-0" aria-hidden />
          <span className="text-base font-bold">{t('home.openBills', { count: openBillsCount })}</span>
        </Link>
      )}

      {/* Marchandise bientôt finie */}
      {lowStockProducts && lowStockProducts.length > 0 && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-4">
          <p className="flex items-center gap-2 text-base font-bold text-red-700 dark:text-red-300 mb-2">
            <AlertTriangle className="w-5 h-5" aria-hidden />
            {t('home.lowStockTitle')}
          </p>
          <ul className="space-y-1">
            {lowStockProducts.slice(0, 4).map((p) => (
              <li key={p.id} className="flex justify-between text-base">
                <span className="font-medium truncate pr-2">{p.name}</span>
                <span className="font-bold text-red-700 dark:text-red-300 shrink-0">
                  {p.stock} {p.unit}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Grosses tuiles */}
      <div className="grid grid-cols-2 gap-3">
        {tiles.map((tile, i) => {
          const Icon = tile.icon;
          return (
          <Link
            key={tile.to}
            to={tile.to}
            className={cn(
              'rounded-3xl p-4 min-h-[128px] flex flex-col items-center justify-center gap-2 text-center shadow-sm active:scale-95 transition-transform hover:-translate-y-0.5 animate-rise',
              tile.color,
            )}
            style={{ animationDelay: `${120 + i * 60}ms` }}
          >
            <span className="flex items-center justify-center w-16 h-16 rounded-2xl bg-white/70 dark:bg-white/10">
              <Icon className="w-9 h-9" strokeWidth={2} aria-hidden />
            </span>
            <span className="text-base font-extrabold leading-tight">{t(tile.labelKey)}</span>
          </Link>
          );
        })}
      </div>
    </div>
  );
}
