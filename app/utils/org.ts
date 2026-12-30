// Builds what the employee details page shows from the employee's management rows
// (TB org management) and the organization tree (branch > section > team).

// Each value once, placed where it last appears
const uniqueLast = (values: any[]) =>
  values
    .filter(Boolean)
    .reduce((out: any[], v) => [...out.filter((o) => o != v), v], []);

export const assignedIds = (details: OrgManagementDetailModel[]) => ({
  branchCodes: uniqueLast(details.map((d) => d.BR_CODE)),
  sectionIds: uniqueLast(details.map((d) => d.SECTION_ID)),
  teamIds: uniqueLast(details.map((d) => d.TEAM_ID)),
  positionIds: uniqueLast(details.map((d) => d.POS_ID)),
  userNames: uniqueLast(details.map((d) => d.SP_USER)),
});

export const branchesOf = (orgList: any[], codes: string[]) =>
  codes.flatMap((code) =>
    orgList.filter((br) => br.BR_CODE.toLowerCase() == code.toLowerCase())
  );

// Sections grouped under their branch
export const sectionsOf = (orgList: any[], ids: any[]) =>
  orgList
    .map((br) => ({
      BRANCH_ID: br.BRANCH_ID,
      BR_CODE: br.BR_CODE,
      BR_NAME: br.BR_NAME,
      SECTION_LIST: ids.flatMap((id) =>
        br.SECTION_LIST.filter((sec: any) => sec.SECTION_ID == id).map(
          (sec: any) => ({
            SECTION_ID: sec.SECTION_ID,
            SEC_NAME: sec.SEC_NAME,
            SEC_NAME_EN: sec.SEC_NAME_EN,
          })
        )
      ),
    }))
    .filter((br) => br.SECTION_LIST.length > 0);

// Teams grouped under their section and branch
export const teamsOf = (orgList: any[], ids: any[]) =>
  orgList
    .map((br) => ({
      BRANCH_ID: br.BRANCH_ID,
      BR_CODE: br.BR_CODE,
      BR_NAME: br.BR_NAME,
      SECTION_LIST: br.SECTION_LIST.map((sec: any) => ({
        SECTION_ID: sec.SECTION_ID,
        SEC_NAME: sec.SEC_NAME,
        SEC_NAME_EN: sec.SEC_NAME_EN,
        TEAM_LIST: ids.flatMap((id) =>
          sec.TEAM_LIST.filter((team: any) => team.TEAM_ID == id).map(
            (team: any) => ({ TEAM_ID: team.TEAM_ID, TEAM_NAME: team.TEAM_NAME })
          )
        ),
      })).filter((sec: any) => sec.TEAM_LIST.length > 0),
    }))
    .filter((br) => br.SECTION_LIST.length > 0);

type AssignedField = "BRANCH_ID" | "SECTION_ID" | "TEAM_ID" | "POS_ID" | "SP_USER";

export const isAssigned = (
  details: OrgManagementDetailModel[],
  field: AssignedField,
  id: any
) => details.some((d) => d[field] && d[field].toString() == id.toString());

// The row that gives this employee the item, which a delete removes
export const findAssignment = (
  details: OrgManagementDetailModel[],
  field: AssignedField,
  value: any,
  userName?: string
) =>
  details.find(
    (d) =>
      d[field] == value && d.USER_NAME.toLowerCase() == userName?.toLowerCase()
  );
