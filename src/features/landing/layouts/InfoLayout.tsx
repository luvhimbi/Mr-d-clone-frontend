import React, { type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../../../components/ui/Logo';
import { Button } from '../../../components/ui/Button/Button';
import { LandingFooter } from '../components/LandingFooter/LandingFooter';
import './InfoLayout.css';

interface InfoLayoutProps {
  title: string;
  lastUpdated?: string;
  children: ReactNode;
}

export const InfoLayout: React.FC<InfoLayoutProps> = ({ title, lastUpdated, children }) => {
  const navigate = useNavigate();

  return (
    <div className="info-layout">
      {/* Header */}
      <header className="landing-header">
        <div className="auth-navbar-brand" onClick={() => navigate('/')} style={{ cursor: 'pointer', transition: 'opacity 0.2s', display: 'flex', alignItems: 'center' }}>
          <Logo variant="dark" size="md" />
        </div>
        <nav className="header-nav">
          <Button variant="ghost" onClick={() => navigate(-1)}>Back</Button>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="info-main-content">
        <div className="info-document-card">
          <h1 className="info-title">{title}</h1>
          {lastUpdated && <p className="info-date">Last Updated: {lastUpdated}</p>}
          <div className="info-prose">
            {children}
          </div>
        </div>
      </main>

      {/* Footer */}
      <LandingFooter />
    </div>
  );
};
