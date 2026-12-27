export type RuntimeMode = "development" | "test" | "production";

export type RuntimeConfigStatus = {
  ok: boolean;
  mode: RuntimeMode;
  missing: string[];
  invalid: string[];
  warnings: string[];
  checks: {
    databaseConfigured: boolean;
    jwtConfigured: boolean;
    turnstileConfigured: boolean;
    appUrlConfigured: boolean;
  };
};

const isPlaceholder = (value: string | undefined, placeholders: string[]) =>
  !value || placeholders.includes(value.trim());

const modeOf = (value: string | undefined): RuntimeMode =>
  value === "production" || value === "test" ? value : "development";

export function inspectRuntimeConfig(env: Record<string, string | undefined> = process.env): RuntimeConfigStatus {
  const mode = modeOf(env.NODE_ENV);
  const production = mode === "production";
  const databaseConfigured = !isPlaceholder(env.DATABASE_URL, ["", "postgresql://user:password@localhost:5432/weiyu"]);
  const jwtConfigured = !isPlaceholder(env.JWT_SECRET, ["", "replace-me", "your-secret-key"]) && (env.JWT_SECRET?.length ?? 0) >= 32;
  const turnstileSite = !isPlaceholder(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY, [""]);
  const turnstileSecret = !isPlaceholder(env.TURNSTILE_SECRET_KEY, [""]);
  const turnstileConfigured = turnstileSite && turnstileSecret;
  const appUrlConfigured = !isPlaceholder(env.NEXT_PUBLIC_APP_URL, [""]);
  const missing: string[] = [];
  const invalid: string[] = [];
  const warnings: string[] = [];

  if (production && !databaseConfigured) missing.push("DATABASE_URL");
  if (production && !jwtConfigured) missing.push("JWT_SECRET");
  if (turnstileSite !== turnstileSecret) invalid.push("TURNSTILE_SECRET_KEY/NEXT_PUBLIC_TURNSTILE_SITE_KEY");
  if (production && appUrlConfigured) {
    try {
      const url = new URL(env.NEXT_PUBLIC_APP_URL as string);
      if (url.protocol !== "https:") invalid.push("NEXT_PUBLIC_APP_URL");
    } catch {
      invalid.push("NEXT_PUBLIC_APP_URL");
    }
  }
  if (production && !turnstileConfigured) warnings.push("生产注册未启用 Turnstile");
  if (!production && !databaseConfigured) warnings.push("当前环境使用游客模式，未配置数据库");

  return {
    ok: missing.length === 0 && invalid.length === 0,
    mode,
    missing,
    invalid,
    warnings,
    checks: { databaseConfigured, jwtConfigured, turnstileConfigured, appUrlConfigured },
  };
}
