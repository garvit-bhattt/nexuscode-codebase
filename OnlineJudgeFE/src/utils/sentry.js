/**
 * Sentry Error Tracking - Modern SDK
 * Migrated from deprecated raven-js to @sentry/vue
 *
 * To use: Import this file in your main app entry before Vue initialization.
 * Set SENTRY_DSN environment variable or replace the DSN placeholder below.
 */
import Vue from "vue";
import * as Sentry from "@sentry/vue";
import { BrowserTracing } from "@sentry/tracing";

// Only initialize in production (or if explicitly enabled)
const SENTRY_DSN = process.env.SENTRY_DSN || "";

if (SENTRY_DSN && process.env.NODE_ENV === "production") {
  Sentry.init({
    Vue,
    dsn: SENTRY_DSN,
    release: process.env.VERSION || "dev",
    environment: process.env.NODE_ENV,
    integrations: [
      new BrowserTracing({
        tracingOrigins: ["localhost", /^\//],
      }),
    ],
    tracesSampleRate: 0.2, // 20% of transactions for performance monitoring
    ignoreErrors: [
      // Common browser extensions and noise
      "ResizeObserver loop limit exceeded",
      "Non-Error promise rejection captured",
      /^Script error\.?$/,
      // Network errors that aren't actionable
      "Network request failed",
      "NetworkError",
    ],
    beforeSend(event, hint) {
      // Filter out errors from browser extensions
      if (event.request && event.request.url) {
        if (
          event.request.url.includes("chrome-extension://") ||
          event.request.url.includes("moz-extension://")
        ) {
          return null;
        }
      }
      return event;
    },
  });

  console.log("[Sentry] Error tracking initialized");
} else {
  console.log("[Sentry] Disabled (no DSN or not in production)");
}

// Export Sentry for manual error capture if needed
export default Sentry;
