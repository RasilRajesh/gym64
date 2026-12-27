import Preloader from "@/components/ui/Preloader";
import Nav from "@/components/ui/Nav";
import Cursor from "@/components/ui/Cursor";
import SmoothScroll from "@/components/ui/SmoothScroll";
import StageLoader from "@/components/three/StageLoader";
import Hero from "@/components/scenes/Hero";
import Mindset from "@/components/scenes/Mindset";
import Programs from "@/components/scenes/Programs";
import Experience from "@/components/scenes/Experience";
import Why from "@/components/scenes/Why";
import Community from "@/components/scenes/Community";
import Cta from "@/components/scenes/Cta";
import Contact from "@/components/scenes/Contact";

export default function Page() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Preloader />
      <SmoothScroll />
      <Nav />
      <main id="main">
        <Hero />
        <Mindset />
        <Programs />
        <Experience />
        <Why />
        <Community />
        <Cta />
      </main>
      <Contact />
      <StageLoader />
      <div className="grain" aria-hidden="true" />
      <Cursor />
    </>
  );
}
