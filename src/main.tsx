import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { Layout } from './components/Layout';
import { language, loadStrings } from './i18n';
import { baseOf, languages } from './i18n/languages';
import { keepForOffline } from './lib/keepForOffline';
import { getSettings, getTheme } from './lib/settings';
import { Catalog } from './pages/Catalog';
import { Experience } from './pages/Experience';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { Problem } from './pages/Problem';
import './styles/fonts.css';
import './styles/global.css';

async function start() {
  const root = document.documentElement;
  root.lang = language.code;
  root.dataset.theme = getTheme();
  await loadStrings();

  const router = createBrowserRouter([
    {
      element: <Layout />,
      errorElement: <Problem />,
      children: [
        { path: '/', element: <Home /> },
        { path: '/catalog', element: <Catalog /> },
        { path: '/catalog/:slug', element: <Experience />, errorElement: <Problem /> },
        { path: '*', element: <NotFound /> },
      ],
    },
  ], { basename: baseOf(language) || '/' });

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
  keepForOffline();
}

// Someone who picked a language gets it on addresses that don't name one.
const picked = languages.find(({ code }) => code === getSettings().language);
if (picked && baseOf(picked) && !baseOf(language)) {
  location.replace(baseOf(picked) + location.pathname + location.search + location.hash);
} else {
  start();
}
