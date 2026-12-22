import { App } from '@capacitor/app';
import { Capacitor, registerPlugin } from '@capacitor/core';

interface ScreenPlugin {
  setRunning(options: { running: boolean }): Promise<void>;
}

const Screen = registerPlugin<ScreenPlugin>('Screen');
const native = Capacitor.isNativePlatform();

/**
 * Durante a corrida, a tela não apaga e deslizar perto da borda não aciona o voltar do Android.
 * No navegador não faz nada.
 */
export function setScreenRunning(running: boolean): void {
  if (native) void Screen.setRunning({ running });
}

/** Botão voltar do Android e Esc no teclado. */
export function onBack(handler: () => void): void {
  if (native) void App.addListener('backButton', handler);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !e.repeat) handler();
  });
}

export function leaveApp(): void {
  if (native) void App.minimizeApp();
}
