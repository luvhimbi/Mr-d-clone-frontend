import React from 'react';
import { InfoLayout } from '../../layouts/InfoLayout';

export const CookiePage: React.FC = () => {
  return (
    <InfoLayout title="Cookie Policy" lastUpdated="April 13, 2026">
      <p>
        This Cookie Policy explains what cookies are and how we use them. You should read this policy so you can 
        understand what type of cookies we use, or the information we collect using cookies and how that information is used.
      </p>
      <h2>What Are Cookies?</h2>
      <p>
        Cookies are small text files that are stored on your computer or mobile device when you visit a website. 
        They allow our platform to remember your actions and preferences (such as login details and location) over a period of time.
      </p>
      <h2>How We Use Cookies</h2>
      <p>
        We use cookies for a variety of reasons detailed below:
      </p>
      <ul>
        <li><strong>Essential Cookies:</strong> Required to provide you with features or services you have requested, like logging into secure areas.</li>
        <li><strong>Performance Cookies:</strong> Allow us to recognize and count the number of visitors and to see how visitors move around our website.</li>
        <li><strong>Functionality Cookies:</strong> Used to recognize you when you return to our website to personalize content.</li>
      </ul>
      <h2>Disabling Cookies</h2>
      <p>
        You can prevent the setting of cookies by adjusting the settings on your browser. Be aware that disabling cookies 
        will affect the functionality of this and many other websites that you visit. Therefore, it is recommended that you do not disable cookies.
      </p>
    </InfoLayout>
  );
};
