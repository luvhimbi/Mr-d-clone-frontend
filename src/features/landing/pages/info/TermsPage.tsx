import React from 'react';
import { InfoLayout } from '../../layouts/InfoLayout';

export const TermsPage: React.FC = () => {
  return (
    <InfoLayout title="Terms of Service" lastUpdated="April 13, 2026">
      <p>
        These Terms of Service outline the rules and regulations for the use of the Mr D Clone website and application.
      </p>
      <h2>1. Acceptance of Terms</h2>
      <p>
        By accessing this platform, we assume you accept these terms and conditions. Do not continue to use 
        the app if you do not agree to take all of the terms and conditions stated on this page.
      </p>
      <h2>2. License</h2>
      <p>
        Unless otherwise stated, Mr D Clone and/or its licensors own the intellectual property rights for all material 
        on the platform. All intellectual property rights are reserved. You may access this from the app for your own 
        personal use subjected to restrictions set in these terms and conditions.
      </p>
      <h2>3. User Responsibilities</h2>
      <ul>
        <li>You must be at least 18 years of age to use this website.</li>
        <li>You must provide accurate information when registering an account.</li>
        <li>You are responsible for maintaining the confidentiality of your account password.</li>
      </ul>
      <h2>4. Modifications</h2>
      <p>
        We reserve the right to revise these Terms at any time. By using this platform, you are expected to review 
        these Terms on a regular basis.
      </p>
    </InfoLayout>
  );
};
