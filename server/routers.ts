import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { nanoid } from "nanoid";
import QRCode from "qrcode";
import {
  getOrCreatePlayer,
  getPlayerByName,
  getPlayerById,
  createGame,
  getGameByCode,
  joinGame,
  getLeaderboard,
  searchPlayers,
  getRecentGames,
  getPlayerGames,
  getGameMoves,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  player: router({
    register: publicProcedure
      .input(z.object({ name: z.string().min(2).max(50) }))
      .mutation(async ({ input }) => {
        const player = await getOrCreatePlayer(input.name);
        return player;
      }),

    getByName: publicProcedure
      .input(z.object({ name: z.string() }))
      .query(async ({ input }) => {
        return getPlayerByName(input.name);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getPlayerById(input.id);
      }),

    search: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return searchPlayers(input.query);
      }),

    games: publicProcedure
      .input(z.object({ playerId: z.number() }))
      .query(async ({ input }) => {
        return getPlayerGames(input.playerId);
      }),
  }),

  game: router({
    create: publicProcedure
      .input(z.object({
        playerName: z.string().min(2).max(50),
        origin: z.string(),
      }))
      .mutation(async ({ input }) => {
        const player = await getOrCreatePlayer(input.playerName);
        const gameCode = nanoid(8);
        const game = await createGame({
          gameCode,
          whitePlayerId: player.id,
          whitePlayerName: player.name,
        });
        const gameUrl = `${input.origin}/play/${gameCode}`;
        const qrCodeDataUrl = await QRCode.toDataURL(gameUrl, {
          width: 256,
          margin: 2,
          color: { dark: "#1a1a2e", light: "#ffffff" },
        });
        return {
          game,
          player,
          gameUrl,
          qrCode: qrCodeDataUrl,
        };
      }),

    join: publicProcedure
      .input(z.object({
        gameCode: z.string(),
        playerName: z.string().min(2).max(50),
      }))
      .mutation(async ({ input }) => {
        const game = await getGameByCode(input.gameCode);
        if (!game) throw new Error("Game not found");
        if (game.status !== "waiting") throw new Error("Game is not available to join");
        if (game.whitePlayerName === input.playerName) throw new Error("Cannot play against yourself with the same name");

        const player = await getOrCreatePlayer(input.playerName);
        await joinGame(input.gameCode, player.id, player.name);
        const updatedGame = await getGameByCode(input.gameCode);
        return { game: updatedGame, player };
      }),

    getByCode: publicProcedure
      .input(z.object({ gameCode: z.string() }))
      .query(async ({ input }) => {
        return getGameByCode(input.gameCode);
      }),

    getMoves: publicProcedure
      .input(z.object({ gameId: z.number() }))
      .query(async ({ input }) => {
        return getGameMoves(input.gameId);
      }),

    getQrCode: publicProcedure
      .input(z.object({ url: z.string() }))
      .mutation(async ({ input }) => {
        const qrCodeDataUrl = await QRCode.toDataURL(input.url, {
          width: 256,
          margin: 2,
          color: { dark: "#1a1a2e", light: "#ffffff" },
        });
        return { qrCode: qrCodeDataUrl };
      }),

    recent: publicProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return getRecentGames(input?.limit || 20);
      }),
  }),

  leaderboard: router({
    get: publicProcedure
      .input(z.object({
        limit: z.number().optional(),
        offset: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return getLeaderboard(input?.limit || 50, input?.offset || 0);
      }),

    search: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return searchPlayers(input.query);
      }),
  }),
});

export type AppRouter = typeof appRouter;
