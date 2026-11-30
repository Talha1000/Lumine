'use client';

import React from 'react';
import { Navbar } from '../components/navigation/Navbar';
import { HeroSection } from '../components/landing/HeroSection';
import { ProblemSolutionSection } from '../components/landing/ProblemSolutionSection';
import { DeliverablesShowcase } from '../components/landing/DeliverablesShowcase';
import { IndustryIntelligenceSection } from '../components/landing/IndustryIntelligenceSection';
import { TemplateDiscoverySection } from '../components/landing/TemplateDiscoverySection';
import { PricingSection } from '../components/landing/PricingSection';
import { TrustFAQSection } from '../components/landing/TrustFAQSection';
import { Footer } from '../components/landing/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-canvas-warm dark:bg-canvas-dark text-ink-primary dark:text-ink-dark flex flex-col font-sans transition-colors selection:bg-brand-clay/15 selection:text-brand-clay">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <ProblemSolutionSection />
        <DeliverablesShowcase />
        <IndustryIntelligenceSection />
        <TemplateDiscoverySection />
        <PricingSection />
        <TrustFAQSection />
      </main>
      <Footer />
    </div>
  );
}
