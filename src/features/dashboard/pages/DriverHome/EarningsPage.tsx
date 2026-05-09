import { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Clock, 
  ChevronRight
} from 'lucide-react';
import { driverService } from '../../../../services/driver/driver.service';
import type { DriverEarnings } from '../../../../services/driver/driver.service';
import './EarningsPage.css';

export function EarningsPage() {
  const [stats, setStats] = useState<DriverEarnings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await driverService.getEarnings();
        setStats(data);
      } catch (err) {
        console.error('Failed to fetch earnings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="earnings-loading">
        <Clock className="animate-spin" size={32} />
        <p>Calculating your earnings...</p>
      </div>
    );
  }

  return (
    <div className="earnings-page animate-fade-in">
      <header className="earnings-header">
        <div className="header-text">
          <h1>Earnings</h1>
          <p>Track your payouts and delivery performance</p>
        </div>
      </header>

      {/* Main Stats Row */}
      <div className="earnings-stats-row">
        <div className="stat-card-white">
          <div className="stat-icon-blob">
            <DollarSign size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Balance</span>
            <h2 className="stat-value">R {(stats?.totalEarnings || 0).toFixed(2)}</h2>
          </div>
        </div>

        <div className="stat-card-white">
          <div className="stat-icon-blob secondary">
            <Clock size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Deliveries</span>
            <h2 className="stat-value">{stats?.totalDeliveries || 0}</h2>
          </div>
        </div>
      </div>

      {/* History Section */}
      <section className="earnings-section">
        <div className="section-header">
          <h2>Payout History</h2>
          <button className="view-all-link">View All Sessions <ChevronRight size={16} /></button>
        </div>

        <div className="payout-list">
           <div className="payout-item">
              <div className="payout-date-box">
                <div>
                  <span className="payout-date">21 Apr 2026</span>
                  <span className="payout-time">02:45 AM · Active Session</span>
                </div>
              </div>
              <div className="payout-amount-box text-right">
                <span className="payout-amt">R {(stats?.totalEarnings || 0).toFixed(2)}</span>
                <span className="payout-status success">Pending Payout</span>
              </div>
           </div>
        </div>
      </section>
    </div>
  );
}

export default EarningsPage;
