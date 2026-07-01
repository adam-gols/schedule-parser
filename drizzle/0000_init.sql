CREATE TABLE `sheet_sources` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`spreadsheet_id` text NOT NULL,
	`sheet_name` text DEFAULT 'Sheet1' NOT NULL,
	`created_at` text NOT NULL
);
