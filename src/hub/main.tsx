import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../shared/styles.css';
import { ShowcaseHubApp } from './ShowcaseHubApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ShowcaseHubApp />
  </StrictMode>
);
