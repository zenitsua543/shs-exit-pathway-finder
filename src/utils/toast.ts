export type ToastTone = 'gold' | 'success' | 'info';

export interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

type ToastListener = (toast: ToastItem | null) => void;

const listeners = new Set<ToastListener>();
let activeToast: ToastItem | null = null;
let dismissTimer: number | null = null;
let nextId = 1;

function emit(): void {
  for (const listener of listeners) {
    listener(activeToast);
  }
}

export function showToast(
  message: string,
  tone: ToastTone = 'gold',
  durationMs = 2400,
): void {
  if (!message) return;
  if (typeof window !== 'undefined' && dismissTimer !== null) {
    window.clearTimeout(dismissTimer);
    dismissTimer = null;
  }

  const id = nextId++;
  activeToast = { id, message, tone };
  emit();

  if (typeof window !== 'undefined' && durationMs > 0) {
    dismissTimer = window.setTimeout(() => {
      if (activeToast?.id === id) {
        activeToast = null;
        emit();
      }
      dismissTimer = null;
    }, durationMs);
  }
}

export function dismissToast(id?: number): void {
  if (id !== undefined && activeToast?.id !== id) return;
  if (typeof window !== 'undefined' && dismissTimer !== null) {
    window.clearTimeout(dismissTimer);
    dismissTimer = null;
  }
  activeToast = null;
  emit();
}

export function subscribeToast(listener: ToastListener): () => void {
  listeners.add(listener);
  listener(activeToast);
  return () => {
    listeners.delete(listener);
  };
}
