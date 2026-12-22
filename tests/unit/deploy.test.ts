import { describe, expect, it } from "vitest";
import { migrationTarget, siteAddress } from "@/lib/deploy";

describe("deploying", () => {
  it("migrates only the live database, by its direct address when there is one", () => {
    expect(migrationTarget({ VERCEL_ENV: "production", DATABASE_URL: "pooled", DATABASE_URL_UNPOOLED: "direct" })).toEqual({ url: "direct" });
    expect(migrationTarget({ VERCEL_ENV: "production", DATABASE_URL: "pooled" })).toEqual({ url: "pooled" });
    expect(migrationTarget({ VERCEL_ENV: "preview", DATABASE_URL: "pooled" })).toHaveProperty("skip");
    expect(migrationTarget({ VERCEL_ENV: "production" })).toHaveProperty("skip");
  });

  it("finds the public address", () => {
    expect(siteAddress({ SITE_URL: "https://school.ng/", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" })).toBe("https://school.ng");
    expect(siteAddress({ VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" })).toBe("https://x.vercel.app");
    expect(siteAddress({})).toBe("http://localhost:3000");
  });
});
