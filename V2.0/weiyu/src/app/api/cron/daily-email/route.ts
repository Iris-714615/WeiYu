import { NextResponse } from "next/server";
export function GET() {
  return NextResponse.json({ message: "青少年版不发送定时邮件" }, { status: 410 });
}
export const POST = GET;
