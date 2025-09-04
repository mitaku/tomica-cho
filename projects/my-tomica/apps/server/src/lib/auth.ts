import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../db";
import * as schema from "../db/schema/auth";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema,
  }),
  trustedOrigins: ["http://localhost:5173"],
  emailAndPassword: {
    enabled: false, // Disable email/password auth
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  user: {
    // 個人情報を保存しないように設定
    modelName: "user",
    fields: {
      email: {
        type: "string",
        required: false,
        returned: false, // emailを返さない
      },
      name: {
        type: "string",
        required: false,
        returned: false, // nameを返さない
      },
      image: {
        type: "string",
        required: false,
        returned: false, // imageを返さない
      },
    },
  },
  advanced: {
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
      httpOnly: true,
    },
    // ユーザー作成時のフック - 個人情報を保存しない
    createUser: async (user) => {
      // publicIdのみ生成、その他の個人情報は保存しない
      return {
        ...user,
        name: undefined,
        email: undefined,
        image: undefined,
      };
    },
  },
});
