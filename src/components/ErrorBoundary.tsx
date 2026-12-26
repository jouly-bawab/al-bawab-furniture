import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#FAF7F2] text-[#241B15] flex items-center justify-center p-6"
        >
          <div className="max-w-lg w-full bg-white border border-[#E8DFD1] p-8 space-y-4">
            <h1 className="text-2xl font-display-editorial font-bold text-[#3E2A1E]">
              حدث خطأ غير متوقع
            </h1>
            <p className="text-sm text-[#6A5B4E] leading-relaxed">
              نعتذر عن هذا الخلل المؤقت. يرجى إعادة تحميل الصفحة للمتابعة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#3E2A1E] text-[#FAF7F2] text-sm font-medium hover:bg-[#5C402E] transition-colors cursor-pointer"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
