import { MotionConfig } from "motion/react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Problem from "./components/Problem";
import Build from "./components/Build";
import Product from "./components/Product";
import HowItWorks from "./components/HowItWorks";
import Engineering from "./components/Engineering";
import Tagline from "./components/Tagline";
import Progress from "./components/Progress";
import Team from "./components/Team";
import FAQ from "./components/FAQ";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import { IntroProvider } from "./components/Intro";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <IntroProvider>
        <a href="#product" className="btn btn-primary button-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">
          Skip to content
        </a>
        <Navbar />
        <main>
          <Hero />
          <Problem />
          <Build />
          <Product />
          <HowItWorks />
          <Engineering />
          <Tagline />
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
