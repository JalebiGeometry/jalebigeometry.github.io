import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { Layout } from './components/Layout';
import { language, loadStrings } from './i18n';
import { baseOf, languages, splitPath } from './i18n/languages';
import { keepForOffline } from './lib/keepForOffline';
import { getSettings, getTheme } from './lib/settings';
import { About } from './pages/About';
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

  // The router remembers how far a page was scrolled by its key, and gives every first page the
  // same one. With a key of its own, an address with a # opens there and not where an earlier
  // visit in this tab was.
  if (!history.state?.key) history.replaceState({ ...history.state, key: crypto.randomUUID() }, '');

  const router = createBrowserRouter([
    {
      element: <Layout />,
      errorElement: <Problem />,
      children: [
        { path: '/', element: <Home /> },
        { path: '/about', element: <About /> },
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

// The language that an address asks for counts first: ?lang=hi, and then /hi/. Someone
// who picked a language gets it on addresses that don't name one.
const find = (wanted: string | null) => languages.find(({ code }) => code === wanted);
const asked = find(new URLSearchParams(location.search).get('lang')) ?? (baseOf(language) ? language : find(getSettings().language));
if (asked && asked !== language) {
  location.replace(baseOf(asked) + splitPath(location.pathname).path + location.search + location.hash);
} else {
  start();
}
