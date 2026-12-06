import { q } from "@/lib/db";
import { HttpError, requireAdmin, userId } from "@/lib/http";

// يسمح بحساب موظف (token) أو بمفتاح الأدمن (للتجربة من Hoppscotch)
export async function requireStaffOrAdmin(req) {
  if (req.headers.get("x-admin-key")) {
    requireAdmin(req);
    return;
  }
  const uid = await userId(req);
  const [u] = await q("SELECT role FROM users WHERE id=$1", [uid]);
  if (u?.role !== "staff") throw new HttpError(403, "Staff only");
}
