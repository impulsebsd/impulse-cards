// ============================================================================
// Krunked Cards — Browser Entry Point
// ============================================================================

import { GameApp } from './app/GameApp.ts';

function lockViewportGestures(): void {
  const blockPinch = (event: Event): void => {
    event.preventDefault();
  };
  document.addEventListener('gesturestart', blockPinch, { passive: false });
  document.addEventListener('gesturechange', blockPinch, { passive: false });
  document.addEventListener('gestureend', blockPinch, { passive: false });
  document.addEventListener(
    'touchmove',
    (event) => {
      if (event.touches.length > 1) event.preventDefault();
    },
    { passive: false }
  );
  document.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });
}

function registerInstallServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('./sw.js').catch(() => {
      /* Install stays optional if the worker cannot register. */
    });
  });
}

function bootstrap(): void {
  lockViewportGestures();
  registerInstallServiceWorker();
  const canvas = document.getElementById('gl-canvas') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui-root') as HTMLElement | null;

  if (!canvas || !uiRoot) {
    throw new Error('Impulse Cards mount nodes (#gl-canvas, #ui-root) not found.');
  }

  const app = new GameApp(canvas, uiRoot);
  void app.start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
