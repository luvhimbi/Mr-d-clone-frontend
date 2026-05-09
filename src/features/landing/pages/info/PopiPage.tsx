import React from 'react';
import { InfoLayout } from '../../layouts/InfoLayout';

export const PopiPage: React.FC = () => {
  return (
    <InfoLayout title="POPI Act Compliance" lastUpdated="April 13, 2026">
      <p>
        Mr D Clone is fully committed to complying with the Protection of Personal Information Act (POPIA). 
        This document outlines our commitment to protecting your personal information.
      </p>
      <h2>1. Purpose of Information Collection</h2>
      <p>
        We collect and process your personal information mainly to provide you with access to our services, 
        to help us improve our offerings to you, and for administrative purposes. We only process information that is 
        adequate, relevant, and not excessive for this purpose.
      </p>
      <h2>2. Data Subject Rights</h2>
      <p>
        As a data subject, you have the right to:
      </p>
      <ul>
        <li>Request access to your personal information.</li>
        <li>Request the correction, destruction, or deletion of your personal information.</li>
        <li>Object to the processing of your personal information on reasonable grounds.</li>
        <li>Submit a complaint to the Information Regulator.</li>
      </ul>
      <h2>3. Security Safeguards</h2>
      <p>
        We are legally obliged to provide adequate protection for the personal information we hold 
        and to stop unauthorized access and use of personal information. We continually review our security controls 
        to ensure your personal information remains secure.
      </p>
    </InfoLayout>
  );
};
