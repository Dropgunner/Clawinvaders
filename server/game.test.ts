import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { calculateElo } from "./db";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("ELO calculation", () => {
  it("returns positive change for a win against equal opponent", () => {
    const change = calculateElo(1200, 1200, "win");
    expect(change).toBeGreaterThan(0);
    expect(change).toBe(16); // K=32, expected=0.5, actual=1, change=32*(1-0.5)=16
  });

  it("returns negative change for a loss against equal opponent", () => {
    const change = calculateElo(1200, 1200, "loss");
    expect(change).toBeLessThan(0);
    expect(change).toBe(-16);
  });

  it("returns zero change for a draw against equal opponent", () => {
    const change = calculateElo(1200, 1200, "draw");
    expect(change).toBe(0);
  });

  it("returns larger gain for beating a stronger opponent", () => {
    const changeVsStronger = calculateElo(1200, 1600, "win");
    const changeVsEqual = calculateElo(1200, 1200, "win");
    expect(changeVsStronger).toBeGreaterThan(changeVsEqual);
  });

  it("returns smaller loss for losing to a stronger opponent", () => {
    const lossVsStronger = calculateElo(1200, 1600, "loss");
    const lossVsEqual = calculateElo(1200, 1200, "loss");
    expect(Math.abs(lossVsStronger)).toBeLessThan(Math.abs(lossVsEqual));
  });

  it("handles extreme rating differences", () => {
    const change = calculateElo(800, 2400, "win");
    expect(change).toBeGreaterThan(28); // Should be close to 32
  });
});

describe("game router validation", () => {
  it("rejects game creation with empty name", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.game.create({ playerName: "", origin: "http://localhost:3000" })
    ).rejects.toThrow();
  });

  it("rejects game creation with name too short", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.game.create({ playerName: "A", origin: "http://localhost:3000" })
    ).rejects.toThrow();
  });

  it("rejects player registration with empty name", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.player.register({ name: "" })
    ).rejects.toThrow();
  });

  it("rejects join with empty game code", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.game.join({ gameCode: "", playerName: "TestPlayer" })
    ).rejects.toThrow();
  });
});

describe("leaderboard router", () => {
  it("returns an array from leaderboard query", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.leaderboard.get({});
    expect(Array.isArray(result)).toBe(true);
  });

  it("returns an array from search query", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.leaderboard.search({ query: "test" });
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("game recent query", () => {
  it("returns an array of recent games", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.game.recent({});
    expect(Array.isArray(result)).toBe(true);
  });
});
