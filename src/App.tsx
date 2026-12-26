import { MotionConfig } from "motion/react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Problem from "./components/Problem";
import Product from "./components/Product";
import HowItWorks from "./components/HowItWorks";
import Inside from "./components/Inside";
import Intelligence from "./components/Intelligence";
import Progress from "./components/Progress";
import Team from "./components/Team";
import FAQ from "./components/FAQ";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import { IntroProvider } from "./components/Intro";
import SmoothScroll from "./components/SmoothScroll";
import FloatingCta from "./components/FloatingCta";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <IntroProvider>
        <a href="#product" className="btn btn-primary button-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">
          Skip to content
        </a>
        <SmoothScroll />
        <Navbar />
        <FloatingCta />
        <main>
          <Hero />
          <Problem />
          <Intelligence />
          <Product />
          <HowItWorks />
          <Inside />
          <Progress />
          <Team />
          <FAQ />
          <Contact />
        </main>
        <Footer />
      </IntroProvider>
    </MotionConfig>
  );
}
