import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ClassProvider } from './context/ClassContext.tsx';
import { GamificationProvider } from './context/GamificationContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary fallbackTitle="Application Failed to Load">
      <ThemeProvider>
        <ClassProvider>
          <GamificationProvider>
            <App />
          </GamificationProvider>
        </ClassProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>,
);



