import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'banner' | 'compact';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'banner' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled) return null;
  if (!isInstallable && !isIOS) return null;
  if (variant === 'banner' && dismissed) return null;

  const triggerInstall = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      {variant === 'compact' ? (
        <div className="pt-3 mt-3 border-t border-slate-100 dark:border-white/[0.06]">
          <button
            type="button"
            onClick={triggerInstall}
            className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm font-medium bg-[#14532D] hover:bg-[#166534] dark:bg-[#22A06B] dark:hover:bg-[#1F9161] text-white transition-colors cursor-pointer"
          >
            {isIOS ? <Share className="w-4 h-4 shrink-0" /> : <Download className="w-4 h-4 shrink-0" />}
            <span>Установить приложение</span>
          </button>
        </div>
      ) : (
        <div className="animate-panel-in w-full max-w-[1180px] mx-auto flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-white/95 dark:bg-[#141D28]/95 border border-slate-200/90 dark:border-white/[0.08]">
          <div className="text-[13px] text-slate-700 dark:text-slate-200 leading-snug">
            <span className="font-semibold text-slate-900 dark:text-white">Установить «Сапёр»</span>
            <span className="hidden sm:inline text-slate-500 dark:text-slate-400">
              {' '}— открывается на весь экран и работает офлайн
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={triggerInstall}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium rounded-xl bg-[#14532D] hover:bg-[#166534] dark:bg-[#22A06B] dark:hover:bg-[#1F9161] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isIOS ? <Share className="w-3.5 h-3.5 shrink-0" /> : <Download className="w-3.5 h-3.5 shrink-0" />}
              <span>Установить</span>
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Скрыть предложение установки"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 dark:bg-black/70 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowIOSGuide(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Установка на iPhone и iPad"
        >
          <div className="animate-panel-in w-full max-w-sm rounded-2xl bg-white dark:bg-[#141D28] border border-slate-200 dark:border-white/[0.08] shadow-2xl p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Установка на iPhone / iPad
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Закрыть"
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>
                1. Нажмите кнопку <strong className="text-slate-900 dark:text-white">«Поделиться»</strong> в панели Safari.
              </li>
              <li>
                2. Пролистайте вниз и выберите{' '}
                <strong className="text-slate-900 dark:text-white">«На экран "Домой"»</strong>.
              </li>
              <li>
                3. Нажмите <strong className="text-slate-900 dark:text-white">«Добавить»</strong> — игра появится как отдельное приложение.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-4 w-full py-2.5 text-sm font-medium rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer"
            >
              Понятно
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[84px] sm:bottom-4 left-1/2 -translate-x-1/2 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#141D28]/95 dark:bg-white/95 text-white dark:text-slate-900 text-xs font-medium shadow-lg whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Офлайн-режим — игра работает без интернета</span>
    </div>
  );
};
