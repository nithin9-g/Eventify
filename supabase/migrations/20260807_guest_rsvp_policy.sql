/*
  # Allow public/guest access to RSVP
  1. Add SELECT policy for anon users to view guest details for RSVP page
  2. Add UPDATE policy for anon users to update guest RSVP status
*/

DROP POLICY IF EXISTS "Allow public to view guest details" ON guests;
CREATE POLICY "Allow public to view guest details"
  ON guests
  FOR SELECT
  TO anon
  USING (true);

DROP POLICY IF EXISTS "Allow public to update guest status" ON guests;
CREATE POLICY "Allow public to update guest status"
  ON guests
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);
