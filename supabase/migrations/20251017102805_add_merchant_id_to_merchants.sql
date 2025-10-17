/*
  # Add merchant_id to merchants table

  1. Changes
    - Add `merchant_id` column (integer) - Onchain merchant ID from smart contract
    - This links the database record to the onchain merchant registration

  2. Notes
    - merchant_id is optional initially for backward compatibility
    - Future merchants must have a merchant_id from onchain registration
*/

-- Add merchant_id column to merchants table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'merchants' AND column_name = 'merchant_id'
  ) THEN
    ALTER TABLE merchants ADD COLUMN merchant_id integer;
  END IF;
END $$;
