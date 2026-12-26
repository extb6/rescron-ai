import { getSetting, setSetting } from "./settings";
import { DEFAULT_MENUS } from "./menu-defaults";
import { sanitizeMenu, type MenuLocation, type MenuNode } from "./menu-types";

const MENU_KEYS: Record<MenuLocation, string> = {
  frontend: "menu_frontend",
  user: "menu_user",
  admin: "menu_admin",
};

function isLocation(value: string): value is MenuLocation {
  return value === "frontend" || value === "user" || value === "admin";
}

/** Menu for a location, falling back to the built-in defaults when nothing is stored yet. */
export async function getMenu(location: MenuLocation): Promise<MenuNode[]> {
  const raw = await getSetting(MENU_KEYS[location], "").catch(() => "");
  if (!raw) return DEFAULT_MENUS[location];
  try {
    const parsed = JSON.parse(raw) as unknown;
    const items = sanitizeMenu(parsed);
    return items.length ? items : DEFAULT_MENUS[location];
  } catch {
    return DEFAULT_MENUS[location];
  }
}

export async function saveMenu(location: MenuLocation, items: unknown): Promise<MenuNode[]> {
  const clean = sanitizeMenu(items);
  await setSetting(MENU_KEYS[location], JSON.stringify(clean));
  return clean;
}

export async function resetMenu(location: MenuLocation): Promise<MenuNode[]> {
  await setSetting(MENU_KEYS[location], "");
  return DEFAULT_MENUS[location];
}

export async function getAllMenus(): Promise<Record<MenuLocation, MenuNode[]>> {
  const [frontend, user, admin] = await Promise.all([getMenu("frontend"), getMenu("user"), getMenu("admin")]);
  return { frontend, user, admin };
}

export { isLocation };
export type { MenuLocation, MenuNode };
