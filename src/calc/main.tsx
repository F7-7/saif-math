import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import 'katex/dist/katex.min.css';
import '../styles/global.css';
import { QuickCalc } from './QuickCalc';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QuickCalc />
  </StrictMode>,
);
