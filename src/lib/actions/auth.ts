"use server";

import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

function hashPassword(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString("hex");
}

function signSession(payload: string) {
  const secret = process.env.APP_AUTH_SECRET || "dev-secret-change-me";
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export async function authWithPassword(formData: FormData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const mode = String(formData.get("mode") || "signin");

  if (!email) {
    return { ok: false, message: "Email is required." };
  }
  if (!password || password.length < 6) {
    return { ok: false, message: "Password must be at least 6 characters." };
  }

  let existingUserResult;
  try {
    existingUserResult = await db.query<{
      id: number;
      email: string;
      password_hash: string;
      password_salt: string;
    }>(
      "select id, email, password_hash, password_salt from app_users where email = $1 limit 1",
      [email.toLowerCase()],
    );
  } catch (error) {
    if (error instanceof Error && error.message.includes('relation "app_users" does not exist')) {
      return { ok: false, message: "Database not initialized. Run: psql \"$DATABASE_URL\" -f db/schema.sql" };
    }
    return { ok: false, message: "Database query failed." };
  }
  const existingUser = existingUserResult.rows[0];

  let userId = existingUser?.id as number | undefined;
  if (mode === "signup") {
    if (existingUser) {
      return { ok: false, message: "Account already exists. Please sign in." };
    }
    const salt = randomBytes(16).toString("hex");
    const passwordHash = hashPassword(password, salt);
    const created = await db.query<{ id: number }>(
      "insert into app_users (email, password_hash, password_salt) values ($1, $2, $3) returning id",
      [email.toLowerCase(), passwordHash, salt],
    );
    userId = created.rows[0]?.id;
  } else {
    if (!existingUser) {
      return { ok: false, message: "Account not found. Please sign up first." };
    }
    const expected = hashPassword(password, existingUser.password_salt);
    const valid = timingSafeEqual(
      Buffer.from(expected, "hex"),
      Buffer.from(existingUser.password_hash, "hex"),
    );
    if (!valid) {
      return { ok: false, message: "Invalid email or password." };
    }
  }

  if (!userId) {
    return { ok: false, message: "Unable to sign in." };
  }

  const value = `${userId}:${signSession(String(userId))}`;
  const cookieStore = await cookies();
  cookieStore.set("app_session", value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  revalidatePath("/");
  return { ok: true, message: mode === "signup" ? "Account created and signed in." : "Signed in successfully." };
}

export async function signOut() {
  const cookieStore = await cookies();
  cookieStore.delete("app_session");
  redirect("/");
}
