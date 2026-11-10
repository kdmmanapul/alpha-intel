// Sentry in the browser and the Capacitor WebView. Inert until
// NEXT_PUBLIC_SENTRY_DSN is set.
import * as Sentry from "@sentry/nextjs";
import { sentryBaseOptions } from "./lib/monitoring/sentryOptions";

Sentry.init(sentryBaseOptions(process.env.NEXT_PUBLIC_SENTRY_DSN));

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
