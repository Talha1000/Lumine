'use client';

import React from 'react';
import { Navbar } from '../components/navigation/Navbar';
import { HeroSection } from '../components/landing/HeroSection';
import { CapabilitiesGrid } from '../components/landing/CapabilitiesGrid';
import { WorkflowVisualizer } from '../components/landing/WorkflowVisualizer';
import { PricingSection } from '../components/landing/PricingSection';
import { TrustFAQSection } from '../components/landing/TrustFAQSection';
import { Footer } from '../components/landing/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <CapabilitiesGrid />
        <WorkflowVisualizer />
        <PricingSection />
        <TrustFAQSection />
      </main>
      <Footer />
    </div>
  );
}
