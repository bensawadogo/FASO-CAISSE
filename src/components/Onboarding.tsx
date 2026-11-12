import { useNavigate } from 'react-router-dom';
import { BUSINESS_PRESETS, CATEGORY_COLORS, getPreset, getPresetExtras } from '@/lib/business-presets';
import { useState, useMemo, useEffect } from 'react';
import { Store, MapPin, Phone, ChevronRight, ChevronLeft, ShoppingCart, Package, Shield, Database, Palette, Download, CheckCircle2, Globe, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { db, type Product } from '@/lib/db';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import ThemeColorPicker from '@/components/ThemeColorPicker';
import { applyThemeColor } from '@/hooks/use-theme-color';
import { usePWAInstall } from '@/hooks/use-pwa-install';
import { isNativePlatform } from '@/lib/printer';
import { restoreFromBackupData } from '@/lib/backup';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '@/i18n';

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const { t, i18n } = useTranslation('onboarding');
  const isNative = useMemo(() => isNativePlatform(), []);

  const tutorialSlides = useMemo(() => [
    {
      icon: Store,
      title: t('slides.welcome.title'),
      description: t('slides.welcome.description'),
      color: 'text-primary bg-primary/10',
      isWelcome: true,
    },
    {
      icon: ShoppingCart,
      title: t('slides.cashier.title'),
      description: t('slides.cashier.description'),
      color: 'text-primary bg-primary/10',
    },
    {
      icon: Package,
      title: t('slides.stock.title'),
      description: t('slides.stock.description'),
      color: 'text-primary bg-primary/10',
    },
    {
      icon: Shield,
      title: t('slides.data.title'),
      description: t('slides.data.description'),
      color: 'text-foreground bg-muted/60',
    },
  ], [t]);
  // Web/PWA: tutorial slides (0-3), install (4), store setup (5)
  // APK/native: tutorial slides (0-3), store setup (4)
  const [step, setStep] = useState(0);
  const [storeName, setStoreName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [loadDummy, setLoadDummy] = useState(false);
  const [businessType, setBusinessType] = useState('');
  const [showMoreInfo, setShowMoreInfo] = useState(false);
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [themeColor, setThemeColorState] = useState('215');
  const [installDone, setInstallDone] = useState(false);
  const { canInstall, isInstalled, install } = usePWAInstall();

  const hasInstallStep = !isNative;
  const totalSteps = tutorialSlides.length + (hasInstallStep ? 2 : 1); // tutorials + (install) + store setup
  const isTutorialStep = step < tutorialSlides.length;
  const isInstallStep = hasInstallStep && step === tutorialSlides.length;
  const isStoreStep = step === tutorialSlides.length + (hasInstallStep ? 1 : 0);
  const tutorialIndex = step;

  const seedDummyData = async () => {
    const now = new Date();
    const dummyProducts = [
      { name: 'Riz local', sku: 'RZ001', categoryId: 1, price: 600, hpp: 500, stock: 200, unit: 'kg', description: 'Vendu au kilo', createdAt: now, updatedAt: now, isDeleted: 0, deletedAt: null },
      { name: 'Huile végétale 1 L', sku: 'HU001', categoryId: 1, price: 1500, hpp: 1250, stock: 60, unit: 'litre', createdAt: now, updatedAt: now, isDeleted: 0, deletedAt: null },
      { name: 'Sucre en morceaux', sku: 'SU001', categoryId: 1, price: 800, hpp: 650, stock: 80, unit: 'paquet', createdAt: now, updatedAt: now, isDeleted: 0, deletedAt: null },
      { name: 'Spaghetti 500 g', sku: 'SP001', categoryId: 1, price: 450, hpp: 350, stock: 120, unit: 'paquet', createdAt: now, updatedAt: now, isDeleted: 0, deletedAt: null },
      { name: 'Sardines en boîte', sku: 'SA001', categoryId: 1, price: 700, hpp: 550, stock: 90, unit: 'boîte', createdAt: now, updatedAt: now, isDeleted: 0, deletedAt: null },
      { name: 'Eau minérale 1,5 L', sku: 'EA001', categoryId: 2, price: 500, hpp: 350, stock: 150, unit: 'bouteille', createdAt: now, updatedAt: now, isDeleted: 0, deletedAt: null },
      { name: 'Jus de bissap', sku: 'BI001', categoryId: 2, price: 200, hpp: 100, stock: 200, unit: 'sachet', description: 'Sachet de jus glacé', createdAt: now, updatedAt: now, isDeleted: 0, deletedAt: null },
      { name: 'Boisson gazeuse 33 cl', sku: 'BG001', categoryId: 2, price: 400, hpp: 300, stock: 120, unit: 'bouteille', createdAt: now, updatedAt: now, isDeleted: 0, deletedAt: null },
      { name: 'Lait en poudre (sachet)', sku: 'LA001', categoryId: 2, price: 250, hpp: 180, stock: 150, unit: 'sachet', createdAt: now, updatedAt: now, isDeleted: 0, deletedAt: null },
      { name: 'Savon de ménage', sku: 'SV001', categoryId: 3, price: 300, hpp: 220, stock: 100, unit: 'pièce', createdAt: now, updatedAt: now, isDeleted: 0, deletedAt: null },
      { name: 'Allumettes', sku: 'AL001', categoryId: 3, price: 100, hpp: 70, stock: 200, unit: 'boîte', createdAt: now, updatedAt: now, isDeleted: 0, deletedAt: null },
    ];

    const dummySuppliers = [
      { name: 'Grossiste du marché central', phone: '70 11 22 33', address: 'Marché central, Ouagadougou', notes: 'Vivres et produits de base', createdAt: now, isDeleted: 0, deletedAt: null },
      { name: 'Dépôt de boissons', phone: '76 22 33 44', address: 'Zogona, Ouagadougou', notes: 'Boissons', createdAt: now, isDeleted: 0, deletedAt: null },
    ];

    // Ensure all units used by sample products exist in master units table.
    // seedDefaultData() already adds the 9 default units; here we only add
    // the extras that the sample data uses (e.g. 'sachet', 'boîte').
    const sampleUnits = Array.from(new Set(dummyProducts.map(p => p.unit).filter(Boolean)));
    const existingUnits = await db.units.toArray();
    const existingNames = new Set(existingUnits.map(u => u.name));
    const unitNow = new Date();
    for (const u of sampleUnits) {
      if (existingNames.has(u)) continue;
      try {
        await db.units.add({
          name: u,
          isDefault: 1,
          createdAt: unitNow,
          isDeleted: 0,
          deletedAt: null,
        });
        existingNames.add(u);
      } catch {
        // unique-constraint race: ignore
      }
    }

    await db.products.bulkAdd(dummyProducts);
    await db.suppliers.bulkAdd(dummySuppliers);

    const discNull: 'percentage' | 'nominal' | null = null;

    const tx1Id = await db.transactions.add({
      subtotal: 2200, discountType: discNull, discountValue: 0, discountAmount: 0, total: 2200,
      paymentMethodId: 1, paymentAmount: 2500, change: 300, profit: 500,
      date: new Date(now.getTime() - 3600000), receiptNumber: 'TX-DEMO-001',
    });
    await db.transactionItems.bulkAdd([
      { transactionId: tx1Id as number, productId: 1, productName: 'Riz local', quantity: 2, price: 600, hpp: 500, discountType: discNull, discountValue: 0, discountAmount: 0, subtotal: 1200 },
      { transactionId: tx1Id as number, productId: 6, productName: 'Eau minérale 1,5 L', quantity: 2, price: 500, hpp: 350, discountType: discNull, discountValue: 0, discountAmount: 0, subtotal: 1000 },
    ]);

    const tx2Id = await db.transactions.add({
      subtotal: 1900, discountType: discNull, discountValue: 0, discountAmount: 0, total: 1900,
      paymentMethodId: 2, paymentAmount: 1900, change: 0, profit: 450,
      date: new Date(now.getTime() - 1800000), receiptNumber: 'TX-DEMO-002',
    });
    await db.transactionItems.bulkAdd([
      { transactionId: tx2Id as number, productId: 2, productName: 'Huile végétale 1 L', quantity: 1, price: 1500, hpp: 1250, discountType: discNull, discountValue: 0, discountAmount: 0, subtotal: 1500 },
      { transactionId: tx2Id as number, productId: 7, productName: 'Jus de bissap', quantity: 2, price: 200, hpp: 100, discountType: discNull, discountValue: 0, discountAmount: 0, subtotal: 400 },
    ]);

    const tx3Id = await db.transactions.add({
      subtotal: 1900, discountType: discNull, discountValue: 0, discountAmount: 0, total: 1900,
      paymentMethodId: 1, paymentAmount: 2000, change: 100, profit: 400,
      date: new Date(now.getTime() - 900000), receiptNumber: 'TX-DEMO-003',
    });
    await db.transactionItems.bulkAdd([
      { transactionId: tx3Id as number, productId: 3, productName: 'Sucre en morceaux', quantity: 1, price: 800, hpp: 650, discountType: discNull, discountValue: 0, discountAmount: 0, subtotal: 800 },
      { transactionId: tx3Id as number, productId: 5, productName: 'Sardines en boîte', quantity: 1, price: 700, hpp: 550, discountType: discNull, discountValue: 0, discountAmount: 0, subtotal: 700 },
      { transactionId: tx3Id as number, productId: 8, productName: 'Boisson gazeuse 33 cl', quantity: 1, price: 400, hpp: 300, discountType: discNull, discountValue: 0, discountAmount: 0, subtotal: 400 },
    ]);
  };

  const handleRestore = () => {
    if (restoring) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      setRestoring(true);
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        await restoreFromBackupData(data);
        await finishAfterRestore(t('toast.restoreSuccess'));
      } catch (err) {
        toast.error(err instanceof Error ? err.message : t('toast.restoreError'));
      } finally {
        setRestoring(false);
      }
    };
    input.click();
  };

  // Tutup wizard onboarding setelah restore berhasil (paksa onboardingDone).
  const finishAfterRestore = async (successMsg: string) => {
    const s = await db.storeSettings.toCollection().first();
    if (s?.id) {
      await db.storeSettings.update(s.id, { onboardingDone: true });
    } else {
      await db.storeSettings.add({
        storeName: 'Ma boutique',
        address: '',
        phone: '',
        receiptFooter: 'Merci de votre visite !',
        printLogo: false,
        onboardingDone: true,
        lastBackupAt: null,
        deviceId: crypto.randomUUID(),
      });
    }
    toast.success(successMsg);
    onComplete();
  };

  const handleFinish = async () => {
    if (!storeName.trim()) return;
    setSaving(true);
    try {
      const existing = await db.storeSettings.toCollection().first();
      if (existing?.id) {
        await db.storeSettings.update(existing.id, {
          storeName: storeName.trim(),
          address: address.trim(),
          phone: phone.trim(),
          onboardingDone: true,
          themeColor,
          businessType: businessType || undefined,
          allowDebt: existing.allowDebt ?? true,
        });
      } else {
        await db.storeSettings.add({
          storeName: storeName.trim(),
          address: address.trim(),
          phone: phone.trim(),
          receiptFooter: 'Merci de votre visite !',
          printLogo: false,
          onboardingDone: true,
          lastBackupAt: null,
          themeColor,
          businessType: businessType || undefined,
          allowDebt: true,
          deviceId: crypto.randomUUID(),
        });
      }

      if (loadDummy) {
        await seedDummyData();
      }

      // Rayons du type de commerce (installation neuve seulement : on ne touche pas aux données d'un commerçant existant)
      const preset = getPreset(businessType);
      const useCatalog = !!preset && preset.categories.length > 0 && !loadDummy;
      if (useCatalog && preset && (await db.products.count()) === 0) {
        await db.categories.clear();
        await db.categories.bulkAdd(
          preset.categories.map((c, i) => ({
            name: c.name,
            color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
            icon: '',
            createdAt: new Date(),
            isDeleted: 0,
            deletedAt: null,
          })),
        );

        // Dépenses propres au métier (en plus de loyer, électricité, salaires…)
        const knownExpenses = new Set((await db.expenseCategories.toArray()).map(c => c.name.trim().toLowerCase()));
        const extraExpenses = getPresetExtras(businessType).expenses.filter(n => !knownExpenses.has(n.toLowerCase()));
        if (extraExpenses.length > 0) {
          await db.expenseCategories.bulkAdd(
            extraExpenses.map((name, i) => ({
              name,
              color: CATEGORY_COLORS[(i + 3) % CATEGORY_COLORS.length],
              icon: '',
              isDefault: 0,
              createdAt: new Date(),
              isDeleted: 0,
              deletedAt: null,
            })),
          );
        }
      }

      // Fresh installs shouldn't see the "What's New" modal for shipped
      // features that exist at install time — those aren't new to them.
      // Mark every current feature id as seen so they only get future ones.
  
      onComplete();
      if (useCatalog) navigate('/catalog');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-x-0 top-0 z-[100] bg-background max-w-lg md:max-w-6xl mx-auto overflow-y-auto" style={{ height: '100dvh', WebkitOverflowScrolling: 'touch' }}>
      <div className="min-h-full flex flex-col">
        <div className="relative flex items-center justify-center gap-2 pt-8 pb-4">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                i === step ? 'w-6 bg-primary' : 'w-1.5 bg-muted-foreground/20'
              )}
            />
          ))}
          {isTutorialStep && (
            <button
              type="button"
              onClick={() => setStep(tutorialSlides.length + (hasInstallStep ? 1 : 0))}
              className="absolute right-4 top-6 h-10 px-3 rounded-lg text-base font-semibold text-muted-foreground active:bg-muted"
            >
              {t('navigation.skip')}
            </button>
          )}
        </div>

      <div className="flex-1 flex flex-col px-4">
        {isTutorialStep ? (
          /* Tutorial slides */
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
            {(() => {
              const slide = tutorialSlides[tutorialIndex];
              const Icon = slide.icon;
              return (
                <>
                  {tutorialIndex === 0 ? (
                    <>
                      <img
                        src="/header-icon.png"
                        alt="Caisse Faso"
                        className="w-28 h-28 object-contain"
                      />
                      <div className="space-y-3">
                        <h2 className="text-2xl font-bold tracking-tight">{slide.title}</h2>
                        <p className="text-muted-foreground leading-relaxed max-w-xs mx-auto">{slide.description}</p>
                      </div>
                      {/* Language picker */}
                      <div className="w-full max-w-xs space-y-2">
                        <p className="text-xs text-muted-foreground font-medium">{t('language.title')}</p>
                        <div className="grid grid-cols-3 gap-2">
                          {SUPPORTED_LANGUAGES.map(({ code, label }) => (
                            <button
                              key={code}
                              type="button"
                              onClick={() => i18n.changeLanguage(code as SupportedLanguage)}
                              className={cn(
                                'flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all duration-200',
                                i18n.language === code
                                  ? 'border-primary bg-primary/5 shadow-sm'
                                  : 'border-border hover:border-primary/30 hover:bg-muted/50'
                              )}
                            >
                              <Globe className="w-6 h-6 text-primary" aria-hidden />
                              <span className={cn(
                                'text-sm font-semibold leading-tight text-center',
                                i18n.language === code ? 'text-primary' : 'text-foreground'
                              )}>
                                {label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className={cn('w-24 h-24 rounded-3xl flex items-center justify-center', slide.color)}>
                      <Icon className="w-12 h-12" />
                    </div>
                  )}
                  {tutorialIndex === 0 ? null : (
                    <div className="space-y-3">
                      <h2 className="text-2xl font-bold tracking-tight">{slide.title}</h2>
                      <p className="text-muted-foreground leading-relaxed max-w-xs mx-auto">{slide.description}</p>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        ) : isInstallStep ? (
          /* Install step - FIRST, before anything else */
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
            <div className={cn('w-24 h-24 rounded-3xl flex items-center justify-center',
              isInstalled || installDone ? 'text-success bg-success/10' : 'text-primary bg-primary/10'
            )}>
              {isInstalled || installDone ? <CheckCircle2 className="w-12 h-12" /> : <Download className="w-12 h-12" />}
            </div>
            <div className="space-y-3">
              <h2 className="text-2xl font-bold tracking-tight">
                {isInstalled || installDone ? t('install.installed') : t('install.title')}
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-xs mx-auto">
                {isInstalled || installDone
                  ? t('install.installedDesc')
                  : t('install.desc')}
              </p>
            </div>
            {!isInstalled && !installDone && (
              canInstall ? (
                <div className="space-y-3 w-full max-w-xs">
                  <Button
                    size="lg"
                    className="w-full h-12 text-base font-semibold"
                    onClick={async () => {
                      const ok = await install();
                      if (ok) {
                        setInstallDone(true);
                        toast.success(t('install.success'));
                      }
                    }}
                  >
                    <Download className="w-5 h-5 mr-2" />
                    {t('install.button')}
                  </Button>
                  <Button
                    variant="ghost"
                    size="lg"
                    className="w-full h-12 text-base text-muted-foreground"
                    onClick={() => setStep(s => s + 1)}
                  >
                    <Globe className="w-5 h-5 mr-2" />
                    {t('install.continueBrowser')}
                  </Button>
                </div>
              ) : (
                <div className="space-y-3 max-w-xs">
                  <p className="text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: t('install.chromeHint') }} />
                  <p className="text-xs text-muted-foreground/70">
                    {t('install.safariHint')}
                  </p>
                </div>
              )
            )}
          </div>
        ) : (
          /* Store setup - LAST */
          <div className="flex-1 flex flex-col overflow-y-auto space-y-6 py-4 -mx-1 px-1" style={{ WebkitOverflowScrolling: 'touch' }}>
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
                <Store className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">{t('store.title')}</h2>
              <p className="text-sm text-muted-foreground">{t('store.subtitle')}</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="storeName" className="flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5" />
                  {t('store.storeName')} <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="storeName"
                  placeholder={t('store.storeNamePlaceholder')}
                  value={storeName}
                  onChange={e => setStoreName(e.target.value)}
                  className="h-14 text-lg"
                />
              </div>
              {/* Type de commerce : préremplit les rayons et propose un catalogue */}
              <div className="space-y-2">
                <Label className="text-base font-bold">{t('store.businessType')}</Label>
                <div className="grid grid-cols-2 gap-2">
                  {BUSINESS_PRESETS.map(bp => {
                    const Icon = bp.icon;
                    const active = businessType === bp.id;
                    return (
                      <button
                        key={bp.id}
                        type="button"
                        onClick={() => setBusinessType(bp.id)}
                        className={cn(
                          'flex flex-col items-center gap-1.5 rounded-2xl border-2 p-3 text-center transition-colors active:scale-95 min-h-[96px] justify-center',
                          active ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-foreground',
                        )}
                      >
                        <Icon className="w-7 h-7" />
                        <span className="text-sm font-bold leading-tight">{bp.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowMoreInfo(v => !v)}
                className="w-full h-12 rounded-xl bg-muted text-base font-semibold"
              >
                {showMoreInfo ? t('store.lessInfo') : t('store.moreInfo')}
              </button>

              {showMoreInfo && (
                <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address" className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {t('store.address')}
                </Label>
                <Input
                  id="address"
                  placeholder={t('store.addressPlaceholder')}
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  {t('store.phone')}
                </Label>
                <Input
                  id="phone"
                  placeholder={t('store.phonePlaceholder')}
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="h-12"
                  type="tel"
                />
              </div>

              {/* Dummy data toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                    <Database className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{t('store.loadDummy')}</p>
                    <p className="text-xs text-muted-foreground">{t('store.loadDummyDesc')}</p>
                  </div>
                </div>
                <Switch checked={loadDummy} onCheckedChange={setLoadDummy} />
              </div>

              {/* Theme color picker */}
              <div className="space-y-2.5 p-3 rounded-xl bg-muted/50 border border-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                    <Palette className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{t('store.theme')}</p>
                    <p className="text-xs text-muted-foreground">{t('store.themeDesc')}</p>
                  </div>
                </div>
                <ThemeColorPicker
                  value={themeColor}
                  onChange={hue => {
                    setThemeColorState(hue);
                    applyThemeColor(hue);
                  }}
                />
              </div>
                </div>
              )}
            </div>

            {/* Restaurer une sauvegarde : en bas, pour ceux qui changent de téléphone */}
            <div className="border-t pt-4 text-center">
              <p className="text-sm text-muted-foreground">{t('restore.desc')}</p>
              <Button variant="ghost" className="mt-1 h-12 text-base gap-2 text-primary" onClick={handleRestore} disabled={restoring}>
                <Upload className="w-5 h-5" />
                {restoring ? t('restore.restoring') : t('restore.backupButton')}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="px-4 pt-4 flex items-center gap-3" style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom, 2rem))' }}>
        {step > 0 && !isInstallStep && (
          <Button
            variant="outline"
            size="lg"
            onClick={() => setStep(s => s - 1)}
            className="h-12"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
        )}
        {isInstallStep ? (
          <>
            {(isInstalled || installDone) && (
              <Button
                size="lg"
                className="flex-1 h-12 text-base font-semibold"
                onClick={() => setStep(s => s + 1)}
              >
                {t('navigation.next')}
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
            {!canInstall && !isInstalled && !installDone && (
              <Button
                size="lg"
                className="flex-1 h-12 text-base font-semibold"
                onClick={() => setStep(s => s + 1)}
              >
                {t('navigation.next')}
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </>
        ) : isStoreStep ? (
          <Button
            size="lg"
            className="flex-1 h-12 text-base font-semibold"
            onClick={handleFinish}
            disabled={!storeName.trim() || saving}
          >
            {saving ? t('navigation.saving') : t('navigation.finish')}
          </Button>
        ) : (
          <Button
            size="lg"
            className="flex-1 h-12 text-base font-semibold"
            onClick={() => setStep(s => s + 1)}
          >
            {t('navigation.next')}
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        )}
      </div>
      </div>
    </div>
  );
}
