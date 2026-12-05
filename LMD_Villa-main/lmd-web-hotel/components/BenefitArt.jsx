'use client';
// Small flat illustrations for the benefit strip. Drawn in code so they stay crisp and on-brand.
export default function BenefitArt({ kind }) {
  if (kind === 'deals') return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <ellipse cx="32" cy="57" rx="19" ry="3.4" fill="#241553" opacity=".08" />
      <path d="M22 9h20a10 10 0 0 1 10 10v18a10 10 0 0 1-10 10H22a10 10 0 0 1-10-10V19A10 10 0 0 1 22 9z" fill="#4C1D95" />
      <path d="M22 9h20a10 10 0 0 1 10 10v3H12v-3A10 10 0 0 1 22 9z" fill="#6D3BD4" />
      <circle cx="29" cy="24" r="3.2" fill="#fff" />
      <circle cx="39" cy="35" r="3.2" fill="#fff" />
      <path d="M40 22 28 37" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="16" cy="49" r="7.6" fill="#E7AE27" />
      <circle cx="16" cy="49" r="5" fill="#FFD469" />
      <circle cx="25" cy="52" r="6" fill="#D99E1E" />
      <circle cx="25" cy="52" r="3.8" fill="#FFD469" />
      <path d="M52 7l1.5 3.3 3.3 1.5-3.3 1.5L52 16.6l-1.5-3.3L47.2 11.8l3.3-1.5z" fill="#C4A9F7" />
    </svg>
  );
  if (kind === 'support') return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <ellipse cx="31" cy="57" rx="19" ry="3.4" fill="#7C1537" opacity=".08" />
      <path d="M15 10h26a9 9 0 0 1 9 9v15a9 9 0 0 1-9 9H29l-9 8v-8h-5a9 9 0 0 1-9-9V19a9 9 0 0 1 9-9z" fill="#141416" />
      <path d="M15 10h26a9 9 0 0 1 9 9v3H6v-3a9 9 0 0 1 9-9z" fill="#141416" />
      <circle cx="20" cy="29" r="2.7" fill="#fff" />
      <circle cx="28" cy="29" r="2.7" fill="#fff" opacity=".85" />
      <circle cx="36" cy="29" r="2.7" fill="#fff" opacity=".7" />
      <circle cx="49" cy="45" r="8.5" fill="#F5F5F5" />
      <path d="M45 45.5l2.8 2.8 4.6-5.6" stroke="#141416" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (kind === 'selection') return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <ellipse cx="32" cy="57" rx="20" ry="3.4" fill="#2E3238" opacity=".08" />
      <path d="M7 22l16-7v34L7 56z" fill="#8C9299" />
      <path d="M23 15l18 7v34l-18-7z" fill="#E0E0E0" />
      <path d="M41 22l16-7v34l-16 7z" fill="#3B4048" />
      <path d="M15 26l3-1.5M15 32l3-1.5M49 27l3-1.5M49 33l3-1.5" stroke="#fff" strokeOpacity=".55" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M31 8c-4.6 0-8.3 3.6-8.3 8.1 0 5.6 8.3 13.4 8.3 13.4s8.3-7.8 8.3-13.4C39.3 11.6 35.6 8 31 8z" fill="#F0523C" />
      <circle cx="31" cy="16" r="3.1" fill="#fff" />
      <path d="M48 20c-3 0-5.4 2.4-5.4 5.3 0 3.6 5.4 8.7 5.4 8.7s5.4-5.1 5.4-8.7c0-2.9-2.4-5.3-5.4-5.3z" fill="#E23C3C" />
      <circle cx="48" cy="25.2" r="2" fill="#fff" />
    </svg>
  );
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <ellipse cx="32" cy="57" rx="20" ry="3.4" fill="#7A5410" opacity=".08" />
      <rect x="7" y="24" width="25" height="30" rx="4" fill="#E2B141" />
      <rect x="32" y="33" width="21" height="21" rx="4" fill="#E7E7E7" />
      <rect x="12" y="30" width="5" height="5" rx="1.2" fill="#FFF6DC" />
      <rect x="21" y="30" width="5" height="5" rx="1.2" fill="#FFF6DC" />
      <rect x="12" y="39" width="5" height="5" rx="1.2" fill="#FFF6DC" />
      <rect x="21" y="39" width="5" height="5" rx="1.2" fill="#FFF6DC" />
      <rect x="37" y="39" width="5" height="5" rx="1.2" fill="#E2B141" />
      <rect x="44" y="39" width="5" height="5" rx="1.2" fill="#E2B141" />
      <rect x="16" y="48" width="8" height="6" rx="1.5" fill="#B98A22" />
      <circle cx="49" cy="19" r="9" fill="#F0B72F" />
      <circle cx="49" cy="19" r="6.4" fill="#FFD469" />
      <path d="M46.4 16.4h5.2M46.4 19.4h4M48.2 20.6c.6 1 1.6 1.4 2.6 1.2" stroke="#B98A22" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
