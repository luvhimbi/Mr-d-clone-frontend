import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../../../../components/ui/Logo/Logo';
import { useTheme } from '../../../../app/providers/ThemeProvider';
import './LandingFooter.css';

export const LandingFooter: React.FC = () => {
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();

  return (
    <footer className="landing-rich-footer">
      <div className="footer-container">
        <div className="footer-brand-col">
          <Logo variant={resolvedTheme === 'dark' ? 'light' : 'dark'} size="md" />
          <p className="footer-tagline">
            Bringing your beautiful city's best local food straight to your door.
          </p>
        </div>

        <div className="footer-links-col">
          <h4>Discover</h4>
          <ul>
            <li><a href="#" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Home</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); navigate('/about'); }}>About Us</a></li>
            <li><a href="#" onClick={(e) => e.preventDefault()}>Careers</a></li>
          </ul>
        </div>

        <div className="footer-links-col">
          <h4>Partner with Us</h4>
          <ul>
            <li><a href="#" onClick={(e) => { e.preventDefault(); navigate('/merchant-partner'); }}>Add Your Restaurant</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); navigate('/driver-partner'); }}>Sign Up to Drive</a></li>
          </ul>
        </div>

        <div className="footer-links-col">
          <h4>Legal Support</h4>
          <ul>
            <li><a href="#" onClick={(e) => { e.preventDefault(); navigate('/legal/terms'); }}>Terms of Service</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); navigate('/legal/privacy'); }}>Privacy Policy</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); navigate('/legal/cookie'); }}>Cookie Policy</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); navigate('/legal/popi'); }}>POPI Act</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Mr D Delivery. All rights reserved.</p>
      </div>
    </footer>
  );
};
