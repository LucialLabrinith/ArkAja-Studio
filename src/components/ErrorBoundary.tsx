import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected display error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[Zynthe Studio ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0b0c0e] text-[#FAF8F5] flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full border border-[#2A2E37] bg-[#121418] p-8 text-center space-y-5">
            <span className="text-[10px] tracking-[0.28em] uppercase font-mono text-[#D8C7A5] block">
              ZYNTHE STUDIO
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-normal">
              Something went wrong while loading this view.
            </h1>
            <p className="text-xs font-sans font-light text-[#8E929A] leading-relaxed">
              {this.state.message}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 text-[11px] tracking-[0.2em] uppercase font-medium bg-[#FAF8F5] text-[#0b0c0e] hover:bg-[#D8C7A5] transition-colors cursor-pointer"
              >
                Reload Page
              </button>
              <a
                href="mailto:zynthestudio@gmail.com"
                className="px-5 py-2.5 text-[11px] tracking-[0.18em] uppercase font-medium border border-[#2E333B] text-[#C5CAD5] hover:border-[#D8C7A5] hover:text-[#FAF8F5] transition-colors"
              >
                Contact Support
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
