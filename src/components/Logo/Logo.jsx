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
        <circle cx="24" cy="24" r="21" fill="none" stroke="#D4A017" strokeWidth="3.5" />
        <path
          d="M31 11c6 2 9 8 7 14-2 7-10 11-17 9-6-2-9-8-7-14 2-7 10-11 17-9z"
          fill="currentColor"
        />
        <path
          d="M17 29c-2-5 1-11 7-13"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        <g stroke="#ffffff" strokeWidth="3" strokeLinecap="round">
          <path d="M21 27l7-6" />
        </g>
        <circle cx="20" cy="28" r="2.6" fill="#ffffff" />
        <circle cx="29" cy="20" r="2.6" fill="#ffffff" />
      </svg>

      {variant !== 'icon' && (
        <span className="logo__text">
          Easy<span className="logo__text-accent">Meat</span>
        </span>
      )}
    </span>
  );
}
