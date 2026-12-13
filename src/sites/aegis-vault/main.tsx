import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/styles.css';
import { AegisVaultApp } from './AegisVaultApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AegisVaultApp />
  </StrictMode>
);
