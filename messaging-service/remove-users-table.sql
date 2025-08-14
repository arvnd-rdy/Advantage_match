
-- Script to remove messaging service users table (since we're using main backend's users table)
-- Run this in SQL Server Management Studio or your database client

-- First, drop foreign key constraints that reference the users table
IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK__conversat__parti__02084FDA')
    ALTER TABLE conversations DROP CONSTRAINT FK__conversat__parti__02084FDA;

IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK__conversat__parti__02FC7413')
    ALTER TABLE conversations DROP CONSTRAINT FK__conversat__parti__02FC7413;

-- Drop the messaging service users table (optional - you can keep it for backup)
-- DROP TABLE IF EXISTS users;

PRINT 'Foreign key constraints removed successfully!';
PRINT 'Messaging service will now use the main backend users table.';
