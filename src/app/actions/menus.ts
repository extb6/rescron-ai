"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { isLocation, resetMenu, saveMenu } from "@/lib/menus";
import { sanitizeMenu } from "@/lib/menu-types";

export type MenuActionState = { error?: string; success?: string };

export async function saveMenuAction(location: string, payload: string): Promise<MenuActionState> {
  await requireAdmin();
  if (!isLocation(location)) return { error: "Unknown menu location." };

  let parsed: unknown;
  try {
    parsed = JSON.parse(payload);
  } catch {
    return { error: "Invalid menu data." };
  }

  const clean = sanitizeMenu(parsed);
  if (!clean.length) {
    return { error: "A menu needs at least one item with a label and a link." };
  }
  await saveMenu(location, clean);

  revalidatePath("/", "layout");
  revalidatePath("/app", "layout");
  revalidatePath("/admin", "layout");
  revalidatePath("/admin/menus");
  return { success: "Menu saved — changes are live." };
}

export async function resetMenuAction(location: string): Promise<MenuActionState & { items?: unknown }> {
  await requireAdmin();
  if (!isLocation(location)) return { error: "Unknown menu location." };
  const items = await resetMenu(location);
  revalidatePath("/", "layout");
  revalidatePath("/app", "layout");
  revalidatePath("/admin", "layout");
  revalidatePath("/admin/menus");
  return { success: "Menu restored to defaults.", items };
}
