"use client";

import { PageTitle, Panel } from "@/components/admin/Panel";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { useAdminI18n } from "@/hooks/useAdminI18n";
import { listAllSellers } from "@/services/admin/sellers";
import { loadSearches, loadStoreClicks } from "@/services/admin/track";

export default function TrackPage() {
  const { t, num, ago } = useAdminI18n();
  const { data, loading } = useAsync(async () => {
    const [searches, stores, sellers] = await Promise.all([loadSearches(), loadStoreClicks(), listAllSellers()]);
    return { searches, stores, sellers };
  }, []);
  const sellers = new Map((data?.sellers ?? []).map((seller) => [seller.id, seller] as const));

  const searches = () => {
    const groups = new Map<string, { query: string; count: number; last: string }>();
    for (const hit of data?.searches ?? []) {
      const key = hit.query.trim().toLowerCase();
      const group = groups.get(key) ?? { query: hit.query, count: 0, last: hit.at };
      group.count += 1;
      if (hit.at > group.last) group.last = hit.at;
      groups.set(key, group);
    }
    return [...groups.entries()].sort((a, b) => b[1].last.localeCompare(a[1].last));
  };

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
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel title={t.admin.track.searches}>
          <p className="border-b border-line-soft px-5 py-3 text-xs text-dim">{t.admin.track.searchesHint}</p>
          {searches().length ? (
            <ul className="max-h-[32rem] divide-y divide-line-soft overflow-y-auto text-sm">
              {searches().map(([key, group]) => (
                <li key={key} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-2.5">
                  <span className="min-w-0 font-semibold break-all">{group.query}</span>
                  <span className="flex shrink-0 items-center gap-3 text-xs text-faint">
                    {group.count > 1 && <span className="font-bold text-brand-text">×{group.count}</span>}
                    {ago(group.last)}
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
            <div className="max-h-[32rem] overflow-y-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="sticky top-0 border-b border-line-soft bg-surface text-left text-xs text-dim">
                    <th className="px-5 py-2 font-semibold">{t.admin.track.store}</th>
                    <th className="w-20 px-3 py-2 text-right font-semibold">{t.admin.track.clicks}</th>
                    <th className="w-24 px-3 py-2 text-right font-semibold">{t.admin.track.visitors}</th>
                    <th className="w-32 px-5 py-2 text-right font-semibold">{t.admin.track.last}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {stores().map(([id, group]) => {
                    const seller = sellers.get(id);
                    return (
                      <tr key={id}>
                        <td className="px-5 py-2.5">
                          <a href={`/seller/${id}/`} target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-brand-text">
                            {seller?.name ?? id}
                          </a>
                          {seller?.area && <p className="text-xs text-faint">{seller.area}</p>}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold">{num(group.hits.toLocaleString("en-IN"))}</td>
                        <td className="px-3 py-2.5 text-right text-dim">{num(group.visitors.size.toLocaleString("en-IN"))}</td>
                        <td className="px-5 py-2.5 text-right text-xs text-faint">{ago(group.last)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-5 py-4 text-sm text-dim">{t.admin.track.empty}</p>
          )}
        </Panel>
      </div>
    </>
  );
}
