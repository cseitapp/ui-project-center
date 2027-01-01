import { createError, type H3Event } from "h3";
import config from "./config";
import fetchData from "./fetchData";
import { projectCenterHeaders } from "./projectCenter";
import { DEFAULT_PASSWORD } from "../../shared/utils/password";

// Who may call what through the UI server. Anything not listed is refused.
// The API checks the changes again (api/middlewares/permission.js): change both together.
//   roles:   the user's role in this project must be one of these
//   menu:    ADMIN / DEV, or a role that was given this menu page
//   neither: any logged-in user
//   actor:   body field naming who did it; always set from the session
//   branch:  users other than ADMIN / DEV only get their own branch
//   target:  users other than ADMIN / DEV only manage body.user_name of their own branch,
//            and never an ADMIN or DEV account
//   own:     these settings of this project itself are for ADMIN only
//   branchManager: when the rule above refuses, a branch manager (MN_TYPE "B") of
//            body.project_id may still act on the people of that system in their branch;
//            "password" only back to the default password, "unlock" only a locked account
//            (UNLOCK_USER_LOGIN flips the lock). "passcode-*": only the passcode types the
//            system uses (TYPES of the list); "passcode-create" only adds an active one,
//            "passcode-status" only turns one on / off, "passcode-unlock" only a locked one.
//            Themselves (assistants only): SELF_KINDS.
type BranchKind =
  | "any"
  | "password"
  | "unlock"
  | "passcode-create"
  | "passcode-reset"
  | "passcode-unlock"
  | "passcode-status";
const SELF_KINDS: BranchKind[] = ["password", "unlock", "passcode-reset", "passcode-unlock"];
type Rule = {
  roles?: string[];
  menu?: string;
  actor?: string;
  branch?: boolean;
  target?: boolean;
  own?: boolean;
  files?: boolean;
  branchManager?: BranchKind;
};

const ADMIN = ["ADMIN"];
const ADMIN_DEV = ["ADMIN", "DEV"];
const USER_PAGE = "/manage/user";
const PASSCODE_PAGE = "/manage/passcode";

