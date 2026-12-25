import { sql } from "./db";
import { money } from "./format";
import { unlockReferralLevel } from "./bonuses";
import { TASK_TYPE_OPTIONS, taskTypeLabel, taskTypeUnit } from "./loyalty-types";

export type LoyaltyTask = {
  id: number;
  level: number;
  title: string;
  description: string;
  task_type: string;
  target_value: number;
  status: boolean;
  sort: number;
};

export type LoyaltyStats = {
  deposit_total: number;
  deposit_count: number;
  trade_count: number;
  trade_volume: number;
  plan_count: number;
  plan_capital: number;
  bot_count: number;
  referral_count: number;
  transfer_count: number;
};

export async function getLoyaltyTasks(): Promise<LoyaltyTask[]> {
  const res = await sql<LoyaltyTask>(
    `SELECT id, level, title, description, task_type, target_value::float8 AS target_value, status, sort
     FROM loyalty_tasks ORDER BY level ASC, sort ASC, id ASC`,
  );
  return res.rows;
}

export async function getLoyaltyStats(userId: number): Promise<LoyaltyStats> {
  const res = await sql<LoyaltyStats>(
    `SELECT
       (SELECT COALESCE(SUM(amount),0)::float8 FROM deposits WHERE user_id = $1 AND status = 'completed') AS deposit_total,
       (SELECT COUNT(*)::int FROM deposits WHERE user_id = $1 AND status = 'completed') AS deposit_count,
       (SELECT COUNT(*)::int FROM positions WHERE user_id = $1) AS trade_count,
       (SELECT COALESCE(SUM(margin),0)::float8 FROM positions WHERE user_id = $1) AS trade_volume,
       (SELECT COUNT(*)::int FROM plan_activations WHERE user_id = $1) AS plan_count,
       (SELECT COALESCE(SUM(capital),0)::float8 FROM plan_activations WHERE user_id = $1) AS plan_capital,
       (SELECT COUNT(*)::int FROM bot_activations WHERE user_id = $1) AS bot_count,
       (SELECT COUNT(*)::int FROM users WHERE referred_by = $1) AS referral_count,
       (SELECT COUNT(*)::int FROM transfers WHERE sender_id = $1) AS transfer_count`,
    [userId],
  );
  return res.rows[0];
}

export function taskProgress(taskType: string, stats: LoyaltyStats): number {
  const key = taskType as keyof LoyaltyStats;
  const value = stats[key];
  return Number.isFinite(value) ? Number(value) : 0;
}

export function formatTaskValue(taskType: string, value: number): string {
  if (taskTypeUnit(taskType) === "money") {
    return money(value, { compact: true });
  }
  return Math.round(value).toLocaleString("en-US");
}

export type TaskView = LoyaltyTask & {
  value: number;
  progress: number;
  completed: boolean;
  targetLabel: string;
  valueLabel: string;
  typeLabel: string;
  unit: "count" | "money";
};

export type TaskLevel = {
  level: number;
  tasks: TaskView[];
  completed: boolean;
};

export function buildTaskBoard(tasks: LoyaltyTask[], stats: LoyaltyStats) {
  const byLevel = new Map<number, TaskView[]>();
  for (const t of tasks.filter((t) => t.status)) {
    const value = taskProgress(t.task_type, stats);
    const progress = Math.min(100, Math.round((value / Math.max(1, t.target_value)) * 100));
    const view: TaskView = {
      ...t,
      value,
      progress,
      completed: value >= t.target_value,
      targetLabel: formatTaskValue(t.task_type, t.target_value),
      valueLabel: formatTaskValue(t.task_type, Math.min(value, t.target_value)),
      typeLabel: taskTypeLabel(t.task_type),
      unit: taskTypeUnit(t.task_type),
    };
    const list = byLevel.get(t.level) ?? [];
    list.push(view);
    byLevel.set(t.level, list);
  }
  const levels: TaskLevel[] = Array.from(byLevel.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([level, list]) => ({
      level,
      tasks: list,
      completed: list.length > 0 && list.every((t) => t.completed),
    }));
  return levels;
}

export async function getTaskBoard(userId: number) {
  const [tasks, stats] = await Promise.all([getLoyaltyTasks(), getLoyaltyStats(userId)]);
  return buildTaskBoard(tasks, stats);
}

/**
 * Checks the user's mission progress and unlocks the highest level whose tasks
 * are all complete. Levels never lock plans — they only unlock loyalty rewards.
 */
export async function syncTaskUnlocks(userId: number): Promise<{ unlockedLevel: number | null; bonusTotal: number }> {
  const [tasks, stats] = await Promise.all([getLoyaltyTasks(), getLoyaltyStats(userId)]);
  const levels = buildTaskBoard(tasks, stats);
  const completeLevels = levels.filter((l) => l.completed).map((l) => l.level);
  if (completeLevels.length === 0) return { unlockedLevel: null, bonusTotal: 0 };
  const highest = Math.max(...completeLevels);
  const res = await unlockReferralLevel(userId, highest, "task");
  return {
    unlockedLevel: res?.raised ? highest : null,
    bonusTotal: res?.bonusTotal ?? 0,
  };
}

export const LOYALTY_TASK_TYPES = TASK_TYPE_OPTIONS;
