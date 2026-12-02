import { catalog } from "../../catalog-server";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(await catalog());
}
