"use client";

import React from "react";
import dynamic from "next/dynamic";
import HeroSection from "../home/HeroSection";
import TrustedLogos from "../home/TrustedLogos";

// Skeleton component for below-the-fold loaders
const SectionSkeleton = () => (
  <div className="w-full py-20 bg-gray-50 flex items-center justify-center">
    <div className="w-16 h-16 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin"></div>
  </div>
);

// Dynamic loading of below-the-fold elements
const BentoGrid = dynamic(() => import("../home/BentoGrid"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const PopularPaths = dynamic(() => import("../home/PopularPaths"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const StudentProjects = dynamic(() => import("../home/StudentProjects"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const Testimonials = dynamic(() => import("../home/Testimonials"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const FinalCTA = dynamic(() => import("../home/FinalCTA"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});
const Footer = dynamic(() => import("../home/Footer"), {
  loading: () => <SectionSkeleton />,
  ssr: false,
});

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <HeroSection />
      <TrustedLogos />
      <BentoGrid />
      <PopularPaths />
      <StudentProjects />
      <Testimonials />
      <FinalCTA />
      <Footer />
    </main>
  );
}