const RULES: Record<string, Rule> = {
  "GET /api/user": {},
  "GET /api/branch": {},
  "GET /api/section": {},
  "GET /api/team": {},
  "GET /api/position": {},
  "GET /api/organization": {},
  "GET /api/org/management": {},
  "GET /api/org/management/list": {},
  "GET /api/org/management/detail": {},
  "GET /api/project/info": {},
  "GET /api/project/group": {},
  "GET /api/project/manager": {},
  "GET /api/project/deploy": { roles: ADMIN_DEV },
  "GET /api/project/unit": { roles: ADMIN_DEV },
  "GET /api/project/stats": { roles: ADMIN_DEV },
  "GET /api/project/mine": { actor: "user_name" },
  "GET /api/passcode/type": {},
  "GET /api/menu": {},
  "GET /api/menu/role": {},
  "GET /api/menu/user": { roles: ADMIN_DEV },
  "GET /api/role": {},
  "GET /api/files": { files: true },
  "GET /api/role/detail": { roles: ADMIN_DEV },
  "GET /api/user/login": { menu: USER_PAGE, branch: true },
  "GET /api/user/account/log": { menu: USER_PAGE, branch: true },
  "GET /api/user/action/log": { roles: ADMIN_DEV },
  "GET /api/passcode/list": { menu: PASSCODE_PAGE, branch: true },
  "GET /api/passcode/log": { menu: PASSCODE_PAGE, branch: true },
  "GET /api/session": { roles: ADMIN_DEV },
  "GET /api/session/tokens": { roles: ADMIN_DEV },
  // ADMIN / DEV, or the people responsible for the system: the API checks (permitAudit)
  "GET /api/audit": {},
  // Each caller sees only the systems they may (the API scopes GET_USAGE_STATS by the token)
  "GET /api/usage": {},

  "POST /api/project/info": { roles: ADMIN_DEV, actor: "user" },
  "POST /api/project/close": { roles: ADMIN_DEV, actor: "user" },
  "GET /api/notification/type": { roles: ADMIN_DEV },
  "POST /api/notification/type": { roles: ADMIN_DEV, actor: "user" },
  "GET /api/notification/codes": { roles: ADMIN_DEV },
  "POST /api/notification/code": { roles: ADMIN_DEV, actor: "user" },
  "GET /api/notification/push": { roles: ADMIN_DEV },
  "POST /api/notification/push": { roles: ADMIN_DEV, actor: "action_by" },
  "GET /api/notification/email": { roles: ADMIN_DEV },
  "GET /api/notification/email/summary": { roles: ADMIN_DEV },
  "POST /api/notification/email": { roles: ADMIN_DEV, actor: "action_by" },
  "POST /api/notification/email/test": { roles: ADMIN_DEV, actor: "action_by" },
  "POST /api/project/manager": { roles: ADMIN_DEV, actor: "user" },
  "POST /api/project/deploy": { roles: ADMIN_DEV, actor: "user" },
  "POST /api/project/unit": { roles: ADMIN_DEV, actor: "user" },
  "POST /api/project/group": { menu: "/manage/group", actor: "user" },
  "POST /api/role": { roles: ADMIN_DEV, actor: "user", own: true },
  "POST /api/role/user": { roles: ADMIN_DEV, own: true },
  "POST /api/menu": { roles: ADMIN_DEV, actor: "user", own: true },
  "POST /api/menu/role": { roles: ADMIN_DEV, own: true },
  "POST /api/menu/user": { roles: ADMIN_DEV, own: true, actor: "created_by" },
  "POST /api/files/upload": { roles: ADMIN_DEV, files: true },
  "POST /api/files/remove": { roles: ADMIN_DEV, files: true },
  "POST /api/org/management": { menu: "/manage/employee", actor: "create_user" },
  // The API takes who revoked from the access token
  "POST /api/session/revoke": { roles: ADMIN_DEV, own: true },

  "POST /api/user/login": { menu: USER_PAGE, target: true, actor: "user" },
  "POST /api/login/unlock": { menu: USER_PAGE, target: true, actor: "action_by", branchManager: "unlock" },
  "POST /api/login/device/reset": { roles: ADMIN, actor: "user", branchManager: "any" },
  "PUT /api/login/password/reset": { menu: USER_PAGE, target: true, actor: "action_by", branchManager: "password" },
  "GET /api/project/branch/users": { actor: "user_name" },
  "PUT /api/login/password/change": { menu: USER_PAGE, target: true, actor: "action_by" },

  "POST /api/passcode": { menu: PASSCODE_PAGE, target: true, actor: "created_by", branchManager: "passcode-create" },
  "POST /api/passcode/update": { menu: PASSCODE_PAGE, target: true, branchManager: "passcode-status" },
  "POST /api/passcode/change": { menu: PASSCODE_PAGE, target: true, actor: "action_by" },
  "POST /api/passcode/reset": { menu: PASSCODE_PAGE, target: true, actor: "action_by", branchManager: "passcode-reset" },
  "POST /api/passcode/unlock": { menu: PASSCODE_PAGE, target: true, actor: "action_by", branchManager: "passcode-unlock" },
  "GET /api/project/passcode-types": {},
  "POST /api/project/passcode-types": { roles: ADMIN_DEV, actor: "action_by" },
};

// The only folders the UI works with
const FILE_PATH = /^\/[\w-]+\/(GUIDELINE|SYS_DOCUMENT|MENU|NOTIFICATION_TYPE)(\/|$)/;

const forbidden = () => createError({ statusCode: 403, statusMessage: "Permission denied" });

// Role from the access token, which the API signs again at every refresh: a changed role
// takes effect within the token lifetime, not at the next login. The token comes straight
// from the API, so its signature is not checked here.
function roleOf(event: H3Event): string {
  try {
    const payload = event.context.accessToken.split(".")[1];
    const { roles } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return String(roles?.[config().projectID as string] ?? "");
  } catch {
    return "";
  }
}

