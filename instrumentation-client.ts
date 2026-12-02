if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  import("@sentry/nextjs").then((s) =>
    s.init({
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      environment: process.env.NEXT_PUBLIC_APP_ENV,
    }),
  );
}
if (process.env.NEXT_PUBLIC_POSTHOG_KEY) {
  import("posthog-js").then(({ default: p }) =>
    p.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
      autocapture: false,
      disable_session_recording: true,
      person_profiles: "never",
    }),
  );
}
