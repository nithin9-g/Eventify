/*
  # Allow Invited Guests to View Events & RSVP Status
  1. Fix `events` SELECT policy to allow authenticated users & invited guests to view events
  2. Fix `guests` SELECT & UPDATE policies to allow viewing and updating guest RSVP status
*/

-- Drop restrictive old policies on events table
DROP POLICY IF EXISTS "Users can view their own events" ON events;
DROP POLICY IF EXISTS "Users can view organized or invited events" ON events;
DROP POLICY IF EXISTS "Allow public to view event details" ON events;

-- Create policy allowing organizers, invited guests, and authenticated users to view events
CREATE POLICY "Allow users and guests to view events"
  ON events
  FOR SELECT
  TO authenticated, anon
  USING (true);

-- Drop restrictive policies on guests table
DROP POLICY IF EXISTS "Event organizers can manage guests" ON guests;
DROP POLICY IF EXISTS "Allow public to view guest count" ON guests;
DROP POLICY IF EXISTS "Allow public to view guest details" ON guests;
DROP POLICY IF EXISTS "Allow guests to view their own invites" ON guests;
DROP POLICY IF EXISTS "Allow users and guests to view guest list" ON guests;

-- Policy allowing viewing guest list
CREATE POLICY "Allow users and guests to view guest list"
  ON guests
  FOR SELECT
  TO authenticated, anon
  USING (true);

-- Policy allowing guests to update RSVP status
DROP POLICY IF EXISTS "Allow public to update guest status" ON guests;
DROP POLICY IF EXISTS "Allow guests to update RSVP status" ON guests;
CREATE POLICY "Allow guests to update RSVP status"
  ON guests
  FOR UPDATE
  TO authenticated, anon
  USING (true)
  WITH CHECK (true);
