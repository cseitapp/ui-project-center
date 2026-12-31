// database/notification_admin/01_notification_admin.sql
export interface NotificationTypeModel {
  N_TYPE_CODE: string;
  N_TYPE_NAME: string | null;
  N_PICTURE: string | null;
  N_STATUS: string | null; // A on / U off
  BG_COLOR: string | null; // #RRGGBB
  N_TYPE_GROUP: string | null;
  GROUP_NAME: string | null;
  CREATED_BY: string | null;
  CREATED_AT: string | null;
  MODIFIED_BY: string | null;
  MODIFIED_AT: string | null;
  SENT_COUNT: number;
  LAST_SENT_AT: string | null;
}

export interface NotificationCodeModel {
  NOTI_CODE: string;
  NOTI_NAME: string | null;
  NOTI_STATUS: string | null; // A on / U off
  CHANNEL_ID: string | null; // Android channel of the community app
  CREATED_BY: string | null;
  CREATED_AT: string | null;
  TYPE_COUNT: number;
  PUSH_OFF_COUNT: number;
}

// One person's push switch for one group in one system (no row = on)
export interface PushSettingModel {
  ST_ID: number;
  USER_NAME: string;
  FULL_NAME_LA: string | null;
  FULL_NAME_EN: string | null;
  NOTI_CODE: string;
  ST_STATUS: string; // A on / I off
  MODIFIED_AT: string | null;
}

// database/notification_admin/02_email_settings.sql. A row with status A is needed to get
// email (no row = none); off is U.
export interface EmailSettingModel {
  ST_ID: number;
  USER_NAME: string;
  FULL_NAME_LA: string | null;
  FULL_NAME_EN: string | null;
  EMAIL: string | null;
  PROJECT_ID: string;
  ST_STATUS: string;
  MODIFIED_AT: string | null;
}

export interface EmailSummaryModel {
  PRO_ID: string;
  PRO_NAME_LA: string | null;
  PRO_NAME_EN: string | null;
  ON_COUNT: number;
  OFF_COUNT: number;
  NO_EMAIL_COUNT: number;
  LAST_CHANGED_AT: string | null;
}