async function readResult(
  event: H3Event,
  path: string,
  query: Record<string, unknown>,
): Promise<{ DATA: Record<string, any>[]; [key: string]: any }> {
  let result: any;
  try {
    result = await fetchData(config().projectCenterPath + path, {
      method: "GET",
      headers: projectCenterHeaders(event),
      body: query,
    });
  } catch {
    result = null;
  }
  // Fail closed: without the data the permission can't be decided
  if (result?.ERROR_CODE !== "00" || !Array.isArray(result.DATA)) {
    throw createError({ statusCode: 503, statusMessage: "Unable to check permission" });
  }
  return result;
}

async function readRows(
  event: H3Event,
  path: string,
  query: Record<string, unknown>,
): Promise<Record<string, any>[]> {
  return (await readResult(event, path, query)).DATA;
}

async function hasMenu(event: H3Event, path: string): Promise<boolean> {
  const roleId = event.context.auth.ROLE_ID;
  if (!roleId) return false;
  const rows = await readRows(event, "/api/menu/role", {
    project_id: config().projectID,
    role_id: roleId,
  });
  return rows.some((row) => row.PATH === path);
}

// "5", "05" and "5.0" are the same id to Oracle
function idKey(value: unknown): string {
  const text = String(value ?? "").trim();
  return text !== "" && !Number.isNaN(Number(text)) ? String(Number(text)) : text.toUpperCase();
}
const idKeys = (value: unknown) => String(value ?? "").split(",").map(idKey).filter(Boolean);

// Does this change touch the roles, users or menus of this project itself? The ids are
// looked up because a delete doesn't send its project.
async function isOwnProject(event: H3Event, path: string, body: Record<string, any>) {
  const project_id = config().projectID;
  if (idKey(body.project_id) === idKey(project_id)) return true;
  const sources: [unknown, string, Record<string, unknown>, string][] = [
    [body.role_id, "/api/role", { project_id }, "ROLE_ID"],
    [body.menu_id, "/api/menu", { project_id }, "MENU_ID"],
  ];
  if (path === "/api/role/user") {
    sources.push([body.id, "/api/role/detail", { project_id, role_id: "" }, "ID"]);
  }
  for (const [value, source, query, column] of sources) {
    const ids = idKeys(value);
    if (ids.length === 0) continue;
    const rows = await readRows(event, source, query);
    if (rows.some((row) => ids.includes(idKey(row[column])))) return true;
  }
  return false;
}

// Every project shares the same login, so an ADMIN or DEV of any project counts.
async function checkTarget(event: H3Event, userName: unknown) {
  const name = String(userName ?? "").toUpperCase();
  const branch = event.context.auth.BR_CODE;
  if (!name || !branch) throw forbidden();
  const people = await readRows(event, "/api/user", { user: name });
  if (!people.some((row) => String(row.USER_NAME).toUpperCase() === name && row.BR_CODE === branch)) {
    throw forbidden();
  }
  const projects = await readRows(event, "/api/project/info", { status: "", type: "" });
  const ids = new Set([config().projectID, ...projects.map((row) => row.PRO_ID)]);
  const roles = await Promise.all(
    [...ids].map((project_id) => readRows(event, "/api/role/user", { project_id, user: name })),
  );
  if (roles.flat().some((row) => !row.ROLE_CODE || ADMIN_DEV.includes(row.ROLE_CODE))) throw forbidden();
}

// Resetting a password to a known value is a way into that account, so users other than
// ADMIN may only reset to the default, and never an ADMIN or DEV account.
async function checkPasswordReset(event: H3Event, body: Record<string, any>) {
  if (body.new_password !== DEFAULT_PASSWORD) throw forbidden();
  const rows = await readRows(event, "/api/role/user", {
    project_id: config().projectID,
    user: body.user_name,
  });
  if (rows.some((row) => !row.ROLE_CODE || ADMIN_DEV.includes(row.ROLE_CODE))) throw forbidden();
}

