export type MenuLocation = "frontend" | "user" | "admin";

export type MenuNode = {
  id: string;
  label: string;
  href: string;
  icon?: string;
  visible: boolean;
  children?: MenuNode[];
};

export const MENU_LOCATIONS: { id: MenuLocation; label: string; hint: string }[] = [
  { id: "frontend", label: "Frontend", hint: "Public website navbar (desktop + mobile)" },
  { id: "user", label: "User end", hint: "Sidebar menu inside the user dashboard" },
  { id: "admin", label: "Admin end", hint: "Sidebar menu inside the admin console" },
];

/** Remove hidden entries and strip hidden children. Never returns an item with an empty children array. */
export function visibleMenu(items: MenuNode[]): MenuNode[] {
  const out: MenuNode[] = [];
  for (const item of items) {
    if (!item.visible) continue;
    const children = item.children ? visibleMenu(item.children) : [];
    out.push(children.length ? { ...item, children } : { ...item, children: undefined });
  }
  return out;
}

/** Defensive shape check for JSON coming from the database or the admin form. */
export function sanitizeMenu(input: unknown, depth = 0): MenuNode[] {
  if (!Array.isArray(input) || depth > 2) return [];
  const out: MenuNode[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    const label = String(item.label ?? "").trim().slice(0, 60);
    const href = String(item.href ?? "").trim().slice(0, 200);
    if (!label || !href) continue;
    const node: MenuNode = {
      id: String(item.id ?? "").trim() || `m-${Math.random().toString(36).slice(2, 9)}`,
      label,
      href,
      icon: String(item.icon ?? "").trim().slice(0, 40) || undefined,
      visible: item.visible !== false,
    };
    if (Array.isArray(item.children) && depth < 1) {
      const children = sanitizeMenu(item.children, depth + 1);
      if (children.length) node.children = children;
    }
    out.push(node);
  }
  return out;
}
