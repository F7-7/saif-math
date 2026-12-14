import { MotionConfig } from 'motion/react';
import { Nav, SolveFab } from './components/Nav';
import { Tutor } from './components/Tutor';
import { CramerSection } from './sections/CramerSection';
import { Det2Section } from './sections/Det2Section';
import { Det3Section } from './sections/Det3Section';
import { Practice } from './sections/Practice';
import { SolveCta } from './sections/SolveCta';
import { Footer, Summary } from './sections/Summary';
import { TriangleSection } from './sections/TriangleSection';
import { Welcome } from './sections/Welcome';

export default function App() {
  return (
    // "user": transform/layout animations are dropped for people who ask for reduced motion; opacity stays.
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">
        تخطَّ إلى محتوى الدرس
      </a>
      <Nav />
      <SolveFab />
      <Welcome />
      <main id="main" tabIndex={-1} aria-label="درس المحدِّدات وقاعدة كرامر">
        <Det2Section />
        <Det3Section />
        <TriangleSection />
        <CramerSection />
        <Practice />
        <SolveCta />
        <Summary />
      </main>
      <Footer />
      <Tutor />
    </MotionConfig>
  );
}
