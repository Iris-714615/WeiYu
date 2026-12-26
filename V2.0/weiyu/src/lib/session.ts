import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export function session() {
  const secret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "";
  const token = cookies().get("auth_token")?.value;
  if (!token || secret.length < 32) return null;
  try {
    const user = jwt.verify(token, secret, { algorithms: ["HS256"] });
    if (
      typeof user === "string" ||
      typeof user.userId !== "string" ||
      !user.userId ||
      typeof user.username !== "string" ||
      typeof user.exp !== "number"
    )
      return null;
    return { id: user.userId, username: user.username, expires: user.exp * 1000 };
  } catch {
    return null;
  }
}
