import { eq, desc, and, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, players, games, moves, type InsertPlayer, type InsertGame, type InsertMove, type Player, type Game } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }
    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }
    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Player Helpers ───

export async function createPlayer(data: { name: string; displayName?: string; userId?: number }): Promise<Player> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(players).values({
    name: data.name,
    odisplayName: data.displayName || data.name,
    odisplayUserId: data.userId,
  });
  const inserted = await db.select().from(players).where(eq(players.id, Number(result[0].insertId))).limit(1);
  return inserted[0];
}

export async function getPlayerByName(name: string): Promise<Player | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(players).where(eq(players.name, name)).limit(1);
  return result[0];
}

export async function getPlayerById(id: number): Promise<Player | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(players).where(eq(players.id, id)).limit(1);
  return result[0];
}

export async function getOrCreatePlayer(name: string, userId?: number): Promise<Player> {
  let player = await getPlayerByName(name);
  if (!player) {
    player = await createPlayer({ name, userId });
  }
  return player;
}

export async function updatePlayerStats(playerId: number, result: "win" | "loss" | "draw", eloChange: number) {
  const db = await getDb();
  if (!db) return;
  const updates: Record<string, unknown> = {
    gamesPlayed: sql`${players.gamesPlayed} + 1`,
    elo: sql`${players.elo} + ${eloChange}`,
  };
  if (result === "win") updates.wins = sql`${players.wins} + 1`;
  else if (result === "loss") updates.losses = sql`${players.losses} + 1`;
  else updates.draws = sql`${players.draws} + 1`;
  await db.update(players).set(updates).where(eq(players.id, playerId));
}

export async function getLeaderboard(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(players)
    .where(sql`${players.gamesPlayed} > 0`)
    .orderBy(desc(players.elo))
    .limit(limit)
    .offset(offset);
}

export async function searchPlayers(query: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(players)
    .where(sql`${players.name} LIKE ${`%${query}%`}`)
    .orderBy(desc(players.elo))
    .limit(20);
}

// ─── Game Helpers ───

export async function createGame(data: { gameCode: string; whitePlayerId: number; whitePlayerName: string }): Promise<Game> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const startFen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  await db.insert(games).values({
    gameCode: data.gameCode,
    whitePlayerId: data.whitePlayerId,
    whitePlayerName: data.whitePlayerName,
    status: "waiting",
    fen: startFen,
    moveHistory: [],
  });
  const result = await db.select().from(games).where(eq(games.gameCode, data.gameCode)).limit(1);
  return result[0];
}

export async function getGameByCode(code: string): Promise<Game | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(games).where(eq(games.gameCode, code)).limit(1);
  return result[0];
}

export async function getGameById(id: number): Promise<Game | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(games).where(eq(games.id, id)).limit(1);
  return result[0];
}

export async function joinGame(gameCode: string, blackPlayerId: number, blackPlayerName: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(games).set({
    blackPlayerId,
    blackPlayerName,
    status: "active",
  }).where(eq(games.gameCode, gameCode));
}

export async function updateGameState(gameCode: string, fen: string, moveHistoryArr: string[]) {
  const db = await getDb();
  if (!db) return;
  await db.update(games).set({
    fen,
    moveHistory: moveHistoryArr,
  }).where(eq(games.gameCode, gameCode));
}

export async function completeGame(gameCode: string, result: "white" | "black" | "draw", winnerId: number | null, pgn: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(games).set({
    status: "completed",
    result,
    winnerId,
    pgn,
    completedAt: new Date(),
  }).where(eq(games.gameCode, gameCode));
}

export async function getRecentGames(limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(games)
    .where(eq(games.status, "completed"))
    .orderBy(desc(games.completedAt))
    .limit(limit);
}

export async function getPlayerGames(playerId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(games)
    .where(
      and(
        eq(games.status, "completed"),
        or(
          eq(games.whitePlayerId, playerId),
          eq(games.blackPlayerId, playerId)
        )
      )
    )
    .orderBy(desc(games.completedAt))
    .limit(limit);
}

// ─── Move Helpers ───

export async function recordMove(data: InsertMove) {
  const db = await getDb();
  if (!db) return;
  await db.insert(moves).values(data);
}

export async function getGameMoves(gameId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(moves)
    .where(eq(moves.gameId, gameId))
    .orderBy(moves.moveNumber);
}

// ─── ELO Calculation ───

export function calculateElo(playerElo: number, opponentElo: number, result: "win" | "loss" | "draw"): number {
  const K = 32;
  const expected = 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
  const actual = result === "win" ? 1 : result === "draw" ? 0.5 : 0;
  return Math.round(K * (actual - expected));
}
