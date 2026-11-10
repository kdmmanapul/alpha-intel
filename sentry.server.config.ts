// Sentry for the Node.js server runtime (API routes, server components).
// Inert until SENTRY_DSN (or NEXT_PUBLIC_SENTRY_DSN) is set.
import * as Sentry from "@sentry/nextjs";
import { sentryBaseOptions } from "./lib/monitoring/sentryOptions";

Sentry.init(sentryBaseOptions(process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN));
