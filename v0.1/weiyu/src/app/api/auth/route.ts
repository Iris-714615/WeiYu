﻿﻿﻿import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendWelcomeEmail } from "@/lib/email";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.NEXTAUTH_SECRET || "weiyu-secret-key";
const JWT_EXPIRES_IN = "7d";
const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY;

async function verifyTurnstileToken(token: string): Promise<boolean> {
  if (!TURNSTILE_SECRET_KEY) {
    console.warn("Turnstile secret key not configured");
    return false;
  }

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          secret: TURNSTILE_SECRET_KEY,
          response: token,
        }),
      }
    );

    const data = await response.json();
    return data.success === true;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  const { action, username, email, password, turnstileToken } = await request.json();

  try {
    if (action === "register") {
      if (!turnstileToken) {
        return NextResponse.json(
          { success: false, message: "请完成人机验证" },
          { status: 400 }
        );
      }

      const isVerified = await verifyTurnstileToken(turnstileToken);
      if (!isVerified) {
        return NextResponse.json(
          { success: false, message: "人机验证失败，请重试" },
          { status: 400 }
        );
      }

      const existingUser = await prisma.user.findFirst({
        where: { OR: [{ username }, { email }] },
      });

      if (existingUser) {
        return NextResponse.json(
          { success: false, message: "用户名或邮箱已存在" },
          { status: 400 }
        );
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const user = await prisma.user.create({
        data: { username, email, passwordHash },
        select: { id: true, username: true, email: true, nickname: true },
      });

      const token = jwt.sign(
        { userId: user.id, username: user.username, email: user.email },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      const response = NextResponse.json({
        success: true,
        message: "注册成功",
        user,
        token,
      });
      response.cookies.set("auth_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60,
        path: "/",
      });

      setTimeout(async () => {
        try {
          await sendWelcomeEmail(user.email, user.username);
        } catch (emailError) {
          console.error("Failed to send welcome email:", emailError);
        }
      }, 0);

      return response;
    } else if (action === "login") {
      const user = await prisma.user.findUnique({
        where: { username },
        select: { id: true, username: true, email: true, nickname: true, passwordHash: true },
      });

      if (!user) {
        return NextResponse.json(
          { success: false, message: "用户名或密码错误" },
          { status: 400 }
        );
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        return NextResponse.json(
          { success: false, message: "用户名或密码错误" },
          { status: 400 }
        );
      }

      const loginToken = jwt.sign(
        { userId: user.id, username: user.username, email: user.email },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      const loginResponse = NextResponse.json({
        success: true,
        message: "登录成功",
        user: { id: user.id, username: user.username, email: user.email, nickname: user.nickname },
        token: loginToken,
      });
      loginResponse.cookies.set("auth_token", loginToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60,
        path: "/",
      });

      return loginResponse;
    } else if (action === "logout") {
      const logoutResponse = NextResponse.json({ success: true, message: "退出成功" });
      logoutResponse.cookies.set("auth_token", "", { expires: new Date(0), path: "/" });
      return logoutResponse;
    }

    return NextResponse.json({ success: false, message: "无效的操作" }, { status: 400 });
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json({ success: false, message: "服务器内部错误" }, { status: 500 });
  }
}