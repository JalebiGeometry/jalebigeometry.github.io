import { Suspense } from 'react';
import { useParams } from 'react-router';
import { experiences } from '../experiences';
import { usePageTitle } from '../lib/usePageTitle';
import { catalog, itemPage, type CatalogItem } from '../site';
import { NotFound } from './NotFound';

export function Experience() {
  const { slug } = useParams();
  const item = catalog.find((entry) => entry.slug === slug);
  return item ? <Stage key={item.slug} item={item} /> : <NotFound />;
}

function Stage({ item }: { item: CatalogItem }) {
  usePageTitle(itemPage(item).title);
  const { View } = experiences[item.slug];
  return (
    <Suspense fallback={<div className="stage-loading" role="status" aria-label="Loading" />}>
      <View />
    </Suspense>
  );
}
