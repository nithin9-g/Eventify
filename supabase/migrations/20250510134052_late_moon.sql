/*
  # Fix Events Table RLS Policies

  1. Changes
    - Remove existing ALL policy that's too restrictive
    - Add separate policies for INSERT, SELECT, UPDATE, and DELETE operations
    
  2. Security
    - Enable RLS (already enabled)
    - Add specific policies for each operation type
    - Ensure users can only:
      - INSERT events where they are the organizer
      - SELECT their own events
      - UPDATE their own events
      - DELETE their own events
*/

-- Drop existing policy
DROP POLICY IF EXISTS "Users can manage their own events" ON events;

-- Create separate policies for each operation
CREATE POLICY "Users can create their own events"
ON events
FOR INSERT
WITH CHECK (auth.uid() = organizer_id);

CREATE POLICY "Users can view their own events"
ON events
FOR SELECT
USING (auth.uid() = organizer_id);

CREATE POLICY "Users can update their own events"
ON events
FOR UPDATE
USING (auth.uid() = organizer_id)
WITH CHECK (auth.uid() = organizer_id);

CREATE POLICY "Users can delete their own events"
ON events
FOR DELETE
USING (auth.uid() = organizer_id);