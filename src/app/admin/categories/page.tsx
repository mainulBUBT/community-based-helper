"use client";

import { useState, type FormEvent } from "react";
import { Field, Select } from "@/components/admin/Field";
import { IconPicker } from "@/components/admin/IconPicker";
import { LangTabs } from "@/components/admin/LangTabs";
import { PageTitle, Panel, primaryButton, secondaryButton } from "@/components/admin/Panel";
import { FilterSelect, ListFooter, SearchBox, StatusFilter } from "@/components/admin/ListSearch";
import { Toggle } from "@/components/admin/Toggle";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { useAdminAction } from "@/hooks/useAdminAction";
import { useAdminI18n } from "@/hooks/useAdminI18n";
import { useListSearch } from "@/hooks/useListSearch";
import { showToast } from "@/lib/toast";
import { countChildren, countProducts, deleteCategory, listAllCategories, saveCategory } from "@/services/admin/categories";
import { AXES, CONDITIONS, type Axis, type CategoryInfo, type Condition } from "@/types/catalog";
import { categoryConditions, conditionLabel } from "@/utils/categories";

async function loadData() {
  const categories = await listAllCategories();
  const products = await Promise.all(categories.map((c) => countProducts(c.slug)));
  const children = await Promise.all(categories.map((c) => countChildren(c.slug)));
  return categories.map((category, i) => ({ category, products: products[i], children: children[i] }));
}

function CategoryForm({
  category,
  isNew,
  topLevel,
  onClose,
}: {
  category: CategoryInfo;
  isNew: boolean;
  topLevel: CategoryInfo[];
  onClose: (saved: boolean) => void;
}) {
  const { t } = useAdminI18n();
  const { busy, run } = useAdminAction();
  const [axes, setAxes] = useState<Axis[]>(category.axes);
  const [conditions, setConditions] = useState<Condition[]>(categoryConditions(category));
  const [parent, setParent] = useState<string>(category.parent ?? "");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const slug = isNew ? String(form.get("slug")).trim().toLowerCase() : category.slug;
    if (!/^[a-z0-9-]+$/.test(slug)) {
      showToast(t.admin.categories.slugInvalid);
      return;
    }
    const next: CategoryInfo = {
      slug,
      name: String(form.get("name")).trim(),
      nameEn: String(form.get("nameEn")).trim(),
      icon: String(form.get("icon")),
      axes: AXES.filter((axis) => axes.includes(axis)),
      parent: parent || null,
      position: Number(form.get("position")) || 0,
      active: category.active,
      warranty: category.warranty,
      verifyNote: category.verifyNote,
      qualityNote: category.qualityNote,
      conditions: CONDITIONS.filter((c) => conditions.includes(c)),
    };
    if (await run(() => saveCategory(next, isNew), t.admin.common.saved)) onClose(true);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 p-5 md:grid-cols-3">
      <Field label={t.admin.categories.slug} name="slug" defaultValue={category.slug} required disabled={!isNew} hint={t.admin.categories.slugHint} placeholder="headphones" />
      <Select label={t.admin.categories.parent} value={parent} onChange={(e) => setParent(e.target.value)}>
        <option value="">{t.admin.categories.parentNone}</option>
        {topLevel
          .filter((c) => c.slug !== category.slug)
          .map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.nameEn}
            </option>
          ))}
      </Select>
      <Field label={t.admin.categories.position} name="position" type="number" defaultValue={category.position} />
      <div className="md:col-span-3">
        <LangTabs
          className="flex flex-col gap-4"
          en={
            <Field label={t.admin.categories.nameEn} name="nameEn" defaultValue={category.nameEn} required />
          }
          bn={
            <Field label={t.admin.categories.name} name="name" defaultValue={category.name} required />
          }
        />
      </div>
      <div className="md:col-span-3">
        <IconPicker name="icon" defaultValue={category.icon} />
      </div>
      <fieldset className="flex flex-col gap-2 md:col-span-3">
        <legend className="mb-1.5 text-sm font-semibold">{t.admin.categories.axes}</legend>
        <div className="flex flex-wrap gap-2">
          {AXES.map((axis) => {
            const on = axes.includes(axis);
            return (
              <label key={axis} className={`flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm ${on ? "border-brand bg-brand-soft font-semibold" : "border-line"}`}>
                <input type="checkbox" checked={on} onChange={() => setAxes(on ? axes.filter((a) => a !== axis) : [...axes, axis])} className="size-4 accent-[var(--color-brand)]" />
                {t.axis[axis]}
              </label>
            );
          })}
        </div>
        <span className="text-xs text-dim">{t.admin.categories.axesHint}</span>
      </fieldset>
      <fieldset className="flex flex-col gap-2 md:col-span-3">
        <legend className="mb-1.5 text-sm font-semibold">{t.admin.categories.conditions}</legend>
        <div className="flex flex-wrap gap-2">
          {CONDITIONS.map((condition) => {
            const on = conditions.includes(condition);
            return (
              <label key={condition} className={`flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm ${on ? "border-brand bg-brand-soft font-semibold" : "border-line"}`}>
                <input
                  type="checkbox"
                  checked={on}
                  disabled={on && conditions.length === 1}
                  onChange={() => setConditions(on ? conditions.filter((c) => c !== condition) : [...conditions, condition])}
                  className="size-4 accent-[var(--color-brand)]"
                />
                {conditionLabel(t, condition, category.warranty !== false)}
              </label>
            );
          })}
        </div>
        <span className="text-xs text-dim">{t.admin.categories.conditionsHint}</span>
      </fieldset>
      <div className="flex gap-2 md:col-span-3">
        <button type="submit" disabled={busy} className={primaryButton}>
          {t.admin.common.save}
        </button>
        <button type="button" onClick={() => onClose(false)} className={secondaryButton}>
          {t.admin.common.cancel}
        </button>
      </div>
    </form>
  );
}

