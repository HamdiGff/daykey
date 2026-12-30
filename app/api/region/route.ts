import { BDT } from "@/lib/prices.server";
export const dynamic = "force-dynamic";
// Vercel adds the visitor's country to every request.
export function GET(req: Request) {
  const bd = req.headers.get("x-vercel-ip-country") === "BD";
  return Response.json(bd ? { country: "BD", bdt: BDT } : { country: "other" }, { headers: { "Cache-Control": "private, no-store" } });
}
