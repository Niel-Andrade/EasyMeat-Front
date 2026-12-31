import './Logo.css';

export default function Logo({ variant = 'full', size = 'md', color = 'primary' }) {
  return (
    <span className={`logo logo--${variant} logo--${size} logo--${color}`}>
      <svg
        className="logo__icon"
        viewBox="0 0 48 48"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M13 36c-6-3-8-10-5-17C11 11 19 6 28 7c8 1 14 7 13 15-1 9-9 15-18 14-4 0-7 1-10 0z"
          fill="currentColor"
        />
        <circle cx="30" cy="23" r="6" fill="#ffffff" />
        <circle cx="30" cy="23" r="2.6" fill="currentColor" opacity="0.35" />
        <path
          d="M14 31c3 3 8 4 12 2"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />
      </svg>

      {variant !== 'icon' && (
        <span className="logo__text">
          Easy<span className="logo__text-accent">Meat</span>
        </span>
      )}
    </span>
  );
}
