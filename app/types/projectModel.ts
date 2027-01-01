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
  // People who logged in or refreshed in the last few minutes; null when the API could not count them
  ONLINE_USERS?: number | null;
}

// A system a branch manager looks after, with their branch (/api/project/branch/users SYSTEMS)
export interface BranchSystemModel {
  PRO_ID: string;
  PRO_NAME_LA: string;
  PRO_NAME_EN: string;
  // An assistant (S): every branch of the system
  ALL_BRANCHES: boolean;
  BRANCHES: { BR_CODE: string; BR_NAME: string; BR_NAME_EN: string }[];
}

// A person of that system in the manager's branch (/api/project/branch/users DATA).
// The device code itself is never sent: HAS_DEVICE tells if there is one.
export interface BranchUserModel {
  PRO_ID: string;
  USER_NAME: string;
  EMP_ID: number;
  FULL_NAME_LA: string;
  FULL_NAME_EN: string;
  PICTURE: string;
  POS_NAME: string;
  POS_NAME_EN: string;
  SEC_NAME: string;
  SEC_NAME_EN: string;
  BR_CODE: string;
  BR_NAME: string;
  BR_NAME_EN: string;
  ROLE_NAME_LA: string;
  ROLE_NAME_EN: string;
  EMP_STATUS: string;
  HAS_DEVICE: boolean;
  OS_SYSTEM: string;
  LAST_LOGIN: string;
  LAST_RESET_CODE: string;
  RESETED_COUNT: number;
  IS_LOCK: number;
  // The caller's own row (assistants only): password and lock, not the device
  IS_SELF?: boolean;
  // Passcodes of the types the system uses; the hash is never sent
  PASSCODES?: BranchPasscodeModel[];
}

export interface BranchPasscodeModel {
  PUREPOSE: string;
  IS_LOCKED: number;
  // A = on, U = off
  PASSCODE_STATUS: string;
  LOCKED_AT?: string;
}

// A passcode type a system uses (/api/project/passcode-types, TYPES of the branch list)
export interface ProjectPasscodeTypeModel {
  PRO_ID?: string;
  TYPE_CODE: string;
  TYPE_NAME: string;
  TYPE_STATUS?: string;
  CREATED_BY?: string;
  CREATED_AT?: string;
}
