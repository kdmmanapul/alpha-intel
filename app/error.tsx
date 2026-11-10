"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import StatusScreen, { SecondaryButton } from "./components/StatusScreen";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Server errors arrive with only a digest; the full stack is in the server logs.
    console.error("[app error]", error.digest ?? "", error);
    Sentry.captureException(error);
  }, [error]);

  return (
    <StatusScreen
      code="ERROR"
      title="Something went wrong"
      message={
        error.digest
          ? `An unexpected error occurred. If it keeps happening, contact support with reference ${error.digest}.`
          : "An unexpected error occurred. Please try again."
      }
      action={<SecondaryButton onClick={reset}>Try again</SecondaryButton>}
    />
  );
}
