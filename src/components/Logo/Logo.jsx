import './Logo.css';

// Logo do EasyMeat: corte de carne com faca no círculo dourado.
export default function Logo({ variant = 'full', size = 'md', color = 'primary' }) {
  return (
    <span className={`logo logo--${variant} logo--${size} logo--${color}`}>
      <svg
        className="logo__icon"
        viewBox="0 0 48 48"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="20.5" fill="none" stroke="#D4A017" strokeWidth="3.6" />
        <path
          d="M9 31 C8 22 17 16.5 26 17.5 C35 18.5 39 24 37.5 30 C36 37 28 41 20 40 C13 39 9.5 36 9 31 Z"
          fill="#A61C1C"
        />
        <path
          d="M13 30.5 C12.5 24.5 18.5 20.5 25.5 21.2 C31.5 21.8 34.5 25.5 33.5 29.5 C32.5 34 27 36.8 21 36.2 C16 35.7 13.3 33.8 13 30.5 Z"
          fill="none"
          stroke="#F3D9C8"
          strokeWidth="1.8"
        />
        <ellipse cx="20" cy="30" rx="3.6" ry="2.4" fill="#FFFFFF" transform="rotate(-14 20 30)" />
        <path
          d="M34.5 8.5 L15.5 29.5 Q25 28.5 38.5 12.5 Z"
          fill="#C9CED6"
          stroke="#FFFFFF"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M37 3.5 L42.5 9 L38.5 12.5 L34.5 8.5 Z"
          fill="#6B4226"
          stroke="#D4A017"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <circle cx="39.8" cy="7.6" r="1.1" fill="#D4A017" />
      </svg>

      {variant !== 'icon' && (
        <span className="logo__text">
          Easy<span className="logo__text-accent">Meat</span>
        </span>
      )}
    </span>
  );
}
