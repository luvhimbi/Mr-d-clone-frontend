import React from 'react';
import { InfoLayout } from '../../layouts/InfoLayout';

export const AboutPage: React.FC = () => {
  return (
    <InfoLayout title="About Us">
      <p>
        Welcome to Mr D Clone. We believe that everyone deserves to have their favorite meals 
        delivered to their doorstep quickly, reliably, and with a smile.
      </p>
      <h2>Our Mission</h2>
      <p>
        Our mission is to seamlessly connect hungry customers with the best local restaurants and reliable drivers. 
        We are building a robust ecosystem where local businesses can thrive, independent drivers can earn on their own terms, 
        and communities can enjoy the best food their city has to offer.
      </p>
      <h2>Who We Are</h2>
      <p>
        Founded with a simple goal in mind, our team consists of passionate engineers, designers, and food enthusiasts. 
        We are constantly working strictly to provide a premier, friction-free delivery platform.
      </p>
    </InfoLayout>
  );
};
