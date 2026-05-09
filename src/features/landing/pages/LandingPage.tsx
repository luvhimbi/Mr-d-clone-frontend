import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronRight, 
  Utensils, 
  ShoppingBag, 
  Smartphone, 
  Clock, 
  Store, 
  Truck
} from 'lucide-react';
import { Button } from '../../../components/ui/Button/Button';
import { Logo } from '../../../components/ui/Logo/Logo';
import { LandingFooter } from '../components/LandingFooter/LandingFooter';
import { useTheme } from '../../../app/providers/ThemeProvider';
import './LandingPage.css';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();

  return (
    <div className="landing-layout">
      {/* Header */}
      <header className="landing-header">
        <Logo variant={resolvedTheme === 'dark' ? 'light' : 'dark'} size="md" />
        <nav className="header-nav">
          <Button 
            variant="ghost" 
            className={resolvedTheme === 'dark' ? 'btn--ghost-light' : ''} 
            onClick={() => navigate('/login/customer')}
          >
            Sign In
          </Button>
          <Button variant="primary" onClick={() => navigate('/register/customer')}>Create an account</Button>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="landing-main">
        <section className="hero-section">
          <div className="hero-content">
            <h1 className="hero-title">Order food from your favourite restaurants</h1>
            <p className="hero-subtitle">
              Get daily delicious deals and R50 OFF your first order from over 12 000 restaurants, all delivered in 60 minutes.
            </p>
            
            <div className="hero-actions">
              <Button size="lg" variant="primary" onClick={() => navigate('/register/customer')}>
                Order Now
              </Button>
            </div>
            
            <div className="hero-features">
              <div className="feat-chip">
                <Clock size={16} />
                <span>60 min delivery</span>
              </div>
              <div className="feat-chip">
                <Utensils size={16} />
                <span>12,000+ Restaurants</span>
              </div>
            </div>
          </div>

          <div className="hero-graphic">
             <div className="mock-app-card">
               <div className="mock-header">
                 <div className="mock-dot" style={{ background: 'var(--color-success-500)'}}></div>
                 <span>Your Order's on the way!</span>
               </div>
               <div className="mock-body">
                 <div className="mock-line"></div>
                 <div className="mock-line short"></div>
                 <div className="mock-line medium"></div>
               </div>
               <div className="mock-status">
                 <Truck size={14} style={{ marginRight: '8px' }} />
                 Driver arriving in 5 mins
               </div>
             </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="categories-section">
          <div className="category-card" onClick={() => navigate('/register/customer')}>
            <div className="cat-icon-box food">
              <Utensils size={32} />
            </div>
            <div className="cat-info">
              <h3>Food</h3>
              <p>Choose from 12 000 of the best restaurants.</p>
              <div className="cat-action">Order food <ChevronRight size={16} /></div>
            </div>
          </div>

          <div className="category-card" onClick={() => navigate('/register/customer')}>
            <div className="cat-icon-box groceries">
              <ShoppingBag size={32} />
            </div>
            <div className="cat-info">
              <h3>Groceries</h3>
              <p>Fresh groceries delivered in 60 minutes.</p>
              <div className="cat-action">Shop groceries <ChevronRight size={16} /></div>
            </div>
          </div>

          <div className="category-card" onClick={() => navigate('/register/customer')}>
            <div className="cat-icon-box retail">
              <Store size={32} />
            </div>
            <div className="cat-info">
              <h3>Shops</h3>
              <p>Retail therapy delivered to your door.</p>
              <div className="cat-action">Visit shops <ChevronRight size={16} /></div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="how-it-works-section">
          <h2 className="section-title text-center">How it works</h2>
          <div className="steps-grid">
            <div className="step-item">
              <div className="step-icon-wrapper">
                <Smartphone size={32} />
              </div>
              <h3>Choose Your Feast</h3>
              <p>Browse hundreds of local restaurants and pick the meal you are craving.</p>
            </div>
            <div className="step-item">
              <div className="step-icon-wrapper">
                <Utensils size={32} />
              </div>
              <h3>Fast Preparation</h3>
              <p>The restaurant instantly receives your order and starts preparing it fresh.</p>
            </div>
            <div className="step-item">
              <div className="step-icon-wrapper">
                <Truck size={32} />
              </div>
              <h3>Enjoy Delivery</h3>
              <p>Track your driver arriving right at your doorstep and enjoy the food!</p>
            </div>
          </div>
        </section>

        {/* Opportunities Section */}
        <section className="opportunities-section">
          <div className="opportunity-card merchant-card">
            <h2>Add your restaurant</h2>
            <p>List your business on South Africa's favourite delivery platform.</p>
            <Button variant="secondary" onClick={() => navigate('/register/merchant')}>Get started</Button>
          </div>
          <div className="opportunity-card driver-card">
            <h2>Become a driver</h2>
            <p>Earn money on your own schedule. Be your own boss, drive when you want.</p>
            <Button variant="secondary" onClick={() => navigate('/register/driver')}>Sign up to drive</Button>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};

