import { registerSW } from 'virtual:pwa-register';

export type UpdateCheckStatus =
  | 'idle'
  | 'checking'
  | 'downloading'
  | 'update-ready'
  | 'up-to-date'
  | 'offline'
  | 'unavailable'
  | 'error';

export interface UpdateCheckState {
  status: UpdateCheckStatus;
  lastCheckedAt: Date | null;
}

type Listener = (state: UpdateCheckState) => void;

let initialized = false;
let hadInitialController = false;
let swRegistration: ServiceWorkerRegistration | null = null;
let updateSWFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let currentState: UpdateCheckState = {
  status: 'idle',
  lastCheckedAt: null,
};

const listeners = new Set<Listener>();

function emit(next: Partial<UpdateCheckState>) {
  currentState = { ...currentState, ...next };
  listeners.forEach((listener) => listener(currentState));
}

function attachRegistrationListeners(reg: ServiceWorkerRegistration) {
  if (swRegistration === reg) return;
  swRegistration = reg;

  if (reg.waiting && navigator.serviceWorker.controller) {
    emit({ status: 'update-ready', lastCheckedAt: new Date() });
  }

  reg.addEventListener('updatefound', () => {
    const installing = reg.installing;
    if (!installing) return;

    const hadControllerAtStart = Boolean(navigator.serviceWorker.controller);

    installing.addEventListener('statechange', () => {
      if (!hadControllerAtStart) return;
      if (installing.state === 'installed' || installing.state === 'activated') {
        emit({ status: 'update-ready', lastCheckedAt: new Date() });
      }
    });
  });
}

let lastBackgroundCheckAt = 0;
const BACKGROUND_CHECK_INTERVAL_MS = 5 * 60 * 1000;

function triggerSilentUpdateCheck() {
  if (typeof window === 'undefined' || !navigator.onLine || !swRegistration) return;
  const now = Date.now();
  if (now - lastBackgroundCheckAt < BACKGROUND_CHECK_INTERVAL_MS) return;
  if (currentState.status === 'update-ready') return;
  lastBackgroundCheckAt = now;
  void swRegistration.update().catch(() => {
    // Ignore transient network errors during background update check
  });
}

export function initPWAUpdate(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if ('serviceWorker' in navigator) {
    hadInitialController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadInitialController) {
        emit({ status: 'update-ready', lastCheckedAt: new Date() });
      } else {
        hadInitialController = true;
      }
    });
  }

  updateSWFn = registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        attachRegistrationListeners(registration);
        triggerSilentUpdateCheck();
      }
    },
    onNeedRefresh() {
      emit({ status: 'update-ready', lastCheckedAt: new Date() });
    },
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      triggerSilentUpdateCheck();
    }
  });

  window.addEventListener('online', () => {
    triggerSilentUpdateCheck();
  });
}

export function getUpdateState(): UpdateCheckState {
  return currentState;
}

export function subscribeUpdateState(listener: Listener): () => void {
  listeners.add(listener);
  listener(currentState);
  return () => {
    listeners.delete(listener);
  };
}

function waitForWorkerSettled(
  worker: ServiceWorker,
  timeoutMs = 15000
): Promise<'installed' | 'activated' | 'redundant' | 'timeout'> {
  return new Promise((resolve) => {
    if (worker.state === 'installed' || worker.state === 'activated' || worker.state === 'redundant') {
      resolve(worker.state);
      return;
    }

    let settled = false;
    const finish = (result: 'installed' | 'activated' | 'redundant' | 'timeout') => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker.removeEventListener('statechange', onStateChange);
      resolve(result);
    };

    const onStateChange = () => {
      if (worker.state === 'installed' || worker.state === 'activated' || worker.state === 'redundant') {
        finish(worker.state);
      }
    };

    const timer = window.setTimeout(() => finish('timeout'), timeoutMs);
    worker.addEventListener('statechange', onStateChange);
  });
}

export async function checkForAppUpdate(): Promise<void> {
  if (typeof window === 'undefined') return;

  if (!navigator.onLine) {
    emit({ status: 'offline', lastCheckedAt: new Date() });
    return;
  }

  if (!('serviceWorker' in navigator)) {
    emit({ status: 'unavailable', lastCheckedAt: new Date() });
    return;
  }

  emit({ status: 'checking' });

  try {
    const registration =
      swRegistration ?? (await navigator.serviceWorker.getRegistration()) ?? null;

    if (!registration) {
      emit({ status: 'unavailable', lastCheckedAt: new Date() });
      return;
    }

    attachRegistrationListeners(registration);

    const hadController = Boolean(navigator.serviceWorker.controller);

    if (registration.waiting && hadController) {
      emit({ status: 'update-ready', lastCheckedAt: new Date() });
      return;
    }

    let sawControllerChange = false;
    const onControllerChange = () => {
      if (hadController) {
        sawControllerChange = true;
      }
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange, {
      once: true,
    });

    await registration.update();

    // Give a brief moment for updatefound/controllerchange events to fire
    await new Promise((resolve) => window.setTimeout(resolve, 400));

    if (sawControllerChange || (registration.waiting && hadController)) {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      emit({ status: 'update-ready', lastCheckedAt: new Date() });
      return;
    }

    const installing = registration.installing;
    if (installing) {
      emit({ status: 'downloading' });
      const result = await waitForWorkerSettled(installing);
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      if (
        hadController &&
        (sawControllerChange || result === 'activated' || result === 'installed')
      ) {
        emit({ status: 'update-ready', lastCheckedAt: new Date() });
      } else {
        emit({ status: 'up-to-date', lastCheckedAt: new Date() });
      }
      return;
    }

    navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    emit({ status: 'up-to-date', lastCheckedAt: new Date() });
  } catch {
    emit({ status: 'error', lastCheckedAt: new Date() });
  }
}

export async function applyAppUpdate(): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    const registration =
      swRegistration ??
      ('serviceWorker' in navigator
        ? (await navigator.serviceWorker.getRegistration()) ?? null
        : null);

    if (registration?.waiting) {
      await new Promise<void>((resolve) => {
        const done = () => resolve();
        navigator.serviceWorker.addEventListener('controllerchange', done, { once: true });
        registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
        window.setTimeout(done, 1000);
      });
    } else if (updateSWFn) {
      await updateSWFn(true);
      return;
    }
  } catch {
    // Fall through to standard reload
  }

  window.location.reload();
}
