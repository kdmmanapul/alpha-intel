// Sentry for the edge runtime (proxy.ts). Inert until a DSN is set.
import * as Sentry from "@sentry/nextjs";
import { sentryBaseOptions } from "./lib/monitoring/sentryOptions";

Sentry.init(sentryBaseOptions(process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN));
