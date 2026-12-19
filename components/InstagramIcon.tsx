export const INSTAGRAM_URL = "https://www.instagram.com/d3mifarm_wsb";
export const INSTAGRAM_HANDLE = "@d3mifarm_wsb";

interface InstagramIconProps {
  className?: string;
}

export function InstagramIcon({ className = "h-4 w-4" }: InstagramIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}
