import { Suspense } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { ExperienceShell } from '../components/ExperienceShell';
import { experiences } from '../experiences';
import { t } from '../i18n';
import { usePageTitle } from '../lib/usePageTitle';
import { catalog, itemPage, viewIn, type CatalogItem } from '../site';
import { NotFound } from './NotFound';

export function Experience() {
  const { slug } = useParams();
  const item = catalog.find((entry) => entry.slug === slug);
  return item ? <Item key={item.slug} item={item} /> : <NotFound />;
}

function Item({ item }: { item: CatalogItem }) {
  usePageTitle(itemPage(item).title(t));
  const [params] = useSearchParams();
  const view = viewIn(params);
  const { Content } = experiences[item.slug];
  return (
    <ExperienceShell item={item} view={view}>
      <Suspense fallback={<div className="stage-loading" role="status" />}>
        <Content view={view} />
      </Suspense>
    </ExperienceShell>
  );
}
