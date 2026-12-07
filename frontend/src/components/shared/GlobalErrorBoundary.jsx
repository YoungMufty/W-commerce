import React from 'react';
import { RefreshCw, Home, AlertTriangle } from 'lucide-react';

export default class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('[GlobalErrorBoundary] Uncaught render error:', error, info);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[70vh] w-full flex items-center justify-center p-6 bg-[var(--bg-primary)] text-[var(--text-main)]">
          <div className="max-w-md w-full nue-glass-card p-6 sm:p-8 rounded-3xl text-center border border-[var(--border-color)] shadow-[var(--neu-shadow)] space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <AlertTriangle size={26} />
            </div>
            <h2 className="text-xl font-black tracking-tight text-[var(--text-main)]">
              Something went wrong
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              We hit an unexpected display issue on this view. Try reloading or returning to the marketplace.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  this.handleRetry();
                  window.location.reload();
                }}
                className="flex-1 py-2.5 px-4 rounded-xl nue-glass-primary font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw size={14} />
                <span>Reload Page</span>
              </button>
              <a
                href="/shop"
                onClick={this.handleRetry}
                className="flex-1 py-2.5 px-4 rounded-xl nue-glass-btn font-bold text-xs flex items-center justify-center gap-2 text-[var(--text-main)]"
              >
                <Home size={14} />
                <span>Go to Shop</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
