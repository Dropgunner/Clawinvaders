import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, bigint } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Player profiles with ELO rating and stats
export const players = mysqlTable("players", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  odisplayName: varchar("displayName", { length: 100 }),
  odisplayUserId: int("userId"),
  elo: int("elo").default(1200).notNull(),
  wins: int("wins").default(0).notNull(),
  losses: int("losses").default(0).notNull(),
  draws: int("draws").default(0).notNull(),
  gamesPlayed: int("gamesPlayed").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Player = typeof players.$inferSelect;
export type InsertPlayer = typeof players.$inferInsert;

// Games table with full state
export const games = mysqlTable("games", {
  id: int("id").autoincrement().primaryKey(),
  gameCode: varchar("gameCode", { length: 12 }).notNull().unique(),
  whitePlayerId: int("whitePlayerId"),
  blackPlayerId: int("blackPlayerId"),
  whitePlayerName: varchar("whitePlayerName", { length: 100 }),
  blackPlayerName: varchar("blackPlayerName", { length: 100 }),
  status: mysqlEnum("status", ["waiting", "active", "completed", "abandoned"]).default("waiting").notNull(),
  result: mysqlEnum("result", ["white", "black", "draw", "none"]).default("none").notNull(),
  fen: text("fen"),
  pgn: text("pgn"),
  moveHistory: json("moveHistory").$type<string[]>(),
  winnerId: int("winnerId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type Game = typeof games.$inferSelect;
export type InsertGame = typeof games.$inferInsert;

// Individual moves for replay
export const moves = mysqlTable("moves", {
  id: int("id").autoincrement().primaryKey(),
  gameId: int("gameId").notNull(),
  moveNumber: int("moveNumber").notNull(),
  from: varchar("fromSquare", { length: 4 }).notNull(),
  to: varchar("toSquare", { length: 4 }).notNull(),
  san: varchar("san", { length: 10 }).notNull(),
  fen: text("fen").notNull(),
  playerId: int("playerId"),
  color: mysqlEnum("color", ["w", "b"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Move = typeof moves.$inferSelect;
export type InsertMove = typeof moves.$inferInsert;
