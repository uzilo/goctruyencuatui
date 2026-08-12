CREATE TABLE `reader_bookmarks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`bookId` varchar(128) NOT NULL,
	`chapterNumber` int NOT NULL,
	`chapterTitle` varchar(512) NOT NULL,
	`bookTitle` varchar(512) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `reader_bookmarks_id` PRIMARY KEY(`id`),
	CONSTRAINT `reader_bookmarks_user_chapter_unique` UNIQUE(`userId`,`bookId`,`chapterNumber`)
);
--> statement-breakpoint
CREATE TABLE `reader_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`theme` enum('paper','sepia','night') NOT NULL DEFAULT 'paper',
	`fontScale` varchar(12) NOT NULL DEFAULT '1',
	`lineHeight` varchar(12) NOT NULL DEFAULT '1.9',
	`letterSpacing` varchar(12) NOT NULL DEFAULT '0',
	`showOriginal` boolean NOT NULL DEFAULT true,
	`learnedWpm` int NOT NULL DEFAULT 200,
	`paceSamples` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reader_preferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `reader_preferences_user_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `reading_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`bookId` varchar(128) NOT NULL,
	`chapterNumber` int NOT NULL,
	`scrollTop` int NOT NULL DEFAULT 0,
	`progressPercent` int NOT NULL DEFAULT 0,
	`lastReadAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reading_progress_id` PRIMARY KEY(`id`),
	CONSTRAINT `reading_progress_user_book_unique` UNIQUE(`userId`,`bookId`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`)
);
--> statement-breakpoint
CREATE INDEX `reader_bookmarks_user_created_idx` ON `reader_bookmarks` (`userId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `reading_progress_user_updated_idx` ON `reading_progress` (`userId`,`updatedAt`);