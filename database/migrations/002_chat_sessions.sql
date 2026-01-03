-- ProJob Shield Database Schema
-- Migration: 002_chat_sessions
-- Description: Chat sessions table for Help Center AI conversations
-- Run this in Supabase SQL Editor

-- ============================================
-- CHAT SESSIONS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Session details
  title TEXT NOT NULL DEFAULT 'New Conversation',
  messages JSONB DEFAULT '[]',
  
  -- Status tracking
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'archived')),
  resolved_at TIMESTAMPTZ,
  
  -- Metadata
  metadata JSONB DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for chat_sessions
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user ON public.chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_status ON public.chat_sessions(status);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_updated ON public.chat_sessions(updated_at DESC);

-- Enable RLS
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for chat_sessions
CREATE POLICY "Users can view own chat sessions" ON public.chat_sessions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create own chat sessions" ON public.chat_sessions
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own chat sessions" ON public.chat_sessions
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete own chat sessions" ON public.chat_sessions
  FOR DELETE USING (user_id = auth.uid());

-- Add updated_at trigger
CREATE TRIGGER update_chat_sessions_updated_at
  BEFORE UPDATE ON public.chat_sessions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Grant access
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_sessions TO authenticated;
