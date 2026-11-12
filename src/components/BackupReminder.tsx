import i18n from '@/i18n';
import { X, Download } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/db';
import { buildBackupJsonString, backupFileName } from '@/lib/backup';
import { formatDistanceToNow } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import type { Locale } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { toast } from 'sonner';

const LOCALES: Record<string, Locale> = { fr, en: enUS };

interface BackupReminderProps {
  lastBackupAt: Date | string | null;
  onDismiss: () => void;
  onBackup: () => void;
}

export default function BackupReminder({ lastBackupAt, onDismiss, onBackup }: BackupReminderProps) {
  const { t, i18n } = useTranslation('settings');
  const dateLocale = LOCALES[i18n.language] ?? fr;

  const timeAgo = lastBackupAt
    ? formatDistanceToNow(lastBackupAt instanceof Date ? lastBackupAt : new Date(lastBackupAt), { addSuffix: true, locale: dateLocale })
    : null;

  return (
    <Card className="border-primary/20 bg-primary/5 shadow-sm">
      <CardContent className="p-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-muted text-foreground flex items-center justify-center shrink-0 mt-0.5">
            <Download className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">{t('backupReminder.title')}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {lastBackupAt
                ? t('backupReminder.lastBackup', { time: timeAgo })
                : t('backupReminder.neverBackedUp')}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button size="sm" variant="ghost" onClick={onDismiss} className="h-11 w-11 p-0">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="w-full mt-2 h-8 text-xs font-semibold border-primary/30 text-primary hover:bg-primary/10"
          onClick={onBackup}
        >
          <Download className="w-3.5 h-3.5 mr-1" />
          {t('backupReminder.backupNow')}
        </Button>
      </CardContent>
    </Card>
  );
}

// Utility to check if backup reminder should show
export function shouldShowBackupReminder(lastBackupAt: Date | string | null): boolean {
  if (!lastBackupAt) return true;
  const date = lastBackupAt instanceof Date ? lastBackupAt : new Date(lastBackupAt);
  const hoursSince = (Date.now() - date.getTime()) / (1000 * 60 * 60);
  return hoursSince >= 24;
}

// Export all data as JSON and trigger download
export async function exportBackupData() {
  const fileName = backupFileName();
  const jsonString = await buildBackupJsonString();

  if (Capacitor.isNativePlatform()) {
    try {
      // Save JSON file in cache directory so we can share it
      const result = await Filesystem.writeFile({
        path: fileName,
        data: jsonString,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });

      // Share the written file using Android system share dialog
      await Share.share({
        title: i18n.t('settings:backupReminder.shareTitle'),
        text: i18n.t('settings:backupReminder.shareText'),
        url: result.uri,
        dialogTitle: i18n.t('settings:backupReminder.shareDialogTitle'),
      });

      toast.success(i18n.t('settings:backupReminder.successCreated'));
    } catch {
      toast.error(i18n.t('settings:backupReminder.errorCreateShare'));
    }
  } else {
    let shared = false;
    // Telephone : un seul geste pour envoyer la sauvegarde sur WhatsApp, Drive, etc.
    try {
      const file = new File([jsonString], fileName, { type: 'application/json' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: i18n.t('settings:backupReminder.shareTitle'),
          text: i18n.t('settings:backupReminder.shareText'),
        });
        shared = true;
        toast.success(i18n.t('settings:backupReminder.successCreated'));
      }
    } catch (err) {
      // L'utilisateur a ferme la fenetre de partage : on ne telecharge pas derriere son dos
      if (err instanceof DOMException && err.name === 'AbortError') return;
    }
    if (!shared) {
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(i18n.t('settings:backupReminder.successDownloaded'));
    }
  }

  // Update last backup time
  const settings = await db.storeSettings.toCollection().first();
  if (settings?.id) {
    await db.storeSettings.update(settings.id, { lastBackupAt: new Date() });
  }
}
