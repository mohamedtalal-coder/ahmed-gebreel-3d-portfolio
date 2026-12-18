import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Graceful fallback if WebGL is unavailable or context is lost on an older device.
 * The Navbar, Voice Reels, Reviews, and WhatsApp Booking HUD remain 100% usable.
 */
export class CanvasErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 text-center text-slate-200">
          <div className="max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
            <h2 className="text-lg font-extrabold text-amber-400">
              Ahmed Gebreel — Voice-Over Studio
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              3D WebGL acceleration isn&apos;t available on this browser, so you&apos;re
              viewing lightweight studio mode. Use the navigation bar above to
              listen to demos, view verified reviews, or book via WhatsApp.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
