import axios from "@/lib/axios";
import type { StaffRole } from "@/lib/tournamentRoles";
import type { ApiResponse } from "../response";
import type {
  CreatorHit,
  InvitePreview,
  PInvite,
  ReceivedInvite,
  SentInvite,
  TournamentStaff,
} from "./staff.types";

/** El servidor responde cuando el correo ya salió, y eso puede tardar. */
const MAIL_TIMEOUT = { timeout: 30000 };

export const searchCreatorsApi = async (query: string) => {
  const { data } = await axios.get<ApiResponse<CreatorHit[]>>("/tournament/creators", {
    params: { q: query },
  });
  return data.data ?? [];
};

export const getStaffApi = async (id: string) => {
  const { data } = await axios.get<ApiResponse<TournamentStaff>>(
    `/tournament/${id}/staff`,
  );
  return data.data;
};

export const createInviteApi = async (id: string, invite: PInvite) => {
  const { data } = await axios.post<ApiResponse<SentInvite>>(
    `/tournament/${id}/invites`,
    invite,
    MAIL_TIMEOUT,
  );
  return data.data;
};

export const resendInviteApi = async (id: string, inviteId: string) => {
  const { data } = await axios.post<ApiResponse<SentInvite>>(
    `/tournament/${id}/invites/${inviteId}/resend`,
    undefined,
    MAIL_TIMEOUT,
  );
  return data.data;
};

export const cancelInviteApi = async (id: string, inviteId: string) => {
  await axios.delete(`/tournament/${id}/invites/${inviteId}`);
};

export const changeStaffRoleApi = async (id: string, userId: string, role: StaffRole) => {
  await axios.patch(`/tournament/${id}/organizers/${userId}`, { role });
};

export const removeOrganizerApi = async (id: string, userId: string) => {
  await axios.delete(`/tournament/${id}/organizers/${userId}`);
};

export const leaveTournamentApi = async (id: string) => {
  await axios.delete(`/tournament/${id}/leave`);
};

export const getMyInvitesApi = async () => {
  const { data } = await axios.get<ApiResponse<ReceivedInvite[]>>("/tournament/invites/mine");
  return data.data ?? [];
};

export const previewInviteApi = async (token: string) => {
  const { data } = await axios.get<ApiResponse<InvitePreview>>(
    `/tournament/invite/${token}`,
  );
  return data.data;
};

export const acceptInviteApi = async (token: string) => {
  const { data } = await axios.post<ApiResponse<{ tournamentId: string; role: StaffRole }>>(
    `/tournament/invite/${token}/accept`,
  );
  return data.data;
};

export const rejectInviteApi = async (token: string) => {
  await axios.post(`/tournament/invite/${token}/reject`);
};
