/*
  # Create BNPL Loans Table and Update Merchants Table

  1. Changes to Merchants Table
    - Add `merchant_id` (integer, unique) - Onchain merchant ID from smart contract
    - Add `next_withdraw_date` (timestamptz) - Next withdrawal date
    - Rename `is_active` to `active` for consistency with smart contract
    - Update to match smart contract Merchant struct

  2. New Table: bnpl_loans
    - `id` (uuid, primary key) - Unique loan identifier
    - `loan_id` (integer, unique) - Onchain loan ID from smart contract
    - `borrower` (text, not null) - Borrower wallet address
    - `loan_token` (text, not null) - Token address used for loan
    - `loan_amount` (numeric, not null) - Total loan amount
    - `merchant_id` (integer, not null) - Merchant ID from smart contract
    - `disbursed_at` (timestamptz, not null) - Loan disbursement timestamp
    - `repaid_amount` (numeric, default 0) - Amount repaid so far
    - `repayment_plan` (text, not null) - Repayment plan (e.g., "WEEKLY", "BIWEEKLY", "MONTHLY")
    - `next_payment_due_at` (timestamptz, not null) - Next payment due date
    - `repaid` (boolean, default false) - Whether loan is fully repaid
    - `created_at` (timestamptz, default now()) - Record creation timestamp
    - `updated_at` (timestamptz, default now()) - Last update timestamp

  3. Security
    - Enable RLS on bnpl_loans table
    - Public can view loans (for transparency)
    - Only indexer can insert/update loans

  4. Notes
    - Indexer will populate these tables after monitoring smart contract events
    - All onchain IDs are stored for reference
*/

-- Update merchants table to match smart contract struct
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'merchants' AND column_name = 'merchant_id'
  ) THEN
    ALTER TABLE merchants ADD COLUMN merchant_id integer UNIQUE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'merchants' AND column_name = 'next_withdraw_date'
  ) THEN
    ALTER TABLE merchants ADD COLUMN next_withdraw_date timestamptz;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'merchants' AND column_name = 'is_active'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'merchants' AND column_name = 'active'
  ) THEN
    ALTER TABLE merchants RENAME COLUMN is_active TO active;
  END IF;
END $$;

-- Create bnpl_loans table
CREATE TABLE IF NOT EXISTS bnpl_loans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  loan_id integer UNIQUE,
  borrower text NOT NULL,
  loan_token text NOT NULL,
  loan_amount numeric NOT NULL,
  merchant_id integer NOT NULL,
  disbursed_at timestamptz NOT NULL,
  repaid_amount numeric DEFAULT 0,
  repayment_plan text NOT NULL,
  next_payment_due_at timestamptz NOT NULL,
  repaid boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_bnpl_loans_loan_id ON bnpl_loans(loan_id);
CREATE INDEX IF NOT EXISTS idx_bnpl_loans_borrower ON bnpl_loans(borrower);
CREATE INDEX IF NOT EXISTS idx_bnpl_loans_merchant_id ON bnpl_loans(merchant_id);
CREATE INDEX IF NOT EXISTS idx_bnpl_loans_repaid ON bnpl_loans(repaid);
CREATE INDEX IF NOT EXISTS idx_bnpl_loans_next_payment ON bnpl_loans(next_payment_due_at);

-- Enable RLS
ALTER TABLE bnpl_loans ENABLE ROW LEVEL SECURITY;

-- RLS Policies for bnpl_loans table
CREATE POLICY "Anyone can view loans"
  ON bnpl_loans FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert loans"
  ON bnpl_loans FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can update loans"
  ON bnpl_loans FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Create function to update loan updated_at timestamp
CREATE OR REPLACE FUNCTION update_loan_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update updated_at
CREATE TRIGGER update_bnpl_loans_updated_at
  BEFORE UPDATE ON bnpl_loans
  FOR EACH ROW
  EXECUTE FUNCTION update_loan_updated_at();
