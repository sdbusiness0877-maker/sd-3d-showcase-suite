import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/styles.css';
import { KinetixFootwearApp } from './KinetixFootwearApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <KinetixFootwearApp />
  </StrictMode>
);
