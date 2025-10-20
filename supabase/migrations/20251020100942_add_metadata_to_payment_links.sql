/*
  # Add metadata column to payment_links table

  1. Changes
    - Add `metadata` column (jsonb) to `payment_links` table
    - Allows storing custom data with payment links
    - Column is nullable for backwards compatibility
  
  2. Notes
    - Metadata can store any JSON data (product IDs, customer info, etc.)
    - Uses JSONB for efficient querying
*/

ALTER TABLE payment_links 
ADD COLUMN IF NOT EXISTS metadata jsonb DEFAULT NULL;