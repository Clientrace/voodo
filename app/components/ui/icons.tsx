/** Shared inline icons. Sized in px because they sit inside fixed controls. */

/* ---------------------------------------------------------------- types */

export interface IconProps {
  size?: number;
}

/* ------------------------------------------------------------ components */

export const PlayIcon = ({ size = 14 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="currentColor">
    <path d="M2.5 0.5L13 7L2.5 13.5V0.5Z" />
  </svg>
);

export const PauseIcon = ({ size = 14 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="currentColor">
    <rect x="1" y="0.5" width="4.5" height="13" rx="1.5" />
    <rect x="8.5" y="0.5" width="4.5" height="13" rx="1.5" />
  </svg>
);

export const CheckIcon = () => (
  <svg viewBox="0 0 20 20" className="text-black">
    <path
      fill="currentColor"
      d="M7.629 14.571l-4.2-4.2 1.414-1.414 2.786 2.786 6.914-6.914 1.414 1.414z"
    />
  </svg>
);

export const ClockIcon = ({ size = 10 }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);
