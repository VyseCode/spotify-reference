import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
const optionalUrl = z.union([z.string().url("Enter a valid URL"), z.literal("")]).optional();

export const artistCreateSchema = z.object({
  name: z.string().trim().min(2, "Artist name must be at least 2 characters").max(100),
  bio: z.string().trim().max(1000).optional().default(""),
  genres: z.array(z.string().trim().min(1).max(30)).max(6).optional().default([]),
  avatarUrl: optionalUrl,
  coverUrl: optionalUrl,
});

export const artistUpdateSchema = artistCreateSchema.partial();

export const albumCreateSchema = z.object({
  artistId: objectId,
  title: z.string().trim().min(1, "Album title is required").max(120),
  releaseYear: z.number().int().min(1900).max(2100),
  coverUrl: optionalUrl,
});

export const albumUpdateSchema = albumCreateSchema
  .omit({ artistId: true })
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Provide at least one field");

export const trackCreateSchema = z.object({
  artistId: objectId,
  albumId: z.union([objectId, z.literal("")]).optional().default(""),
  title: z.string().trim().min(1, "Track title is required").max(120),
  duration: z.number().int().min(1, "Duration must be positive").max(36000),
  trackNumber: z.number().int().min(1, "Track number must be positive"),
  audioUrl: z.string().url("Enter a valid audio URL").min(1, "Audio URL is required"),
  coverUrl: optionalUrl,
});

export const trackUpdateSchema = trackCreateSchema
  .omit({ artistId: true })
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Provide at least one field");

export const playlistCreateSchema = z.object({
  name: z.string().trim().min(1, "Playlist name is required").max(100),
  description: z.string().trim().max(500).optional().default(""),
  isPublic: z.boolean().optional().default(false),
});

export const playlistUpdateSchema = playlistCreateSchema.partial();

export const addTrackSchema = z.object({
  trackId: objectId,
  position: z.number().int().min(0).optional(),
});

export const reorderSchema = z.object({
  from: z.number().int().min(0),
  to: z.number().int().min(0),
});
