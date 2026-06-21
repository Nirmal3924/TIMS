"use client";

import React from "react";
import HeroSection from "../home/HeroSection";
import TrustedLogos from "../home/TrustedLogos";
import TrustedStats from "../home/TrustedStats";
import BentoGrid from "../home/BentoGrid";
import PopularPaths from "../home/PopularPaths";
import StudentProjects from "../home/StudentProjects";
import Testimonials from "../home/Testimonials";
import FinalCTA from "../home/FinalCTA";
import Footer from "../home/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <HeroSection />
      <TrustedLogos />
      {/* <TrustedStats /> */}
      <BentoGrid />
      <PopularPaths />
      <StudentProjects />
      <Testimonials />
      <FinalCTA />
      <Footer />
    </main>
  );
}
