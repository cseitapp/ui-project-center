export interface ProjectListModel {
  PRO_ID: string;
  PRO_NAME_LA: string;
  PRO_NAME_EN: string;
  ADDRESS: string;
  PROTOCOL: string;
  HOST: string;
  PORT: string;
  PRO_STATUS: string;
  CREATED_BY: string;
  CREATED_AT: string;
  PRO_TYPE: string;
  PRO_ICON: string;
  GROUP_ID: number;
  GROUP_NAME: string;
  GROUP_ORDER: number;
  // Closed: login answers CLS with the reason (database/project_info/02_close_system.sql)
  IS_CLOSED?: number;
  CLOSE_REASON?: string | null;
  CLOSED_BY?: string | null;
  CLOSED_AT?: string | null;
  REOPEN_AT?: string | null;
}

export interface ProjectDeployModel {
  ID: number;
  PRO_ID: string;
  DEPLOY_TYPE: string;
  ENV: string;
  SERVER: string | null;
  PORT: string | null;
  PROTOCOL: string | null;
  URL: string | null;
  VERSION: string | null;
  NOTE: string | null;
  STATUS: string;
  CREATED_BY: string;
  CREATED_AT: string;
  MODIFIED_BY: string | null;
  MODIFIED_AT: string | null;
}

export interface ProjectUnitModel {
  ID: number;
  PRO_ID: string;
  UNIT_TYPE: "BRANCH" | "SECTION" | "TEAM" | "USER";
  UNIT_ID: string;
  UNIT_NAME: string | null;
  UNIT_NAME_EN: string | null;
  CREATED_BY: string;
  CREATED_AT: string;
}

export interface ProjectGroupModel {
  GROUP_ID: number;
  GROUP_NAME: string;
  GROUP_ORDER: number;
  GROUP_STATUS: string;
  CREATED_BY: string;
  CREATED_AT: string;
}

export interface ProjectManagerModel {
  ID: number
  PRO_ID: string
  USER_NAME: string
  MN_TYPE: string
  MN_STATUS: string
  CREATED_BY: string
  CREATED_AT: string
  EMP_ID: number
  FULL_NAME_LA: string
  FULL_NAME_EN: string
  EMAIL: string
  MOBILE: string
  PICTURE: string
  POS_NAME: string
  POS_NAME_EN: string
  POS_ORDER: number
  POS_DESC: string
  TEAM_NAME: string
  SEC_NAME: string
  SEC_NAME_EN: string
  BR_NAME: string
  BR_CODE: string
  BR_NAME_EN: string
}

// Counts of one system (GET_PROJECT_STATS, /api/project/stats; ADMIN and DEV)
export interface ProjectStatsModel {
  PRO_ID: string;
  USER_COUNT: number;
  ROLE_COUNT: number;
  MENU_COUNT: number;
  DEPLOY_COUNT: number;
  MANAGER_COUNT: number;
  ACTIVE_SESSIONS: number;
  LAST_ACTIVE_AT: string | null;
}
