CREATE TABLE `games` (
	`id` int AUTO_INCREMENT NOT NULL,
	`gameCode` varchar(12) NOT NULL,
	`whitePlayerId` int,
	`blackPlayerId` int,
	`whitePlayerName` varchar(100),
	`blackPlayerName` varchar(100),
	`status` enum('waiting','active','completed','abandoned') NOT NULL DEFAULT 'waiting',
	`result` enum('white','black','draw','none') NOT NULL DEFAULT 'none',
	`fen` text,
	`pgn` text,
	`moveHistory` json,
	`winnerId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`completedAt` timestamp,
	CONSTRAINT `games_id` PRIMARY KEY(`id`),
	CONSTRAINT `games_gameCode_unique` UNIQUE(`gameCode`)
);
--> statement-breakpoint
CREATE TABLE `moves` (
	`id` int AUTO_INCREMENT NOT NULL,
	`gameId` int NOT NULL,
	`moveNumber` int NOT NULL,
	`fromSquare` varchar(4) NOT NULL,
	`toSquare` varchar(4) NOT NULL,
	`san` varchar(10) NOT NULL,
	`fen` text NOT NULL,
	`playerId` int,
	`color` enum('w','b') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `moves_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `players` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`displayName` varchar(100),
	`userId` int,
	`elo` int NOT NULL DEFAULT 1200,
	`wins` int NOT NULL DEFAULT 0,
	`losses` int NOT NULL DEFAULT 0,
	`draws` int NOT NULL DEFAULT 0,
	`gamesPlayed` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `players_id` PRIMARY KEY(`id`)
);
