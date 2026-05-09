import React from 'react';
import { InfoLayout } from '../../layouts/InfoLayout';

export const PrivacyPage: React.FC = () => {
  return (
    <InfoLayout title="Privacy Policy" lastUpdated="April 13, 2026">
      <p>
        Your privacy is critically important to us. At Mr D Clone, we follow a few fundamental principles:
      </p>
      <h2>Data Collection</h2>
      <p>
        We only collect the information we truly need. This includes your name, delivery address, and payment information 
        required to facilitate food delivery. We also collect usage data to help us improve our platform's user experience.
      </p>
      <h2>Data Sharing</h2>
      <p>
        We do not share your personal information with anyone except to comply with the law, develop our products, 
        or protect our rights. Delivery drivers only receive the necessary address to complete your specific order.
      </p>
      <h2>Security</h2>
      <p>
        We implement a variety of security measures to maintain the safety of your personal information 
        when you enter, submit, or access your personal information.
      </p>
      <h2>Your Rights</h2>
      <p>
        You have the right to request access to the personal information we hold about you. You can also request 
        corrections to that data or its complete deletion from our systems.
      </p>
    </InfoLayout>
  );
};
