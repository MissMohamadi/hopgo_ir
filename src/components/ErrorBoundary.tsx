import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/src/components/Button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('HopGo UI ErrorBoundary:', error, info);
  }

  private handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100dvh] items-center justify-center bg-cream px-5 py-12 dark:bg-plum-950">
          <div className="w-full max-w-md rounded-3xl border border-plum-800/12 bg-white p-8 text-center shadow-[var(--shadow-elevated)] dark:border-cream/12 dark:bg-plum-900">
            <h1 className="text-xl font-extrabold text-plum-900 dark:text-cream">
              خطای غیرمنتظره رخ داد
            </h1>
            <p className="mt-3 text-sm leading-7 text-plum-800/75 dark:text-cream/75">
              برای ادامه لطفاً صفحه را دوباره بارگذاری کنید. داده‌های ذخیره‌شده‌ی شما دست‌نخورده
              باقی می‌مانند.
            </p>
            <div className="mt-6">
              <Button variant="primary" className="w-full" onClick={this.handleReload}>
                بارگذاری مجدد
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
