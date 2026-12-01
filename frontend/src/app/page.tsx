'use client';

import React from 'react';
import { Navbar } from '../components/navigation/Navbar';
import { HeroSection } from '../components/landing/HeroSection';
import { SpatialConvergenceSection } from '../components/landing/SpatialConvergenceSection';
import { DeliverablesShowcase } from '../components/landing/DeliverablesShowcase';
import { ApplicationsTemplatesSection } from '../components/landing/ApplicationsTemplatesSection';
import { PricingSection } from '../components/landing/PricingSection';
import { TrustFAQSection } from '../components/landing/TrustFAQSection';
import { Footer } from '../components/landing/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-canvas-light dark:bg-canvas-dark text-ink-primary dark:text-ink-dark flex flex-col font-sans transition-colors">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <SpatialConvergenceSection />
        <DeliverablesShowcase />
        <ApplicationsTemplatesSection />
        <PricingSection />
        <TrustFAQSection />
      </main>
      <Footer />
    </div>
  );
}
