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
          d="M32 9c7 2 11 9 8 16-3 8-12 12-20 10-7-2-10-9-8-16 2-8 12-12 20-10z"
          fill="#A31621"
        />
        <g stroke="#ffffff" strokeWidth="3" strokeLinecap="round">
          <path d="M20 28l9-9" />
        </g>
        <circle cx="19" cy="29" r="3" fill="#ffffff" />
        <circle cx="30" cy="18" r="3" fill="#ffffff" />
      </svg>

      {variant !== 'icon' && (
        <span className="logo__text">
          Easy<span className="logo__text-accent">Meat</span>
        </span>
      )}
    </span>
  );
}
