"use client";

import { PageTitle, Panel } from "@/components/admin/Panel";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { useAdminI18n } from "@/hooks/useAdminI18n";
import { loadSearches, loadStoreClicks } from "@/services/admin/track";

export default function TrackPage() {
  const { t, num, ago } = useAdminI18n();
  const { data, loading } = useAsync(async () => {
    const [searches, stores] = await Promise.all([loadSearches(), loadStoreClicks()]);
    return { searches, stores };
  }, []);

  const stores = () => {
    const groups = new Map<string, { hits: number; visitors: Set<string>; last: string }>();
    for (const click of data?.stores ?? []) {
      const id = click.path.replace(/^\/seller\//, "").replace(/\/$/, "");
      const group = groups.get(id) ?? { hits: 0, visitors: new Set<string>(), last: click.at };
      group.hits += 1;
      group.visitors.add(click.visitor);
      if (click.at > group.last) group.last = click.at;
      groups.set(id, group);
    }
    return [...groups.entries()].sort((a, b) => b[1].hits - a[1].hits);
  };

  if (loading || !data) return <ListSkeleton />;

  return (
    <>
      <PageTitle title={t.admin.track.title} subtitle={t.admin.track.subtitle} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title={t.admin.track.searches}>
          <p className="border-b border-line-soft px-5 py-3 text-xs text-dim">{t.admin.track.searchesHint}</p>
          {data.searches.length ? (
            <ul className="max-h-[32rem] divide-y divide-line-soft overflow-y-auto text-sm">
              {data.searches.map((hit, i) => (
                <li key={`${hit.at}-${i}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-2.5">
                  <span className="min-w-0 font-semibold break-all">{hit.query}</span>
                  <span className="shrink-0 text-xs text-faint">
                    {hit.visitor.slice(0, 8)} · {ago(hit.at)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-4 text-sm text-dim">{t.admin.track.empty}</p>
          )}
        </Panel>
        <Panel title={t.admin.track.stores}>
          <p className="border-b border-line-soft px-5 py-3 text-xs text-dim">{t.admin.track.storesHint}</p>
          {stores().length ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line-soft text-left text-xs text-dim">
                  <th className="px-5 py-2 font-semibold">{t.admin.track.store}</th>
                  <th className="w-20 px-3 py-2 text-right font-semibold">{t.admin.track.clicks}</th>
                  <th className="w-24 px-3 py-2 text-right font-semibold">{t.admin.track.visitors}</th>
                  <th className="w-32 px-5 py-2 text-right font-semibold">{t.admin.track.last}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {stores().map(([id, group]) => (
                  <tr key={id}>
                    <td className="px-5 py-2.5">
                      <a href={`/seller/${id}/`} target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-brand">
                        {id}
                      </a>
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold">{num(group.hits.toLocaleString("en-IN"))}</td>
                    <td className="px-3 py-2.5 text-right text-dim">{num(group.visitors.size.toLocaleString("en-IN"))}</td>
                    <td className="px-5 py-2.5 text-right text-xs text-faint">{ago(group.last)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="px-5 py-4 text-sm text-dim">{t.admin.track.empty}</p>
          )}
        </Panel>
      </div>
    </>
  );
}
