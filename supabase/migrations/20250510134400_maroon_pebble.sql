/*
  # Fix RLS policies for events table

  1. Changes
    - Drop existing policies
    - Create new policies with proper checks for authenticated users
    - Add policy for inserting new events
    - Add policy for viewing own events
    - Add policy for updating own events
    - Add policy for deleting own events

  2. Security
    - Ensure users can only manage their own events
    - Verify auth.uid() matches organizer_id for all operations
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can create their own events" ON events;
DROP POLICY IF EXISTS "Users can view their own events" ON events;
DROP POLICY IF EXISTS "Users can update their own events" ON events;
DROP POLICY IF EXISTS "Users can delete their own events" ON events;

-- Create new policies with proper checks
CREATE POLICY "Users can create their own events"
ON events
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = organizer_id);

CREATE POLICY "Users can view their own events"
ON events
FOR SELECT
TO authenticated
USING (auth.uid() = organizer_id);

CREATE POLICY "Users can update their own events"
ON events
FOR UPDATE
TO authenticated
USING (auth.uid() = organizer_id)
WITH CHECK (auth.uid() = organizer_id);

CREATE POLICY "Users can delete their own events"
ON events
FOR DELETE
TO authenticated
USING (auth.uid() = organizer_id);