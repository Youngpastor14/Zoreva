import { Component, type ErrorInfo, type ReactNode } from 'react';

interface CanErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface CanErrorBoundaryState {
  hasError: boolean;
}

export class CanErrorBoundary extends Component<
  CanErrorBoundaryProps,
  CanErrorBoundaryState
> {
  state: CanErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): CanErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Gracefully fall back to the lightweight SVG can without noisy logs
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
