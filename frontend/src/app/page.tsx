'use client';

import React from 'react';
import { Navbar } from '../components/navigation/Navbar';
import { HeroSection } from '../components/landing/HeroSection';
import { FragmentationSection } from '../components/landing/FragmentationSection';
import { UnifiedWorkspaceSection } from '../components/landing/UnifiedWorkspaceSection';
import { IntelligenceFlowSection } from '../components/landing/IntelligenceFlowSection';
import { DeliverablesShowcase } from '../components/landing/DeliverablesShowcase';
import { IndustryIntelligenceSection } from '../components/landing/IndustryIntelligenceSection';
import { TemplateDiscoverySection } from '../components/landing/TemplateDiscoverySection';
import { WorkflowSequenceSection } from '../components/landing/WorkflowSequenceSection';
import { PricingSection } from '../components/landing/PricingSection';
import { TrustFAQSection } from '../components/landing/TrustFAQSection';
import { Footer } from '../components/landing/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-canvas-light dark:bg-canvas-dark text-ink-primary dark:text-ink-dark flex flex-col font-sans transition-colors">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <FragmentationSection />
        <UnifiedWorkspaceSection />
        <IntelligenceFlowSection />
        <DeliverablesShowcase />
        <IndustryIntelligenceSection />
        <WorkflowSequenceSection />
        <TemplateDiscoverySection />
        <PricingSection />
        <TrustFAQSection />
      </main>
      <Footer />
    </div>
  );
}
