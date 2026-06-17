"use client";

import HeroSection from "@/home/HeroSection";
import TrustedLogos from "@/home/TrustedLogos";
import BentoGrid from "@/home/BentoGrid";
import PopularPaths from "@/home/PopularPaths";
import StudentProjects from "@/home/StudentProjects";
import Testimonials from "@/home/Testimonials";
import TrustedStats from "@/home/TrustedStats";
import FinalCTA from "@/home/FinalCTA";
import Footer from "@/home/Footer";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#F2F2F2]">
      <HeroSection />
      <TrustedLogos />
      <BentoGrid />
      <PopularPaths />
      <StudentProjects />
      <Testimonials />
      <TrustedStats />
      <FinalCTA />
      <Footer />
    </main>
  );
}
