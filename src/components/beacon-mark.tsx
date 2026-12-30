interface BeaconMarkProps {
  size?: number;
}

export function BeaconMark({ size = 32 }: BeaconMarkProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="32" height="32" rx="9" fill="var(--accent)" />
      <path d="M16 4.5L19.3 9.5H12.7L16 4.5Z" fill="var(--accent-contrast)" />
      <path d="M13.2 11.2H18.8L20.4 24.2H11.6L13.2 11.2Z" fill="var(--accent-contrast)" />
      <path d="M12.6 15.3H19.4L19.7 17.7H12.3L12.6 15.3Z" fill="var(--accent)" />
      <path d="M11 27H21" stroke="var(--accent-contrast)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
