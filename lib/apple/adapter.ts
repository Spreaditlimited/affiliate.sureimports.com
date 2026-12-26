import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import type { Accounts, Adapter, Account } from "./types";
import { digest, token } from "./policy.mjs";
import { encryptPrivateValue, secureFingerprint } from "@/lib/security/crypto";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { SESSION_COOKIE, AUTH_CONSENT_VERSION } from "@/lib/auth/config";
import { decryptPrivateValue } from "@/lib/security/crypto";
import { reserveAffiliateMembership } from "@/lib/partners/membership";
import { isCountry } from "@/lib/data/countries";
import { validPublicName } from "@/lib/security/publicFormPolicy";
const map = (
  u: {
    id: number;
    emailCiphertext: string;
    passwordHash: string;
    status: string;
  } | null,
): Account | null =>
  u
    ? {
        id: String(u.id),
        email: decryptPrivateValue(u.emailCiphertext),
        password: u.passwordHash,
        active: u.status === "ACTIVE",
      }
    : null;
function accounts(tx: Prisma.TransactionClient): Accounts {
  return {
    rows: <T>(sql: string, values: unknown[] = []) =>
      tx.$queryRawUnsafe<T[]>(sql, ...values),
    execute: (sql, values = []) => tx.$executeRawUnsafe(sql, ...values),
    find: async (email) =>
      map(
        await tx.affiliate_accounts.findUnique({
          where: { emailHash: secureFingerprint(email, "affiliate-email-v1") },
        }),
      ),
    get: async (id) =>
      map(
        await tx.affiliate_accounts.findUnique({ where: { id: Number(id) } }),
      ),
    verify: (u, password) =>
      u.password
        ? verifyPassword(password, u.password)
        : Promise.resolve(false),
    create: async (email, d) => {
      if (!validPublicName(d.firstName, true) || !validPublicName(d.lastName, true))
        throw Error("Enter your name without links or markup.");
      if (!isCountry(d.country)) throw Error("Select a valid country.");
      if (
        d.phone.length < 7 ||
        d.phone.length > 24 ||
        !/^[+()\d\s-]+$/.test(d.phone)
      )
        throw Error("Enter a valid phone number.");
      const u = await tx.affiliate_accounts.create({
        data: {
          pidAffiliate: "aff_" + token().slice(0, 36),
          emailHash: secureFingerprint(email, "affiliate-email-v1"),
          emailCiphertext: encryptPrivateValue(email),
          firstNameCiphertext: encryptPrivateValue(d.firstName),
          lastNameCiphertext: encryptPrivateValue(d.lastName),
          phoneCiphertext: encryptPrivateValue(d.phone),
          country: d.country,
          passwordHash: await hashPassword(token()),
          referralCode: token().slice(0, 10).toUpperCase(),
          status: "ACTIVE",
          emailVerifiedAt: new Date(),
          termsAcceptedAt: new Date(),
          consentVersion: AUTH_CONSENT_VERSION,
        },
      });
      await reserveAffiliateMembership(tx, u.emailHash, u.id);
      return map(u)!;
    },
  };
}
export const adapter: Adapter = {
  ...accounts(prisma),
  namespace: "affiliate",
  origin: "https://affiliate.sureimports.com",
  login: "/sign-in",
  home: "/dashboard",
  brand: "Sure Imports Affiliate",
  terms: "/affiliate-terms",
  transaction: (fn) =>
    prisma.$transaction((tx) => fn(accounts(tx)), { timeout: 15000 }),
  current: async () => {
    const raw = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!raw) return null;
    const row = await prisma.affiliate_sessions.findFirst({
      where: {
        tokenHash: secureFingerprint(raw, "affiliate-session-v1"),
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      include: { affiliate: true },
    });
    const account = map(row?.affiliate || null);
    return row && account?.active
      ? {
          account,
          sessionHash: digest(raw),
          createdAt: row.createdAt.getTime(),
        }
      : null;
  },
  session: async (account, req, _response, _next, rememberMe) => {
    const ip = (
      req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown"
    ).trim();
    const agent = req.headers.get("user-agent");
    await createSession(
      Number(account.id),
      secureFingerprint(ip, "affiliate-request-v1"),
      agent ? secureFingerprint(agent, "affiliate-agent-v1") : undefined,
      rememberMe === true,
    );
    await prisma.affiliate_accounts.update({
      where: { id: Number(account.id) },
      data: { lastLoginAt: new Date() },
    });
  },
};
