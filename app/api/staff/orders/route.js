export const dynamic = "force-dynamic";
import { q } from "@/lib/db";
import { HttpError, ok, route } from "@/lib/http";
import { requireStaffOrAdmin } from "@/lib/staff";

const ACTIVE = ["pending", "preparing", "ready", "on_the_way"];

// GET /api/staff/orders            ← كل الطلبات النشطة (الأقدم أولًا)
// GET /api/staff/orders?status=pending
export const GET = route(async (req) => {
  await requireStaffOrAdmin(req);
  const status = new URL(req.url).searchParams.get("status");
  if (status && !ACTIVE.includes(status)) throw new HttpError(400, "Invalid status");

  const rows = await q(
    `SELECT o.id, o.status, o.order_type, o.address, o.payment_method, o.total, o.created_at,
            u.name AS customer_name, u.phone AS customer_phone,
            COALESCE(
              (SELECT json_agg(json_build_object('name', oi.product_name, 'quantity', oi.quantity, 'price', oi.price) ORDER BY oi.id)
               FROM order_items oi WHERE oi.order_id = o.id),
              '[]'::json
            ) AS items
     FROM orders o
     JOIN users u ON u.id = o.user_id
     WHERE o.status IN ('pending','preparing','ready','on_the_way')
       AND ($1::text IS NULL OR o.status = $1)
     ORDER BY o.created_at ASC, o.id ASC`,
    [status]
  );
  return ok(rows);
});
