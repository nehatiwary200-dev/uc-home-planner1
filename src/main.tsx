import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

function initIconFontGuard() {
  if (typeof document === 'undefined' || !('fonts' in document)) return;

  const markReadyIfLoaded = (): boolean => {
    try {
      const loaded =
        document.fonts.check('24px "Material Symbols Outlined"') ||
        Array.from(document.fonts).some(
          (face) =>
            face.family.replace(/['"]/g, '') === 'Material Symbols Outlined' &&
            face.status === 'loaded'
        );
      if (loaded) {
        document.documentElement.classList.add('icons-ready');
        return true;
      }
    } catch {
      // Keep raw ligature text hidden if FontFaceSet check fails
    }
    return false;
  };

  document.fonts.ready.then(() => {
    if (markReadyIfLoaded()) return;
    document.fonts
      .load('24px "Material Symbols Outlined"')
      .then(() => {
        markReadyIfLoaded();
      })
      .catch(() => {
        // Font failed to load — leave icons-ready unset so raw words never appear
      });
  });

  document.fonts.addEventListener?.('loadingdone', markReadyIfLoaded);
}

initIconFontGuard();

createRoot(document.getElementById('root')!).render(<App />);
