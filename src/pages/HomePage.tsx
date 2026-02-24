import React from 'react';
import HeroSection from '../components/HeroSection';
import HowItWorks from '../components/HowItWorks';
import FeaturesGrid from '../components/FeaturesGrid';
import AIFeatures from '../components/AIFeatures';
import WhyMarketChain from '../components/WhyMarketChain';
import GamificationSystem from '../components/GamificationSystem';
import TestimonialsSection from '../components/TestimonialsSection';

const HomePage = () => {
  return (
    <div>
      <HeroSection />
      <HowItWorks />
      <FeaturesGrid />
      <AIFeatures />
      <WhyMarketChain />
      <GamificationSystem />
      <TestimonialsSection />
    </div>
  );
};

export default HomePage;