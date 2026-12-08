import { useParams, useSearchParams } from "react-router";
import { WordPressDetailPage } from "@/components/wordpress/detail/wordpress-detail-page";
import { resolveHostingWordPressReturnTo } from "@/components/wordpress/wordpress-return-to";
import React, { Component, type ErrorInfo, type ReactNode } from "react";

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("CRITICAL RENDERING ERROR:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', color: 'red', border: '1px solid red', margin: '20px', backgroundColor: '#fff' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>Something went wrong in WordPressDetailPage.</h2>
          <p style={{ fontWeight: 'bold' }}>{this.state.error?.message}</p>
          <pre style={{ fontSize: '12px', overflow: 'auto', maxHeight: '300px', backgroundColor: '#f5f5f5', padding: '10px' }}>
            {this.state.error?.stack}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function WordPressDetailRoute() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const hostingReturnTo = resolveHostingWordPressReturnTo(searchParams.get("returnTo"));

  if (!id) {
    return (
      <div style={{ padding: "50px", backgroundColor: "#fff" }}>
        <h1>Installation ID is missing from URL</h1>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <WordPressDetailPage
        installationId={id}
        backTo={hostingReturnTo ?? "/hq/wordpress"}
        backLabel={hostingReturnTo ? "Back to hosting" : "Back to WordPress"}
      />
    </ErrorBoundary>
  );
}
