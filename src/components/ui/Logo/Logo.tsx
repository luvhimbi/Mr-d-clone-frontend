import './Logo.css';

export interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export function Logo({ variant = 'dark', size = 'md', showTagline = true }: LogoProps) {
  const classes = ['logo', size !== 'md' && `logo--${size}`].filter(Boolean).join(' ');

  return (
    <div className={classes}>
      <div className="logo__icon">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Delivery bag icon */}
          <path
            d="M16 6V5C16 3.34 14.66 2 13 2H11C9.34 2 8 3.34 8 5V6"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M3 8C3 7.44772 3.44772 7 4 7H20C20.5523 7 21 7.44772 21 8V19C21 20.6569 19.6569 22 18 22H6C4.34315 22 3 20.6569 3 19V8Z"
            stroke="white"
            strokeWidth="2"
          />
          <path
            d="M12 11V15M10 13H14"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="logo__text">
        <span className={`logo__brand logo__brand--${variant}`}>Mr D</span>
        {showTagline && (
          <span className={`logo__tagline logo__tagline--${variant}`}>Delivery</span>
        )}
      </div>
    </div>
  );
}

export default Logo;
