"use client";

import { useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { resetMenuAction, saveMenuAction } from "@/app/actions/menus";
import { ICON_NAMES, menuIcon } from "@/lib/menu-icons";
import { MENU_LOCATIONS, type MenuLocation, type MenuNode } from "@/lib/menu-types";

function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

function IconSelect({
  value,
  onChange,
  label,
}: {
  value?: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const Preview = menuIcon(value);
  return (
    <span className="relative flex items-center">
      <Preview className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
      <select
        aria-label={label}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="input h-9 appearance-none py-1 pl-8 pr-2 text-[11px]"
      >
        <option value="">No icon</option>
        {ICON_NAMES.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </span>
  );
}

export function MenuManager({ initial }: { initial: Record<MenuLocation, MenuNode[]> }) {
  const [menus, setMenus] = useState(initial);
  const [tab, setTab] = useState<MenuLocation>("frontend");
  const [message, setMessage] = useState<{ ok?: string; error?: string }>({});
  const [saving, startSaving] = useTransition();

  const items = menus[tab];
  const hiddenCount = useMemo(() => {
    let n = 0;
    for (const item of items) {
      if (!item.visible) n++;
      for (const child of item.children ?? []) if (!child.visible) n++;
    }
    return n;
  }, [items]);

  function setLocation(next: MenuLocation) {
    setTab(next);
    setMessage({});
  }

  function updateList(location: MenuLocation, updater: (list: MenuNode[]) => MenuNode[]) {
    setMenus((prev) => ({ ...prev, [location]: updater(prev[location]) }));
    setMessage({});
  }

  function patchItem(id: string, patch: Partial<MenuNode>) {
    updateList(tab, (list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function moveItem(index: number, dir: -1 | 1) {
    updateList(tab, (list) => {
      const next = [...list];
      const target = index + dir;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function removeItem(id: string) {
    updateList(tab, (list) => list.filter((item) => item.id !== id));
  }

  function addItem() {
    updateList(tab, (list) => [
      ...list,
      { id: newId("item"), label: "New link", href: "/", icon: "Link2", visible: true },
    ]);
  }

  function addChild(parentId: string) {
    updateList(tab, (list) =>
      list.map((item) =>
        item.id === parentId
          ? {
              ...item,
              children: [
                ...(item.children ?? []),
                { id: newId("sub"), label: "New sub link", href: "/", icon: "Link2", visible: true },
              ],
            }
          : item,
      ),
    );
  }

  function patchChild(parentId: string, childId: string, patch: Partial<MenuNode>) {
    updateList(tab, (list) =>
      list.map((item) =>
        item.id === parentId
          ? { ...item, children: (item.children ?? []).map((c) => (c.id === childId ? { ...c, ...patch } : c)) }
          : item,
      ),
    );
  }

  function removeChild(parentId: string, childId: string) {
    updateList(tab, (list) =>
      list.map((item) => {
        if (item.id !== parentId) return item;
        const children = (item.children ?? []).filter((c) => c.id !== childId);
        return children.length ? { ...item, children } : { ...item, children: undefined };
      }),
    );
  }

  function moveChild(parentId: string, index: number, dir: -1 | 1) {
    updateList(tab, (list) =>
      list.map((item) => {
        if (item.id !== parentId) return item;
        const children = [...(item.children ?? [])];
        const target = index + dir;
        if (target < 0 || target >= children.length) return item;
        [children[index], children[target]] = [children[target], children[index]];
        return { ...item, children };
      }),
    );
  }

  function save() {
    const payload = JSON.stringify(menus[tab]);
    startSaving(async () => {
      const res = await saveMenuAction(tab, payload);
      setMessage({ ok: res.success, error: res.error });
    });
  }

  function reset() {
    startSaving(async () => {
      const res = await resetMenuAction(tab);
      if (res.items) {
        setMenus((prev) => ({ ...prev, [tab]: res.items as MenuNode[] }));
      }
      setMessage({ ok: res.success, error: res.error });
    });
  }

  const activeLocation = MENU_LOCATIONS.find((l) => l.id === tab) ?? MENU_LOCATIONS[0];

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {MENU_LOCATIONS.map((loc) => {
          const on = tab === loc.id;
          const count = menus[loc.id].length;
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => setLocation(loc.id)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition ${
                on
                  ? "border-brand/50 bg-gradient-to-r from-brand/25 to-neon-violet/15 text-white shadow-[inset_0_0_0_1px_rgba(91,168,255,0.25)]"
                  : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white"
              }`}
            >
              {loc.label}
              <span className="rounded-md border border-white/10 bg-black/30 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl border border-white/10 bg-ink-900/70 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
          <div>
            <h2 className="text-sm font-semibold text-white">{activeLocation.label} menu</h2>
            <p className="mt-1 text-xs text-slate-500">{activeLocation.hint}</p>
            {hiddenCount > 0 && (
              <p className="mt-1 text-[11px] text-neon-amber">
                {hiddenCount} hidden item{hiddenCount === 1 ? "" : "s"} will not appear in the menu.
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={reset} disabled={saving} className="btn-ghost px-3.5 py-2 text-xs">
              <RotateCcw className="h-3.5 w-3.5" /> Restore defaults
            </button>
            <button type="button" onClick={save} disabled={saving} className="btn-primary px-4 py-2 text-xs">
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {saving ? "Saving…" : "Save menu"}
            </button>
          </div>
        </div>

        {message.error && (
          <p className="mt-3 flex items-center gap-2 rounded-xl border border-neon-red/30 bg-neon-red/10 px-3 py-2 text-xs text-neon-red">
            <AlertCircle className="h-3.5 w-3.5" /> {message.error}
          </p>
        )}
        {message.ok && (
          <p className="mt-3 flex items-center gap-2 rounded-xl border border-neon-lime/30 bg-neon-lime/10 px-3 py-2 text-xs text-neon-lime">
            <CheckCircle2 className="h-3.5 w-3.5" /> {message.ok}
          </p>
        )}

        <div className="mt-4 space-y-3">
          {items.length === 0 && (
            <p className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-xs text-slate-500">
              No items yet. Add your first menu entry below.
            </p>
          )}

          {items.map((item, index) => (
            <div
              key={item.id}
              className={`rounded-2xl border p-3 transition ${
                item.visible ? "border-white/10 bg-white/[0.025]" : "border-white/[0.06] bg-black/20 opacity-75"
              }`}
            >
              <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Hide or show ${item.label}`}
                    title={item.visible ? "Visible — click to hide" : "Hidden — click to show"}
                    onClick={() => patchItem(item.id, { visible: !item.visible })}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                      item.visible
                        ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime"
                        : "border-white/10 bg-white/[0.03] text-slate-500"
                    }`}
                  >
                    {item.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                  <span className="w-5 text-center font-mono text-[10px] text-slate-600">{index + 1}</span>
                </div>

                <div className="grid flex-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_150px]">
                  <input
                    aria-label="Menu label"
                    value={item.label}
                    onChange={(e) => patchItem(item.id, { label: e.target.value })}
                    placeholder="Label"
                    className="input h-9 py-1 text-xs"
                  />
                  <input
                    aria-label="Menu link"
                    value={item.href}
                    onChange={(e) => patchItem(item.id, { href: e.target.value })}
                    placeholder="/page or https://…"
                    className="input h-9 py-1 font-mono text-[11px]"
                  />
                  <IconSelect
                    label={`Icon for ${item.label}`}
                    value={item.icon}
                    onChange={(icon) => patchItem(item.id, { icon: icon || undefined })}
                  />
                </div>

                <div className="flex items-center gap-1 self-end lg:self-auto">
                  <button
                    type="button"
                    aria-label="Move up"
                    onClick={() => moveItem(index, -1)}
                    disabled={index === 0}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:text-white disabled:opacity-30"
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    onClick={() => moveItem(index, 1)}
                    disabled={index === items.length - 1}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:text-white disabled:opacity-30"
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.label}`}
                    onClick={() => removeItem(item.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-500 transition hover:border-neon-red/40 hover:text-neon-red"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Children */}
              <div className="mt-3 border-l border-white/10 pl-3 lg:ml-11">
                {(item.children ?? []).length === 0 ? (
                  <button
                    type="button"
                    onClick={() => addChild(item.id)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 transition hover:text-brand-bright"
                  >
                    <Plus className="h-3 w-3" /> Add dropdown sub-item
                  </button>
                ) : (
                  <div className="space-y-2">
                    {(item.children ?? []).map((child, childIndex) => (
                      <div key={child.id} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <div className="grid flex-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_140px]">
                          <input
                            aria-label="Sub-item label"
                            value={child.label}
                            onChange={(e) => patchChild(item.id, child.id, { label: e.target.value })}
                            placeholder="Sub label"
                            className="input h-8 py-1 text-[11px]"
                          />
                          <input
                            aria-label="Sub-item link"
                            value={child.href}
                            onChange={(e) => patchChild(item.id, child.id, { href: e.target.value })}
                            placeholder="/page"
                            className="input h-8 py-1 font-mono text-[10px]"
                          />
                          <IconSelect
                            label={`Icon for ${child.label}`}
                            value={child.icon}
                            onChange={(icon) => patchChild(item.id, child.id, { icon: icon || undefined })}
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Hide or show ${child.label}`}
                            onClick={() => patchChild(item.id, child.id, { visible: !child.visible })}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                              child.visible
                                ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime"
                                : "border-white/10 bg-white/[0.03] text-slate-500"
                            }`}
                          >
                            {child.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                          </button>
                          <button
                            type="button"
                            aria-label="Move sub-item up"
                            onClick={() => moveChild(item.id, childIndex, -1)}
                            disabled={childIndex === 0}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:text-white disabled:opacity-30"
                          >
                            <ChevronUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Move sub-item down"
                            onClick={() => moveChild(item.id, childIndex, 1)}
                            disabled={childIndex === (item.children ?? []).length - 1}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:text-white disabled:opacity-30"
                          >
                            <ChevronDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${child.label}`}
                            onClick={() => removeChild(item.id, child.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-500 transition hover:border-neon-red/40 hover:text-neon-red"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addChild(item.id)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 transition hover:text-brand-bright"
                    >
                      <Plus className="h-3 w-3" /> Add another sub-item
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addItem}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 px-4 py-3 text-xs font-semibold text-slate-300 transition hover:border-brand/40 hover:bg-brand/[0.06] hover:text-white"
        >
          <Plus className="h-4 w-4" /> Add menu item
        </button>
      </div>
    </div>
  );
}
