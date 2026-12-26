import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { sendDailyLoveLetterToAll } from "@/lib/email";

const prisma = new PrismaClient();
const CRON_SECRET = process.env.CRON_SECRET;

function verifyAuthorization(request: NextRequest): boolean {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }
  const token = authHeader.split(" ")[1];
  return token === CRON_SECRET;
}

export async function GET(request: NextRequest) {
  if (!verifyAuthorization(request)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  try {
    const users = await prisma.user.findMany({ select: { email: true, username: true } });
    if (users.length === 0) {
      return NextResponse.json({ success: true, message: "No users", sent: 0, failed: 0 });
    }
    const result = await sendDailyLoveLetterToAll(users);
    return NextResponse.json({ success: true, message: "Daily love letters sent", sent: result.sent, failed: result.failed, totalUsers: users.length });
  } catch (error) {
    console.error("Cron job error:", error);
    return NextResponse.json({ success: false, message: "Internal error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  return GET(request);
}
