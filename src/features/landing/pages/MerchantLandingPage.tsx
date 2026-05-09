import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button/Button';
import { Logo } from '../../../components/ui/Logo/Logo';
import { LandingFooter } from '../components/LandingFooter/LandingFooter';
import { TrendingUp, Handshake, Settings } from 'lucide-react';
import { useTheme } from '../../../app/providers/ThemeProvider';
import './MerchantLandingPage.css';

export const MerchantLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();

  return (
    <div className="landing-layout merchant-layout">
      <header className="landing-header merchant-header">
        <Logo variant={resolvedTheme === 'dark' ? 'light' : 'dark'} size="md" />
        <div className="header-badge">Merchant</div>
        <nav className="header-nav">
          <Button 
            variant="ghost" 
            className={resolvedTheme === 'dark' ? 'btn--ghost-light' : ''} 
            onClick={() => navigate('/login/merchant')}
          >
            Merchant Login
          </Button>
        </nav>
      </header>

      <main className="landing-main">
        <section className="merchant-hero-section text-center">
          <div className="merchant-badge">For Restaurant Owners</div>
          <h1 className="hero-title">Grow your restaurant's reach</h1>
          <p className="hero-subtitle">
            Partner with Mr D to get your menu in front of thousands of hungry local customers. Manage orders, track analytics, and boost your revenue.
          </p>
          <div className="hero-actions justify-center">
            <Button size="lg" variant="primary" onClick={() => navigate('/register/merchant')}>
              Apply as a Merchant
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/contact-sales')}>
              Contact Sales
            </Button>
          </div>
          
          <div className="merchant-mockup-wrapper">
            <img src="/images/merchant/Landing.png" alt="Merchant Dashboard Preview" className="mockup-img mockup-left" />
            <img src="/images/merchant/Landing_page.png" alt="Merchant App Preview" className="mockup-img mockup-right" />
          </div>

          <div className="merchant-process-section">
            <h2 className="section-title text-center">How to Get Started</h2>
            <div className="process-steps">
              <div className="process-step">
                 <div className="step-circle">1</div>
                 <h4>Apply Online</h4>
                 <p>Submit your restaurants details in minutes to get your account created instantly.</p>
              </div>
              <div className="process-step">
                 <div className="step-circle">2</div>
                 <h4>Upload Menu</h4>
                 <p>Easily add your photos and menu items via your new dedicated merchant dashboard.</p>
              </div>
              <div className="process-step">
                 <div className="step-circle">3</div>
                 <h4>Start Earning</h4>
                 <p>Go live in your area and watch the orders start coming in from local customers.</p>
              </div>
            </div>
          </div>

          <div className="merchant-features">
            <div className="feature-card">
              <div className="feature-icon"><TrendingUp size={36} strokeWidth={1.5} /></div>
              <h3>Increase Revenue</h3>
              <p>Reach new customers in your area and watch your order volume grow.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><Handshake size={36} strokeWidth={1.5} /></div>
              <h3>Reliable Delivery</h3>
              <p>Our fleet of trusted drivers ensures your food arrives hot and fresh.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><Settings size={36} strokeWidth={1.5} /></div>
              <h3>Powerful Tools</h3>
              <p>Get access to a dedicated tablet and dashboard to manage your orders.</p>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};
