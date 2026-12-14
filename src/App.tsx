import { MotionConfig } from 'motion/react';
import { Nav } from './components/Nav';
import { Tutor } from './components/Tutor';
import { CramerSection } from './sections/CramerSection';
import { Det2Section } from './sections/Det2Section';
import { Det3Section } from './sections/Det3Section';
import { Hero } from './sections/Hero';
import { Intro } from './sections/Intro';
import { Lab } from './sections/Lab';
import { Practice } from './sections/Practice';
import { Footer, Summary } from './sections/Summary';
import { TriangleSection } from './sections/TriangleSection';

export default function App() {
  return (
    // "user": transform/layout animations are dropped for people who ask for reduced motion; opacity stays.
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">
        تخطَّ إلى محتوى الدرس
      </a>
      <Nav />
      <Hero />
      <main id="main" tabIndex={-1}>
        <Intro />
        <Det2Section />
        <Det3Section />
        <TriangleSection />
        <CramerSection />
        <Practice />
        <Lab />
        <Summary />
      </main>
      <Footer />
      <Tutor />
    </MotionConfig>
  );
}
