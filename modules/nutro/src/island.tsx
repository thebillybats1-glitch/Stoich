import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import './index.css';
import App from './App';
import {
  createDefaultNutroSyncedState,
  type ColdStartHostBridge,
  type NutroSyncedState,
} from './storage/hostBridge';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class NutroErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message:
        error instanceof Error
          ? error.message
          : 'Unexpected error in NUTRO LK module.',
    };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('[NUTRO LK] Render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          id="nutro-root"
          className="rounded-xl border border-[var(--bio-crimson-border)] bg-[var(--surface)] p-5 text-sm text-[var(--fg)] space-y-2"
        >
          <div className="font-medium text-[var(--bio-crimson)]">
            NUTRO LK encountered a rendering error
          </div>
          <p className="text-xs text-[var(--muted)]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="inline-flex h-8 items-center rounded-lg border border-[var(--line-strong)] bg-[var(--surface-soft)] px-3 text-xs font-medium text-[var(--fg)] cursor-pointer"
          >
            Reload NUTRO LK
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

let mountedRoot: Root | null = null;
let activeSubRouteListener: ((subRoute: string) => void) | null = null;

function createStandaloneFallbackBridge(): ColdStartHostBridge {
  let state = createDefaultNutroSyncedState();
  const listeners = new Set<(next: NutroSyncedState) => void>();
  return {
    getNutroState: () => state,
    saveNutroState: (next) => {
      state = next;
      listeners.forEach((fn) => fn(state));
    },
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

export function mount(
  container: HTMLElement,
  hostBridge?: ColdStartHostBridge
): void {
  if (!container) return;
  if (mountedRoot) {
    mountedRoot.unmount();
    mountedRoot = null;
  }
  const bridge = hostBridge ?? createStandaloneFallbackBridge();
  mountedRoot = createRoot(container);
  mountedRoot.render(
    <NutroErrorBoundary>
      <App
        hostBridge={bridge}
        registerSubRouteHandler={(handler) => {
          activeSubRouteListener = handler;
        }}
      />
    </NutroErrorBoundary>
  );
}

export function unmount(): void {
  activeSubRouteListener = null;
  if (mountedRoot) {
    mountedRoot.unmount();
    mountedRoot = null;
  }
}

export function setSubRoute(subRoute: string): void {
  if (activeSubRouteListener) {
    activeSubRouteListener(subRoute);
  }
}

// Register standardized Stoich module island contract
if (typeof window !== 'undefined') {
  const win = window as unknown as {
    StoichModules?: Record<string, unknown>;
  };
  win.StoichModules = win.StoichModules || {};
  win.StoichModules.nutro = { mount, unmount, setSubRoute };
}
