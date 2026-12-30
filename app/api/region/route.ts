import { BDT } from "@/lib/prices.server";
export const dynamic = "force-dynamic";
export function GET(req: Request) {
  const bd = req.headers.get("x-vercel-ip-country") === "BD"; // added by Vercel
  return Response.json(bd ? { bdt: BDT } : {}, { headers: { "Cache-Control": "private, no-store" } });
}
