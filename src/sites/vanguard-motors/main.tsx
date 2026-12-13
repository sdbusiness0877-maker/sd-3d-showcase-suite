import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/styles.css';
import { VanguardMotorsApp } from './VanguardMotorsApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <VanguardMotorsApp />
  </StrictMode>
);
