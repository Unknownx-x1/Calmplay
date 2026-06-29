import { Navbar } from "@/components/Navbar";
import { BackgroundEffects } from "@/components/BackgroundEffects";
import { HeroSection } from "@/components/HeroSection";
import { InteractiveDemo } from "@/components/InteractiveDemo";
import { WhyItWorks } from "@/components/WhyItWorks";
import { HowItWorks } from "@/components/HowItWorks";
import { ScienceSection } from "@/components/ScienceSection";
import { GardenCinematic } from "@/components/GardenCinematic";
import { Footer } from "@/components/Footer";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background font-sans relative text-foreground">
      {/* Background Canvas Particles and Ambient Gradients */}
      <BackgroundEffects />
      
      {/* Immersive Landing Page Content */}
      <div className="relative z-10 w-full">
        <Navbar />
        <HeroSection />
        <InteractiveDemo />
        <WhyItWorks />
        <HowItWorks />
        <ScienceSection />
        <GardenCinematic />
        <Footer />
      </div>
    </main>
  );
}
