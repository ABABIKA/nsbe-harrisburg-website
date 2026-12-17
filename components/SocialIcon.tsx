export type SocialPlatform = "Instagram" | "LinkedIn" | "TikTok";

export function SocialIcon({ platform }: { platform: SocialPlatform }) {
  if (platform === "Instagram") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="18" cy="6" r="1.25" fill="currentColor" />
      </svg>
    );
  }

  if (platform === "LinkedIn") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M5.2 3.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4ZM3.3 9.5h3.8v11H3.3v-11Zm6.2 0h3.6V11h.1a4 4 0 0 1 3.6-2c3.9 0 4.6 2.5 4.6 5.7v5.8h-3.8v-5.1c0-1.2 0-2.8-1.8-2.8s-2.1 1.3-2.1 2.7v5.2H9.5v-11Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M16.7 3c.3 2.1 1.5 3.5 3.3 3.8v3.2a8 8 0 0 1-3.3-1v6.4c0 3.5-2 5.6-5.4 5.6a5 5 0 0 1-5.2-5.1c0-3.2 2.6-5.4 6-5v3.4c-1.7-.5-2.7.3-2.7 1.6a1.8 1.8 0 0 0 1.9 1.8c1.4 0 2-.9 2-2.4V3h3.4Z" />
    </svg>
  );
}
