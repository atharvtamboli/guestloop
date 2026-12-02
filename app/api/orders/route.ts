import { checkout } from "../../catalog-server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (
    !body ||
    !/^0[1-4]$/.test(body.table) ||
    typeof body.id !== "string" ||
    !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(body.id) ||
    !body.cart ||
    typeof body.cart !== "object" ||
    Array.isArray(body.cart)
  ) {
    return Response.json({ error: "Invalid order." }, { status: 400 });
  }
  const entries = Object.entries(body.cart);
  if (
    !entries.length ||
    entries.length > 25 ||
    entries.some(
      ([key, n]) =>
        !/^[a-z0-9-]{1,60}$/.test(key) ||
        typeof n !== "number" ||
        !Number.isInteger(n) ||
        n < 1 ||
        n > 20,
    )
  ) {
    return Response.json({ error: "Invalid quantities." }, { status: 400 });
  }
  const result = await checkout(body.table, body.id, body.cart);
  return result
    ? Response.json(result, { status: 201 })
    : Response.json(
        { error: "This order was already placed or a dish is unavailable." },
        { status: 409 },
      );
}
