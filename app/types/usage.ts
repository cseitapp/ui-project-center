// Usage of the systems (GET /api/usage, database/usage/01_usage_stats.sql)
export interface UsageDay {
  USAGE_DATE: string; // YYYY-MM-DD
  LOGINS: number;
  LOGIN_USERS: number;
  // People who used a system that day (login, refresh or heartbeat); null = not known
  ACTIVE_USERS: number | null;
}
export interface UsageHour {
  DOW: number; // 0 = Monday .. 6 = Sunday
  HOUR_OF_DAY: number;
  LOGINS: number;
}
export interface UsageSystem {
  PRO_ID: string;
  PRO_NAME_LA: string | null;
  PRO_NAME_EN: string | null;
  PRO_STATUS: string | null;
  PRO_ICON: string | null;
  LOGINS: number; // in the period
  USERS_30: number; // people who used it in the last 30 days
  ONLINE_USERS: number;
  LAST_USED_AT: string | null; // DD-MM-YYYY HH24:MI; null = never
  IDLE_DAYS: number | null;
}
export interface UsageResult {
  systems: UsageSystem[];
  daily: UsageDay[];
  hours: UsageHour[];
  onlineUsers: number;
  days: number;
}
