ALTER TABLE `invoices` ADD `document_type` text DEFAULT 'quotation' NOT NULL;--> statement-breakpoint
ALTER TABLE `invoices` ADD `client_address` text;--> statement-breakpoint
ALTER TABLE `invoices` ADD `customer_id` text;--> statement-breakpoint
ALTER TABLE `invoices` ADD `training_title` text;--> statement-breakpoint
ALTER TABLE `invoices` ADD `training_duration` text;--> statement-breakpoint
ALTER TABLE `invoices` ADD `unit_cost_cents` integer;--> statement-breakpoint
ALTER TABLE `invoices` ADD `quantity` integer;