/**
 * Helper functions for database operations using Supabase SDK
 * Replaces Prisma for operations that don't work with direct PostgreSQL connection
 */

import { createServerClient } from './supabase';
import { randomBytes } from 'crypto';

// Helper to generate CUID-like ID
function generateId(): string {
  // Generate a 25-character ID similar to CUID
  const timestamp = Date.now().toString(36);
  const random = randomBytes(12).toString('base64url').replace(/[^a-z0-9]/gi, '').substring(0, 12);
  return `${timestamp}${random}`.substring(0, 25);
}

export interface Campaign {
  id: string;
  name: string;
  industry: string;
  audience: string;
  tone: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Headline {
  id: string;
  text: string;
  campaignId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Image {
  id: string;
  imageUrl: string;
  prompt: string;
  campaignId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Creative {
  id: string;
  headlineId: string;
  imageId: string;
  campaignId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// Campaign operations
export async function createCampaign(data: {
  name: string;
  industry: string;
  audience: string;
  tone: string;
  description?: string | null;
}): Promise<Campaign> {
  const supabase = createServerClient();
  const now = new Date().toISOString();
  
  const campaign: Campaign = {
    id: generateId(),
    name: data.name,
    industry: data.industry,
    audience: data.audience,
    tone: data.tone,
    description: data.description || null,
    createdAt: now,
    updatedAt: now,
  };

  const { data: inserted, error } = await supabase
    .from('Campaign')
    .insert(campaign)
    .select()
    .single();

  if (error) throw error;
  return inserted;
}

export async function getCampaign(id: string): Promise<Campaign | null> {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('Campaign')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

export async function getAllCampaigns(): Promise<Campaign[]> {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('Campaign')
    .select('*')
    .order('createdAt', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function deleteCampaign(id: string): Promise<void> {
  const supabase = createServerClient();
  
  // Delete campaign (CASCADE will automatically delete related headlines, images, and creatives)
  const { error } = await supabase
    .from('Campaign')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

// Headline operations
export async function createHeadline(data: {
  text: string;
  campaignId: string;
}): Promise<Headline> {
  const supabase = createServerClient();
  const now = new Date().toISOString();
  
  const headline: Headline = {
    id: generateId(),
    text: data.text,
    campaignId: data.campaignId,
    status: 'active',
    createdAt: now,
    updatedAt: now,
  };

  const { data: inserted, error } = await supabase
    .from('Headline')
    .insert(headline)
    .select()
    .single();

  if (error) throw error;
  return inserted;
}

export async function getHeadline(id: string): Promise<Headline | null> {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('Headline')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

export async function getHeadlinesByCampaign(campaignId: string): Promise<Headline[]> {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('Headline')
    .select('*')
    .eq('campaignId', campaignId)
    .eq('status', 'active')
    .order('createdAt', { ascending: false });

  if (error) throw error;
  return data || [];
}

// Image operations
export async function createImage(data: {
  imageUrl: string;
  prompt: string;
  campaignId: string;
}): Promise<Image> {
  const supabase = createServerClient();
  const now = new Date().toISOString();
  
  const image: Image = {
    id: generateId(),
    imageUrl: data.imageUrl,
    prompt: data.prompt,
    campaignId: data.campaignId,
    status: 'active',
    createdAt: now,
    updatedAt: now,
  };

  const { data: inserted, error } = await supabase
    .from('Image')
    .insert(image)
    .select()
    .single();

  if (error) throw error;
  return inserted;
}

export async function getImage(id: string): Promise<Image | null> {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('Image')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

export async function getImagesByCampaign(campaignId: string): Promise<Image[]> {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('Image')
    .select('*')
    .eq('campaignId', campaignId)
    .eq('status', 'active')
    .order('createdAt', { ascending: false });

  if (error) throw error;
  return data || [];
}

// Creative operations
export async function createCreative(data: {
  headlineId: string;
  imageId: string;
  campaignId: string;
}): Promise<Creative> {
  const supabase = createServerClient();
  const now = new Date().toISOString();
  
  const creative: Creative = {
    id: generateId(),
    headlineId: data.headlineId,
    imageId: data.imageId,
    campaignId: data.campaignId,
    status: 'active',
    createdAt: now,
    updatedAt: now,
  };

  const { data: inserted, error } = await supabase
    .from('Creative')
    .insert(creative)
    .select()
    .single();

  if (error) {
    // Check if it's a unique constraint violation
    if (error.code === '23505' || error.message.includes('unique')) {
      throw new Error('This headline and image are already paired');
    }
    throw error;
  }
  return inserted;
}

export async function getCreative(id: string): Promise<Creative | null> {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('Creative')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

export async function getCreativesByCampaign(campaignId: string): Promise<Creative[]> {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('Creative')
    .select('*')
    .eq('campaignId', campaignId)
    .eq('status', 'active')
    .order('createdAt', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getAllCreatives(): Promise<Creative[]> {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('Creative')
    .select('*')
    .eq('status', 'active')
    .order('createdAt', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function checkCreativeExists(headlineId: string, imageId: string, campaignId: string): Promise<boolean> {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('Creative')
    .select('id')
    .eq('headlineId', headlineId)
    .eq('imageId', imageId)
    .eq('campaignId', campaignId)
    .limit(1)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return false;
    throw error;
  }
  return !!data;
}

export async function deleteCreative(id: string): Promise<void> {
  const supabase = createServerClient();
  
  const { error } = await supabase
    .from('Creative')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

