import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

export function registerOAuthRoutes(app: Express) {
  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");

    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);

      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }

      // Check for referral code in query params
      const referralCode = getQueryParam(req, "ref");
      let referrerId: number | null = null;
      
      if (referralCode) {
        const dbReferrals = await import("../db-referrals");
        referrerId = await dbReferrals.getUserByReferralCode(referralCode);
      }
      
      const userData = await db.upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: new Date(),
        ...(referrerId && { referredBy: referrerId }),
      });
      
      // Handle referral rewards for new users
      if (userData.isNewUser && referrerId) {
        try {
          const dbReferrals = await import("../db-referrals");
          const dbLoyalty = await import("../db-loyalty");
          
          // Create referral record
          await dbReferrals.createReferral({
            referrerId: referrerId,
            referredUserId: userData.userId,
          });
          
          // Award 100 points to referrer
          await dbLoyalty.addLoyaltyPoints({
            userId: referrerId,
            points: 100,
            source: "referral",
            referenceId: userData.userId,
            description: `إحالة صديق جديد`,
          });
          
          // Award 50 welcome points to new user
          await dbLoyalty.addLoyaltyPoints({
            userId: userData.userId,
            points: 50,
            source: "welcome",
            referenceId: 0,
            description: `مكافأة ترحيبية`,
          });
          
          // Send notifications
          await db.createNotification({
            userId: referrerId,
            title: "مبروك! تم قبول إحالتك",
            message: `تم إضافة 100 نقطة إلى حسابك لإحالة صديق جديد`,
            type: "loyalty",
          });
          
          await db.createNotification({
            userId: userData.userId,
            title: "مرحباً بك في المحفل!",
            message: `تم إضافة 50 نقطة ترحيبية إلى حسابك`,
            type: "loyalty",
          });
        } catch (error) {
          console.error("[Referral] Failed to process referral rewards:", error);
        }
      }

      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });
}
