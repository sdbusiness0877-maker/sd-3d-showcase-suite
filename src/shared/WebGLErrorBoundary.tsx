import React from 'react';

interface Props {
  fallbackTitle: string;
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
}

/** Non-intrusive fallback boundary keeping typography and controls readable if WebGL throws. */
export class WebGLErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 right-4 z-20 rounded-full border border-white/15 bg-black/75 px-3 py-1.5 text-[11px] text-neutral-300 backdrop-blur-md"
        >
          {this.props.fallbackTitle}: Ambient mode
        </div>
      );
    }
    return this.props.children;
  }
}
