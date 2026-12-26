import bcrypt from "bcryptjs";
import { sign, verify } from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export interface User {
  id: string;
  username: string;
  email: string;
  nickname: string | null;
}

export interface TokenPayload {
  userId: string;
  username: string;
  email: string;
}

const JWT_SECRET = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "";
const JWT_EXPIRES_IN = "7d";

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(userId: string, username: string, email: string): string {
  if (JWT_SECRET.length < 32) throw new Error("Missing signing secret");
  const payload: TokenPayload = { userId, username, email };
  return sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function decodeToken(token: string): TokenPayload | null {
  try {
    if (JWT_SECRET.length < 32) return null;
    return verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export async function findUserByUsername(username: string): Promise<User | null> {
  const user = await prisma.user.findUnique({
    where: { username },
    select: { id: true, username: true, email: true, nickname: true },
  });
  return user || null;
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, username: true, email: true, nickname: true },
  });
  return user || null;
}

export async function findUserById(userId: string): Promise<User | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, username: true, email: true, nickname: true },
  });
  return user || null;
}

export async function createUser(username: string, email: string, password: string): Promise<User> {
  const passwordHash = await hashPassword(password);
  return prisma.user.create({
    data: {
      username,
      email,
      passwordHash,
    },
    select: { id: true, username: true, email: true, nickname: true },
  });
}

export async function validateCredentials(username: string, password: string): Promise<User | null> {
  const user = await prisma.user.findUnique({
    where: { username },
    select: { id: true, username: true, email: true, nickname: true, passwordHash: true },
  });
  
  if (!user) return null;
  
  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) return null;
  
  return { id: user.id, username: user.username, email: user.email, nickname: user.nickname };
}
