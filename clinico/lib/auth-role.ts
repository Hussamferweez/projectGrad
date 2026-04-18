export type UserRole = "doctor" | "patient";

export function normalizeUserRole(value: unknown): UserRole | null {
  if (value === "doctor" || value === "patient") return value;
  return null;
}

export function resolveUserRole(...candidates: unknown[]): UserRole {
  for (const candidate of candidates) {
    const role = normalizeUserRole(candidate);
    if (role) return role;
  }

  return "patient";
}
