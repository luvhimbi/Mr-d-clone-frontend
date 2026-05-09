import { type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../../components/ui/Logo';
import { LandingFooter } from '../../features/landing/components/LandingFooter/LandingFooter';
import { useTheme } from '../providers/ThemeProvider';
import './AuthLayout.css';

export interface AuthLayoutProps {
  children: ReactNode;
  heading?: string;
  subtext?: string;
  features?: any[]; // Removing reliance to not break older pages temporarily, though we don't utilize it.
  backTo?: string;
  backLabel?: string;
  headerAction?: ReactNode;
}

export function AuthLayout({
  children,
  heading,
  subtext,
  backTo,
  backLabel = 'Back',
  headerAction,
}: AuthLayoutProps) {
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();

  return (
    <div className="auth-layout-centered">
      {/* Navbar */}
      <header className="auth-navbar">
        <div 
          className="auth-navbar-brand" 
          onClick={() => navigate('/')} 
          style={{ cursor: 'pointer', transition: 'opacity 0.2s', display: 'flex', alignItems: 'center' }}
        >
          <Logo variant={resolvedTheme === 'dark' ? 'light' : 'dark'} size="md" />
        </div>
        <div className="auth-navbar-actions">
          {backTo && (
            <Link to={backTo} className="auth-layout-back" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              color: resolvedTheme === 'dark' ? 'var(--color-neutral-400)' : 'var(--color-neutral-600)', 
              textDecoration: 'none' 
            }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              {backLabel}
            </Link>
          )}
          {headerAction}
        </div>
      </header>

      {/* Main Form Content */}
      <main className="auth-main-content">
        <div className="auth-form-card">
          {(heading || subtext) && (
            <div className="auth-form-header">
              {heading && <h1>{heading}</h1>}
              {subtext && <p>{subtext}</p>}
            </div>
          )}
          {children}
        </div>
      </main>

      {/* Footer */}
      <LandingFooter />
    </div>
  );
}

export default AuthLayout;
