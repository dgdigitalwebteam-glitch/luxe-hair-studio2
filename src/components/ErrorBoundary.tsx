import { Component, type ErrorInfo, type ReactNode } from 'react';
import firebaseConfig from '../../firebase-applet-config.json';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
  isQuotaError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
    isQuotaError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    const raw = error.message || 'An unexpected application error occurred.';
    const isQuotaError = raw.toLowerCase().includes('quota exceeded');
    return {
      hasError: true,
      message: raw,
      isQuotaError,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught ErrorBoundary exception:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const upgradeUrl = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId}/data?openUpgradeDialog=true`;

    return (
      <div className="min-h-screen bg-[#F8F4EE] text-[#211B1B] flex items-center justify-center p-6">
        <div className="max-w-lg w-full border border-[#E8DCD0] bg-white p-8">
          <p className="text-xs tracking-[0.16em] uppercase text-[#70243C] mb-3">
            Luxe Hair Studio
          </p>
          <h1 className="font-display text-3xl font-normal mb-3">
            {this.state.isQuotaError ? 'Daily Database Quota Reached' : 'Unable to Complete Request'}
          </h1>
          <p className="text-sm text-[#6E645E] leading-relaxed mb-6">
            {this.state.isQuotaError
              ? 'Firestore free daily quota has been reached and will reset at midnight Pacific time. You can review or upgrade your database plan in the Firebase console.'
              : 'A database or connection error interrupted this action. Please reload to restore your session.'}
          </p>

          {this.state.isQuotaError && (
            <p className="text-xs font-mono text-[#6E645E] break-all mb-6 bg-[#F8F4EE] p-3">
              {upgradeUrl}
            </p>
          )}

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={this.handleReload}
              className="px-5 py-2.5 bg-[#70243C] text-[#F8F4EE] text-sm font-medium hover:bg-[#571B2E] transition-colors whitespace-nowrap shrink-0"
            >
              Reload Studio
            </button>
          </div>
        </div>
      </div>
    );
  }
}
