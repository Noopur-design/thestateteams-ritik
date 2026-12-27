import "server-only";
import { z } from "zod";
import type { Role } from "@/lib/admin/types";
import { sql, type Db } from "../db";
import { conflict, forbidden, notFound } from "../errors";
import type { User } from "../sessions";

export const personName = z
  .string()
  .trim()
  .min(1, "Please write a name.")
  .max(120, "This is too long.")
  .regex(/^\P{C}*$/u, "Please use letters only.");
export const personEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "This is too long.")
  .regex(/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>.]{2,}$/, "This does not look like an email address, for example name@company.com.");
export const personRole = z.enum(["owner", "editor", "accounts", "viewer"], "Please choose a role.");
export const personId = z.strictObject({ id: z.uuid("This does not exist any more.") });

export type Person = {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  /** False until the invitation was opened */
  hasPassword: boolean;
  hasMfa: boolean;
  createdAt: string;
};
export const personColumns = sql`
  u.id, u.name, u.email, u.role, u.is_active as "isActive", u.password_hash is not null as "hasPassword", u.mfa_enabled_at is not null as "hasMfa",
  u.created_at as "createdAt"`;
export async function personOf(db: Db, id: string) {
  const person = await db.first<Person>(sql`select ${personColumns} from users u where u.id = ${id} and u.deleted_at is null`);
  if (!person) throw notFound("This person is not in the team any more.");
  return person;
}

type Owner = { id: string; canLogIn: boolean };
/**
 * Before every change of an account. It locks all owners, so two changes at the same moment come one after the other, and the
 * second one sees what the first one did.
 */
export async function lockOwners(db: Db, by: User) {
  const owners = await db.rows<Owner>(sql`
    select id, password_hash is not null as "canLogIn" from users where role = 'owner' and is_active and deleted_at is null order by id for update`);
  // Somebody may have taken the rights of the one who asks, just before
  if (!owners.some(({ id }) => id === by.id)) throw forbidden();
  return owners;
}
/** The panel must never lose its last owner. One who has not opened the invitation yet does not count. */
export function needAnotherOwner(owners: Owner[], id: string, by: User) {
  if (!owners.some((owner) => owner.id !== id && (owner.canLogIn || owner.id === by.id)))
    throw conflict("At least one owner who can log in has to stay. Make somebody else an owner first.", "last_owner");
}