// The API lists the people a branch manager looks after in a system (their branch, not
// ADMIN / DEV there) and checks again, ADMIN / DEV of other projects too.
async function checkBranchManager(event: H3Event, body: Record<string, any>, kind: BranchKind) {
  const name = String(body.user_name ?? "").trim().toUpperCase();
  const project = idKey(body.project_id);
  // Themselves only SELF_KINDS, and only when the API lists them (assistants)
  const self = name === String(event.context.auth.USER_NAME ?? "").toUpperCase();
  if (!name || !project || (self && !SELF_KINDS.includes(kind))) throw forbidden();
  if (kind === "password" && body.new_password !== DEFAULT_PASSWORD) throw forbidden();
  if (kind === "passcode-create" && (body.action !== "INSERT" || body.status !== "A")) throw forbidden();
  if (kind === "passcode-status" && (body.action !== "UPDATE" || !["A", "U"].includes(body.status))) throw forbidden();
  const purepose = String(body.purepose ?? "").trim().toUpperCase();
  if (kind.startsWith("passcode-") && !purepose) throw forbidden();

  const list = await readResult(event, "/api/project/branch/users", {
    project_id: body.project_id,
    user_name: event.context.auth.USER_NAME,
  });
  const target = list.DATA.find((row) => idKey(row.PRO_ID) === project && String(row.USER_NAME).toUpperCase() === name);
  if (!target || (kind === "unlock" && Number(target.IS_LOCK) !== 1)) throw forbidden();
  if (!kind.startsWith("passcode-")) return;
  // The list is of the system asked for (PRO_ID), with its passcode types
  if (idKey(list.PRO_ID) !== project) throw forbidden();
  const types: Record<string, any>[] = Array.isArray(list.TYPES) ? list.TYPES : [];
  if (!types.some((row) => String(row.TYPE_CODE).toUpperCase() === purepose)) throw forbidden();
  const passcode = (Array.isArray(target.PASSCODES) ? target.PASSCODES : []).find(
    (row: Record<string, any>) => String(row.PUREPOSE).toUpperCase() === purepose,
  );
  if (kind !== "passcode-create" && !passcode) throw forbidden();
  if (kind === "passcode-unlock" && Number(passcode?.IS_LOCKED) !== 1) throw forbidden();
}

async function checkRule(event: H3Event, rule: Rule, route: string, body: Record<string, any>, role: string) {
  if (rule.roles && !rule.roles.includes(role)) throw forbidden();
  if (rule.menu && !ADMIN_DEV.includes(role) && !(await hasMenu(event, rule.menu))) {
    throw forbidden();
  }
  if (rule.files && !(typeof body.path === "string" && FILE_PATH.test(body.path))) {
    throw forbidden();
  }
  if (rule.target && !ADMIN_DEV.includes(role)) await checkTarget(event, body.user_name);
  if (rule.own && !ADMIN.includes(role) && (await isOwnProject(event, route, body))) {
    throw forbidden();
  }
  if (route === "/api/login/password/reset" && !ADMIN.includes(role)) {
    await checkPasswordReset(event, body);
  }
  // Everything but a status change (delete) is for ADMIN / DEV
  if (route === "/api/passcode/update" && body.action !== "UPDATE" && !ADMIN_DEV.includes(role)) {
    throw forbidden();
  }
}

// Call after isAuth(event). Throws 403, or returns the body to send to CSE Community.
export default async function authorize(
  event: H3Event,
  path: string,
  input: unknown,
): Promise<Record<string, any>> {
  const route = path.toLowerCase();
  const rule = RULES[`${event.method} ${route}`];
  if (!rule) throw forbidden();

  const body: Record<string, any> =
    input && typeof input === "object" && !Array.isArray(input) ? { ...input } : {};
  // An object could reach Oracle as a bind definition and hide its value from these checks
  if (Object.values(body).some((value) => value !== null && typeof value === "object")) {
    throw forbidden();
  }
  const role = roleOf(event);

  try {
    await checkRule(event, rule, route, body, role);
  } catch (err: any) {
    if (!rule.branchManager || err?.statusCode !== 403) throw err;
    await checkBranchManager(event, body, rule.branchManager);
  }

  if (rule.branch && !ADMIN_DEV.includes(role)) body.branch_code = event.context.auth.BR_CODE;
  if (rule.actor) body[rule.actor] = event.context.auth.USER_NAME;
  return body;
}
