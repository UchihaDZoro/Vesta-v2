import { MotionConfig, motion, useScroll, useSpring } from "motion/react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Problem from "./components/Problem";
import Build from "./components/Build";
import Cursor from "./components/Cursor";
import SmoothScroll from "./components/SmoothScroll";
import { IntroProvider } from "./components/Intro";
import Product from "./components/Product";
import HowItWorks from "./components/HowItWorks";
import Engineering from "./components/Engineering";
import Progress from "./components/Progress";
import Team from "./components/Team";
import FAQ from "./components/FAQ";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function App() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  return (
    <MotionConfig reducedMotion="user">
      <IntroProvider>
      <SmoothScroll />
      <Cursor />
      <a href="#product" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-ivory">
        Skip to content
      </a>
      <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-gold via-gold-light to-coral" />
      <Navbar />
      <main>
        <Hero />
        <Problem />
        <Build />
        <Product />
        <HowItWorks />
        <Engineering />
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
