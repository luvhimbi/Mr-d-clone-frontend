import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button/Button';
import { Logo } from '../../../components/ui/Logo/Logo';
import { LandingFooter } from '../components/LandingFooter/LandingFooter';
import { Clock, Banknote, Headphones, Car, Smartphone, IdCard } from 'lucide-react';
import { useTheme } from '../../../app/providers/ThemeProvider';
import './DriverLandingPage.css';

export const DriverLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();

  return (
    <div className="landing-layout driver-layout">
      <header className="landing-header">
        <Logo variant={resolvedTheme === 'dark' ? 'light' : 'dark'} size="md" />
        <nav className="header-nav">
          <Button 
            variant="ghost" 
            className={resolvedTheme === 'dark' ? 'btn--ghost-light' : ''} 
            onClick={() => navigate('/login/driver')}
          >
            Driver Login
          </Button>
        </nav>
      </header>

      <main className="landing-main">
        <section className="driver-hero-section text-center">
          <div className="driver-hero-content">
            <h1 className="hero-title">Drive and earn on your terms</h1>
            <p className="hero-subtitle">
              Join the Mr D Clone delivery fleet. Flexible hours, competitive pay, and you keep 100% of your tips.
            </p>
            <div className="hero-actions justify-center">
              <Button size="lg" variant="primary" onClick={() => navigate('/register/driver')}>
                Apply Now To Drive
              </Button>
            </div>
          </div>
          
          <div className="driver-mockup-wrapper">
            <img src="/images/drivers/Landing.png" alt="Driver App View 1" className="mockup-img mockup-left" />
            <img src="/images/drivers/Landing_page.png" alt="Driver App View 2" className="mockup-img mockup-right" />
          </div>

          <div className="driver-requirements-section">
            <h2 className="section-title text-center">What You Need</h2>
            <div className="requirements-list">
              <div className="requirement-item">
                 <span><Car size={36} strokeWidth={1.5} /></span>
                 <h4>Reliable Vehicle</h4>
                 <p>A car, scooter, or bicycle that is safe and functional.</p>
              </div>
              <div className="requirement-item">
                 <span><Smartphone size={36} strokeWidth={1.5} /></span>
                 <h4>Smartphone</h4>
                 <p>An iPhone or Android device with a data plan.</p>
              </div>
              <div className="requirement-item">
                 <span><IdCard size={36} strokeWidth={1.5} /></span>
                 <h4>Valid ID & Age</h4>
                 <p>Must be 18+ with valid identification (and driver's license if driving a car).</p>
              </div>
            </div>
          </div>

          <div className="benefits-grid">
            <div className="benefit-item">
              <div className="benefit-icon"><Clock size={36} strokeWidth={1.5} /></div>
              <h3>Flexible Hours</h3>
              <p>Work when you want, log off when you are done. Your vehicle, your time.</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon"><Banknote size={36} strokeWidth={1.5} /></div>
              <h3>Earn Reliably</h3>
              <p>Get paid on time consistently. Predictable earnings with every delivery.</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon"><Headphones size={36} strokeWidth={1.5} /></div>
              <h3>Support 24/7</h3>
              <p>Our dedicated support team is ready to assist you any time you need help.</p>
            </div>
          </div>
        </section>
      </main>
      
      <LandingFooter />
    </div>
  );
};
