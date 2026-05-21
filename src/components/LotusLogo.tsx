export function LotusLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <rect x="2" y="2" width="44" height="44" rx="6" stroke="currentColor" strokeWidth="2.5" />
      <path
        d="M24 12c-2 3-2 6-2 9 0 4 2 7 2 7s2-3 2-7c0-3 0-6-2-9z"
        fill="currentColor"
      />
      <path
        d="M14 22c2 1 4 3 5 5 2 3 5 5 5 5s-1-3-3-6c-2-2-5-4-7-4z"
        fill="currentColor"
        opacity="0.75"
      />
      <path
        d="M34 22c-2 0-5 2-7 4-2 3-3 6-3 6s3-2 5-5c1-2 3-4 5-5z"
        fill="currentColor"
        opacity="0.75"
      />
      <path d="M14 34h20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
