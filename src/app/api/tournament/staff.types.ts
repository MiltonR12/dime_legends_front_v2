import type { StaffRole } from "@/lib/tournamentRoles";

interface Person {
  _id: string;
  firstName: string;
  lastName: string;
  avatar: string;
}

export interface CreatorHit extends Person {
  pageId: string;
  pageName: string;
  pageImage: string | null;
}

export interface StaffMember extends Person {
  role: StaffRole;
  pageName: string | null;
  active: boolean;
}

export interface StaffInvite {
  _id: string;
  role: StaffRole;
  state: "pending" | "expired" | "rejected";
  expiresAt: string;
  /** Solo la recibe el dueño, mientras la invitación sirve. */
  path: string | null;
  user: Person & { email: string | null };
}

export interface TournamentStaff {
  isOwner: boolean;
  max: number;
  organizers: StaffMember[];
  invites: StaffInvite[];
}

export interface InvitePreview {
  role: StaffRole;
  expiresAt: string;
  invitedBy: { firstName: string; lastName: string; avatar: string } | null;
  tournament: {
    _id: string;
    name: string;
    game: string;
    image: string | null;
    dateStart: string;
    organizer: string | null;
  };
}

export interface ReceivedInvite extends InvitePreview {
  _id: string;
  token: string;
}

/** Se invita por correo, o por cuenta cuando se eligió de la búsqueda. */
export type PInvite = { role: StaffRole } & ({ email: string } | { userId: string });

export interface SentInvite {
  _id: string;
  path: string;
  expiresAt: string;
  role: StaffRole;
  emailSent: boolean;
  name: string;
}