const TOP_LEVEL = "__top";

export default function CategoriesPage() {
  const { t, lang, num } = useAdminI18n();
  const { busy, run } = useAdminAction();
  const { data, error, loading, reload } = useAsync(loadData, []);
  const [editing, setEditing] = useState<{ category: CategoryInfo; isNew: boolean } | null>(null);
  const [levelFilter, setLevelFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const list = useListSearch(
    data ?? [],
    ({ category }) => [category.name, category.nameEn, category.slug, category.parent],
    ({ category }) =>
      (!levelFilter || (levelFilter === TOP_LEVEL ? !category.parent : category.parent === levelFilter || category.slug === levelFilter)) &&
      (!activeFilter || String(category.active) === activeFilter),
  );

  if (loading) return <ListSkeleton />;
  if (error || !data) return <ErrorNotice onRetry={reload} />;

  const close = (saved: boolean) => {
    setEditing(null);
    if (saved) reload();
  };
  const topLevel = data.filter(({ category }) => !category.parent).map(({ category }) => category);
  const parentOf = (slug: string | null | undefined) => (slug ? (data.find(({ category }) => category.slug === slug)?.category.nameEn ?? slug) : "");
  const blank: CategoryInfo = { slug: "", name: "", nameEn: "", icon: "package", axes: [], parent: null, position: data.length + 1, active: true };

  return (
    <>
      <PageTitle
        title={t.admin.categories.title}
        subtitle={t.admin.categories.subtitle}
        action={
          <button type="button" onClick={() => setEditing({ category: blank, isNew: true })} className={primaryButton}>
            {t.admin.categories.new}
          </button>
        }
      />
      <div className="flex flex-col gap-6">
        {editing && (
          <Panel title={editing.isNew ? t.admin.categories.new : t.admin.categories.editTitle(editing.category.nameEn)}>
            <CategoryForm key={editing.category.slug || "new"} category={editing.category} isNew={editing.isNew} topLevel={topLevel} onClose={close} />
          </Panel>
        )}
        <Panel title={t.admin.categories.all(num(data.length))}>
          <div className="flex flex-wrap gap-3 border-b border-line-soft p-4">
            <SearchBox value={list.query} onChange={list.search} placeholder={t.admin.categories.search} />
            <FilterSelect
              label={t.admin.categories.parent}
              value={levelFilter}
              onChange={list.filterBy(setLevelFilter)}
              options={[
                { value: "", label: t.admin.categories.anyLevel },
                { value: TOP_LEVEL, label: t.admin.categories.topLevelOnly },
                ...topLevel.filter((c) => data.some(({ category }) => category.parent === c.slug)).map((c) => ({ value: c.slug, label: t.admin.categories.within(lang === "en" ? c.nameEn : c.name) })),
              ]}
            />
            <StatusFilter label={t.admin.categories.active} value={activeFilter} onChange={list.filterBy(setActiveFilter)} />
          </div>
          <div className="overflow-x-auto">
            <table className="card-table w-full text-left text-[15px] xl:min-w-[640px]">
              <thead className="text-[13px] text-dim">
                <tr>
                  <th className="px-5 py-3 font-semibold">{t.admin.products.colCategory}</th>
                  <th className="px-3 py-3 font-semibold">{t.admin.categories.parent}</th>
                  <th className="px-3 py-3 font-semibold">{t.admin.categories.axes}</th>
                  <th className="px-3 py-3 font-semibold">{t.admin.categories.conditions}</th>
                  <th className="px-3 py-3 font-semibold">{t.admin.categories.products}</th>
                  <th className="px-3 py-3 font-semibold">{t.admin.categories.active}</th>
                  <th className="px-3 py-3 font-semibold">{t.admin.categories.warranty}</th>
                  <th className="px-3 py-3 font-semibold">{t.admin.categories.verifyNote}</th>
                  <th className="px-3 py-3 font-semibold">{t.admin.categories.qualityNote}</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-line-soft xl:divide-y">
                {list.items.map(({ category, products, children }) => (
                  <tr key={category.slug}>
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand-text">
                          <CategoryIcon name={category.icon} size={18} />
                        </span>
                        <span className="flex flex-col">
                          <span className="font-semibold">{lang === "en" ? category.nameEn : category.name}</span>
                          <span className="text-xs text-dim">{category.slug}</span>
                        </span>
                      </span>
                    </td>
                    <td data-label={t.admin.categories.parent} className="px-3 py-3 text-[13px] text-dim">{parentOf(category.parent) || "—"}</td>
                    <td data-label={t.admin.categories.axes} className="px-3 py-3 text-[13px] text-dim">{category.axes.map((axis) => t.axis[axis]).join(", ") || "—"}</td>
                    <td data-label={t.admin.categories.conditions} className="px-3 py-3 text-[13px] text-dim">{categoryConditions(category).map((c) => conditionLabel(t, c, category.warranty !== false)).join(", ")}</td>
                    <td data-label={t.admin.categories.products} className="px-3 py-3">{num(products)}</td>
                    <td data-label={t.admin.categories.active} className="px-3 py-3">
                      <Toggle
                        label={t.admin.categories.active}
                        checked={category.active}
                        disabled={busy}
                        onChange={async (active) => {
                          if (await run(() => saveCategory({ ...category, active }, false))) reload();
                        }}
                      />
                    </td>
                    <td data-label={t.admin.categories.warranty} className="px-3 py-3">
                      <Toggle
                        label={t.admin.categories.warranty}
                        checked={category.warranty !== false}
                        disabled={busy}
                        onChange={async (warranty) => {
                          if (await run(() => saveCategory({ ...category, warranty }, false))) reload();
                        }}
                      />
                    </td>
                    <td data-label={t.admin.categories.verifyNote} className="px-3 py-3">
                      <Toggle
                        label={t.admin.categories.verifyNote}
                        checked={category.verifyNote === true}
                        disabled={busy}
                        onChange={async (verifyNote) => {
                          if (await run(() => saveCategory({ ...category, verifyNote }, false))) reload();
                        }}
                      />
                    </td>
                    <td data-label={t.admin.categories.qualityNote} className="px-3 py-3">
                      <Toggle
                        label={t.admin.categories.qualityNote}
                        checked={category.qualityNote === true}
                        disabled={busy}
                        onChange={async (qualityNote) => {
                          if (await run(() => saveCategory({ ...category, qualityNote }, false))) reload();
                        }}
                      />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex justify-end gap-2 max-xl:*:flex-1">
                        <button type="button" onClick={() => setEditing({ category, isNew: false })} className={secondaryButton}>
                          {t.admin.common.edit}
                        </button>
                        <button
                          type="button"
                          disabled={busy || products > 0 || children > 0}
                          title={products > 0 ? t.admin.categories.hasProducts : children > 0 ? t.admin.categories.hasChildren : undefined}
                          onClick={async () => {
                            if (!confirm(t.admin.categories.confirmDelete(category.nameEn))) return;
                            if (await run(() => deleteCategory(category), t.admin.common.deleted)) reload();
                          }}
                          className="h-10 rounded-xl border border-line px-3 text-sm font-semibold text-danger disabled:opacity-40"
                        >
                          {t.admin.common.delete}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ListFooter noMatch={list.noMatch} page={list.page} pages={list.pages} onPage={list.setPage} />
        </Panel>
      </div>
    </>
  );
}
