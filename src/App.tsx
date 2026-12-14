import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useState } from 'react';
import { Nav } from './components/Nav';
import { Tutor } from './components/Tutor';
import { CramerSection } from './sections/CramerSection';
import { Det2Section } from './sections/Det2Section';
import { Det3Section } from './sections/Det3Section';
import { Lab } from './sections/Lab';
import { Practice } from './sections/Practice';
import { Footer, Summary } from './sections/Summary';
import { TriangleSection } from './sections/TriangleSection';
import { Welcome } from './sections/Welcome';

/** A shared link to a section (#cramer) goes straight to it; every other visit opens on the welcome screen. */
const deepLinked = () => typeof window !== 'undefined' && window.location.hash.length > 1;

export default function App() {
  const [started, setStarted] = useState(deepLinked);

  const start = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setStarted(true);
    // Move keyboard and screen-reader focus to the first lesson heading.
    requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }));
  };

  return (
    // "user": transform/layout animations are dropped for people who ask for reduced motion; opacity stays.
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{!started && <Welcome key="welcome" onStart={start} />}</AnimatePresence>

      {started && (
        <>
          <a className="skip-link" href="#main">
            تخطَّ إلى محتوى الدرس
          </a>
          <Nav />
        </>
      )}
      <motion.div
        inert={!started}
        initial={false}
        animate={started ? { opacity: 1, transform: 'translateY(0px)' } : { opacity: 0, transform: 'translateY(12px)' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: started ? 0.15 : 0 }}
      >
        <main id="main" tabIndex={-1} aria-label="درس المحدِّدات وقاعدة كرامر">
          <Det2Section />
          <Det3Section />
          <TriangleSection />
          <CramerSection />
          <Practice />
          <Lab />
          <Summary />
        </main>
        <Footer />
      </motion.div>
      {started && <Tutor />}
    </MotionConfig>
  );
}
