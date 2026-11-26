import { Types } from "mongoose";
import { Album } from "@/models/Album";
import { Artist } from "@/models/Artist";
import { Follow } from "@/models/Follow";
import { LikedTrack } from "@/models/LikedTrack";
import { Playlist } from "@/models/Playlist";
import { RecentlyPlayed } from "@/models/RecentlyPlayed";
import { Track } from "@/models/Track";
import "@/models/User";
import type {
  AlbumDTO,
  ArtistDTO,
  PageResult,
  PlaylistDTO,
  TrackDTO,
} from "@/lib/types";

type LeanUser = { _id: Types.ObjectId; name: string };

type LeanArtist = {
  _id: Types.ObjectId;
  owner: Types.ObjectId | LeanUser;
  name: string;
  bio?: string;
  avatarUrl?: string;
  coverUrl?: string;
  genres?: string[];
  followersCount?: number;
};

type LeanAlbum = {
  _id: Types.ObjectId;
  artist: Types.ObjectId | LeanArtist;
  title: string;
  releaseYear: number;
  coverUrl?: string;
  tracksCount?: number;
  createdAt: Date;
};

type LeanTrack = {
  _id: Types.ObjectId;
  artist: Types.ObjectId | LeanArtist;
  album: Types.ObjectId | LeanAlbum | null;
  title: string;
  duration: number;
  trackNumber: number;
  audioUrl: string;
  coverUrl?: string;
  playCount?: number;
};

type LeanPlaylist = {
  _id: Types.ObjectId;
  owner: Types.ObjectId | LeanUser;
  name: string;
  description?: string;
  isPublic: boolean;
  tracks: Array<Types.ObjectId | LeanTrack>;
  createdAt: Date;
  updatedAt: Date;
};

export function pageArgs(page?: number, limit?: number) {
  const safePage = Number.isFinite(page) && page! >= 1 ? Math.floor(page!) : 1;
  const safeLimit =
    Number.isFinite(limit) && limit! >= 1 ? Math.min(Math.floor(limit!), 50) : 12;
  return { page: safePage, limit: safeLimit, skip: (safePage - 1) * safeLimit };
}

function escapeRegex(term: string) {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function objectId(value: unknown): Types.ObjectId | null {
  return typeof value === "string" && Types.ObjectId.isValid(value)
    ? new Types.ObjectId(value)
    : null;
}

function id(value: unknown): string {
  return value ? String(value) : "";
}

function nameOf(ref: Types.ObjectId | LeanArtist | LeanUser | null | undefined) {
  return ref && typeof ref === "object" && "name" in ref ? ref.name : "";
}

function refId(ref: unknown): string {
  if (!ref) return "";
  return typeof ref === "object" && "_id" in ref
    ? String((ref as { _id: Types.ObjectId })._id)
    : String(ref);
}

async function likedIds(viewerId: string, ids: Types.ObjectId[]) {
  if (!Types.ObjectId.isValid(viewerId) || ids.length === 0) return new Set<string>();
  const docs = await LikedTrack.find({ user: viewerId, track: { $in: ids } })
    .select("track")
    .lean();
  return new Set(docs.map((doc) => doc.track.toString()));
}

async function followingIds(viewerId: string, ids: Types.ObjectId[]) {
  if (!Types.ObjectId.isValid(viewerId) || ids.length === 0) return new Set<string>();
  const docs = await Follow.find({ follower: viewerId, artist: { $in: ids } })
    .select("artist")
    .lean();
  return new Set(docs.map((doc) => doc.artist.toString()));
}

export async function toTrackDTOs(
  tracks: LeanTrack[],
  viewerId: string,
): Promise<TrackDTO[]> {
  const liked = await likedIds(
    viewerId,
    tracks.map((track) => track._id),
  );
  return tracks.map((track) => ({
    id: track._id.toString(),
    artistId: refId(track.artist),
    artistName: nameOf(track.artist),
    albumId: track.album ? refId(track.album) : null,
    albumTitle: nameOf(track.album as LeanArtist | null),
    title: track.title,
    duration: track.duration,
    trackNumber: track.trackNumber,
    audioUrl: track.audioUrl,
    coverUrl: track.coverUrl ?? "",
    playCount: track.playCount ?? 0,
    likedByMe: liked.has(track._id.toString()),
  }));
}

export async function toPlaylistDTO(
  doc: LeanPlaylist,
  viewerId: string,
): Promise<PlaylistDTO> {
  let tracks: LeanTrack[] = [];
  if (doc.tracks.length > 0) {
    const ids = doc.tracks.map((entry) => new Types.ObjectId(refId(entry)));
    tracks = (await Track.find({ _id: { $in: ids } })
      .populate("artist", "name")
      .populate("album", "title")
      .lean()) as unknown as LeanTrack[];
    const byId = new Map(tracks.map((track) => [track._id.toString(), track]));
    tracks = doc.tracks
      .map((entry) => byId.get(String(entry)))
      .filter((track): track is LeanTrack => Boolean(track));
  }
  return {
    id: doc._id.toString(),
    ownerId: refId(doc.owner),
    ownerName: nameOf(doc.owner),
    name: doc.name,
    description: doc.description ?? "",
    isPublic: doc.isPublic,
    tracks: await toTrackDTOs(tracks, viewerId),
    trackCount: doc.tracks.length,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

async function toPlaylistDTOs(docs: LeanPlaylist[], viewerId: string) {
  return Promise.all(docs.map((doc) => toPlaylistDTO(doc, viewerId)));
}

export async function getArtists(
  options: {
    q?: string;
    page?: number;
    limit?: number;
    sort?: "name" | "followers" | "newest";
    viewerId?: string;
  } = {},
): Promise<PageResult<ArtistDTO>> {
  const { page, limit, skip } = pageArgs(options.page, options.limit);
  const filter: Record<string, unknown> = {};
  if (options.q?.trim()) {
    filter.name = { $regex: escapeRegex(options.q.trim()), $options: "i" };
  }
  const sort: Record<string, 1 | -1> =
    options.sort === "name"
      ? { name: 1 }
      : options.sort === "newest"
        ? { createdAt: -1 }
        : { followersCount: -1, name: 1 };

  const [docs, total] = await Promise.all([
    Artist.find(filter).sort(sort).skip(skip).limit(limit).lean() as unknown as Promise<LeanArtist[]>,
    Artist.countDocuments(filter),
  ]);
  const following = await followingIds(
    options.viewerId ?? "",
    docs.map((doc) => doc._id),
  );

  const items = await Promise.all(
    docs.map(async (doc): Promise<ArtistDTO> => {
      const [albumsCount, tracksCount] = await Promise.all([
        Album.countDocuments({ artist: doc._id }),
        Track.countDocuments({ artist: doc._id }),
      ]);
      return {
        id: doc._id.toString(),
        ownerId: refId(doc.owner),
        name: doc.name,
        bio: doc.bio ?? "",
        avatarUrl: doc.avatarUrl ?? "",
        coverUrl: doc.coverUrl ?? "",
        genres: doc.genres ?? [],
        followersCount: doc.followersCount ?? 0,
        albumsCount,
        tracksCount,
        isFollowing: following.has(doc._id.toString()),
      };
    }),
  );
  return { items, page, limit, total, hasMore: skip + docs.length < total };
}

export async function getArtist(
  artistId: string,
  viewerId = "",
): Promise<ArtistDTO | null> {
  const oid = objectId(artistId);
  if (!oid) return null;
  const doc = (await Artist.findById(oid).lean()) as unknown as LeanArtist | null;
  if (!doc) return null;
  const [albumsCount, tracksCount, isFollowing] = await Promise.all([
    Album.countDocuments({ artist: oid }),
    Track.countDocuments({ artist: oid }),
    Types.ObjectId.isValid(viewerId)
      ? Follow.exists({ follower: viewerId, artist: oid }).then(Boolean)
      : Promise.resolve(false),
  ]);
  return {
    id: doc._id.toString(),
    ownerId: refId(doc.owner),
    name: doc.name,
    bio: doc.bio ?? "",
    avatarUrl: doc.avatarUrl ?? "",
    coverUrl: doc.coverUrl ?? "",
    genres: doc.genres ?? [],
    followersCount: doc.followersCount ?? 0,
    albumsCount,
    tracksCount,
    isFollowing,
  };
}

export async function getAlbums(
  options: {
    q?: string;
    artist?: string;
    page?: number;
    limit?: number;
    sort?: "newest" | "title" | "year";
  } = {},
): Promise<PageResult<AlbumDTO>> {
  const { page, limit, skip } = pageArgs(options.page, options.limit);
  const filter: Record<string, unknown> = {};
  if (options.q?.trim()) {
    filter.title = { $regex: escapeRegex(options.q.trim()), $options: "i" };
  }
  const artistOid = objectId(options.artist ?? "");
  if (artistOid) filter.artist = artistOid;
  const sort: Record<string, 1 | -1> =
    options.sort === "title"
      ? { title: 1 }
      : options.sort === "year"
        ? { releaseYear: -1 }
        : { createdAt: -1 };

  const [docs, total] = await Promise.all([
    Album.find(filter)
      .populate("artist", "name")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean() as unknown as Promise<LeanAlbum[]>,
    Album.countDocuments(filter),
  ]);

  return {
    items: docs.map((doc) => ({
      id: doc._id.toString(),
      artistId: refId(doc.artist),
      artistName: nameOf(doc.artist as LeanArtist),
      title: doc.title,
      releaseYear: doc.releaseYear,
      coverUrl: doc.coverUrl ?? "",
      tracksCount: doc.tracksCount ?? 0,
    })),
    page,
    limit,
    total,
    hasMore: skip + docs.length < total,
  };
}

export async function getAlbum(
  albumId: string,
  viewerId = "",
): Promise<(AlbumDTO & { tracks: TrackDTO[] }) | null> {
  const oid = objectId(albumId);
  if (!oid) return null;
  const doc = (await Album.findById(oid)
    .populate("artist", "name")
    .lean()) as unknown as LeanAlbum | null;
  if (!doc) return null;
  const trackDocs = (await Track.find({ album: oid })
    .populate("artist", "name")
    .populate("album", "title")
    .sort({ trackNumber: 1 })
    .lean()) as unknown as LeanTrack[];
  return {
    id: doc._id.toString(),
    artistId: refId(doc.artist),
    artistName: nameOf(doc.artist as LeanArtist),
    title: doc.title,
    releaseYear: doc.releaseYear,
    coverUrl: doc.coverUrl ?? "",
    tracksCount: doc.tracksCount ?? 0,
    tracks: await toTrackDTOs(trackDocs, viewerId),
  };
}

export async function getTracks(
  options: {
    q?: string;
    album?: string;
    artist?: string;
    page?: number;
    limit?: number;
    sort?: "popular" | "newest" | "title";
    viewerId?: string;
  } = {},
): Promise<PageResult<TrackDTO>> {
  const { page, limit, skip } = pageArgs(options.page, options.limit);
  const filter: Record<string, unknown> = {};
  if (options.q?.trim()) {
    filter.title = { $regex: escapeRegex(options.q.trim()), $options: "i" };
  }
  const albumOid = objectId(options.album ?? "");
  const artistOid = objectId(options.artist ?? "");
  if (albumOid) filter.album = albumOid;
  if (artistOid) filter.artist = artistOid;
  const sort: Record<string, 1 | -1> =
    options.sort === "title"
      ? { title: 1 }
      : options.sort === "newest"
        ? { createdAt: -1 }
        : { playCount: -1 };

  const [docs, total] = await Promise.all([
    Track.find(filter)
      .populate("artist", "name")
      .populate("album", "title")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean() as unknown as Promise<LeanTrack[]>,
    Track.countDocuments(filter),
  ]);

  return {
    items: await toTrackDTOs(docs, options.viewerId ?? ""),
    page,
    limit,
    total,
    hasMore: skip + docs.length < total,
  };
}

export async function getTrack(
  trackId: string,
  viewerId = "",
): Promise<TrackDTO | null> {
  const oid = objectId(trackId);
  if (!oid) return null;
  const doc = (await Track.findById(oid)
    .populate("artist", "name")
    .populate("album", "title")
    .lean()) as unknown as LeanTrack | null;
  if (!doc) return null;
  return (await toTrackDTOs([doc], viewerId))[0];
}

export async function getPlaylists(
  options: {
    scope?: "mine" | "public";
    q?: string;
    page?: number;
    limit?: number;
    sort?: "updated" | "name" | "tracks";
    viewerId?: string;
  } = {},
): Promise<PageResult<PlaylistDTO>> {
  const { page, limit, skip } = pageArgs(options.page, options.limit);
  const filter: Record<string, unknown> = {};
  if (options.scope === "mine") {
    if (!options.viewerId || !Types.ObjectId.isValid(options.viewerId)) {
      return { items: [], page, limit, total: 0, hasMore: false };
    }
    filter.owner = options.viewerId;
  } else {
    filter.isPublic = true;
  }
  if (options.q?.trim()) {
    filter.name = { $regex: escapeRegex(options.q.trim()), $options: "i" };
  }
  const sort: Record<string, 1 | -1> =
    options.sort === "name"
      ? { name: 1 }
      : options.sort === "tracks"
        ? { updatedAt: -1 }
        : { updatedAt: -1 };

  const [docs, total] = await Promise.all([
    Playlist.find(filter)
      .populate("owner", "name")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean() as unknown as Promise<LeanPlaylist[]>,
    Playlist.countDocuments(filter),
  ]);
  return {
    items: await toPlaylistDTOs(docs, options.viewerId ?? ""),
    page,
    limit,
    total,
    hasMore: skip + docs.length < total,
  };
}

export async function getPlaylist(
  playlistId: string,
  viewerId = "",
): Promise<PlaylistDTO | null> {
  const oid = objectId(playlistId);
  if (!oid) return null;
  const doc = (await Playlist.findById(oid)
    .populate("owner", "name")
    .lean()) as unknown as LeanPlaylist | null;
  if (!doc) return null;
  if (!doc.isPublic && refId(doc.owner) !== viewerId) return null;
  return toPlaylistDTO(doc, viewerId);
}

export async function getFollowedArtists(
  viewerId: string,
  page = 1,
  limit = 12,
): Promise<PageResult<ArtistDTO>> {
  const { page: safePage, limit: safeLimit, skip } = pageArgs(page, limit);
  if (!Types.ObjectId.isValid(viewerId)) {
    return { items: [], page: safePage, limit: safeLimit, total: 0, hasMore: false };
  }
  const follows = await Follow.find({ follower: viewerId })
    .select("artist")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(safeLimit)
    .lean();
  const total = await Follow.countDocuments({ follower: viewerId });
  const docs = (await Artist.find({
    _id: { $in: follows.map((follow) => follow.artist) },
  }).lean()) as unknown as LeanArtist[];
  const byId = new Map(docs.map((doc) => [doc._id.toString(), doc]));
  const items = await Promise.all(
    follows.map(async (follow): Promise<ArtistDTO> => {
      const doc = byId.get(follow.artist.toString());
      const [albumsCount, tracksCount] = await Promise.all([
        Album.countDocuments({ artist: follow.artist }),
        Track.countDocuments({ artist: follow.artist }),
      ]);
      return {
        id: follow.artist.toString(),
        ownerId: doc ? refId(doc.owner) : "",
        name: doc?.name ?? "Unknown artist",
        bio: doc?.bio ?? "",
        avatarUrl: doc?.avatarUrl ?? "",
        coverUrl: doc?.coverUrl ?? "",
        genres: doc?.genres ?? [],
        followersCount: doc?.followersCount ?? 0,
        albumsCount,
        tracksCount,
        isFollowing: true,
      };
    }),
  );
  return {
    items,
    page: safePage,
    limit: safeLimit,
    total,
    hasMore: skip + follows.length < total,
  };
}

export async function getLikedTracks(
  viewerId: string,
  page = 1,
  limit = 12,
): Promise<PageResult<TrackDTO>> {
  const { page: safePage, limit: safeLimit, skip } = pageArgs(page, limit);
  if (!Types.ObjectId.isValid(viewerId)) {
    return { items: [], page: safePage, limit: safeLimit, total: 0, hasMore: false };
  }
  const [likes, total] = await Promise.all([
    LikedTrack.find({ user: viewerId })
      .select("track")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    LikedTrack.countDocuments({ user: viewerId }),
  ]);
  const docs = (await Track.find({
    _id: { $in: likes.map((like) => like.track) },
  })
    .populate("artist", "name")
    .populate("album", "title")
    .lean()) as unknown as LeanTrack[];
  const byId = new Map(docs.map((doc) => [doc._id.toString(), doc]));
  const ordered = likes
    .map((like) => byId.get(like.track.toString()))
    .filter((doc): doc is LeanTrack => Boolean(doc));
  return {
    items: await toTrackDTOs(ordered, viewerId),
    page: safePage,
    limit: safeLimit,
    total,
    hasMore: skip + likes.length < total,
  };
}

export async function getHistory(
  viewerId: string,
  limit = 20,
): Promise<TrackDTO[]> {
  const safeLimit = Math.min(Math.max(limit, 1), 50);
  if (!Types.ObjectId.isValid(viewerId)) return [];
  const history = await RecentlyPlayed.find({ user: viewerId })
    .select("track playedAt")
    .sort({ playedAt: -1 })
    .limit(safeLimit)
    .lean();
  const docs = (await Track.find({
    _id: { $in: history.map((item) => item.track) },
  })
    .populate("artist", "name")
    .populate("album", "title")
    .lean()) as unknown as LeanTrack[];
  const byId = new Map(docs.map((doc) => [doc._id.toString(), doc]));
  const ordered = history
    .map((item) => byId.get(item.track.toString()))
    .filter((doc): doc is LeanTrack => Boolean(doc));
  return toTrackDTOs(ordered, viewerId);
}

export async function searchAll(
  q: string,
  page = 1,
  limit = 12,
  viewerId = "",
) {
  const { page: safePage, limit: safeLimit } = pageArgs(page, limit);
  const [tracks, artists, albums] = await Promise.all([
    getTracks({ q, page: safePage, limit: safeLimit, viewerId }),
    getArtists({ q, page: safePage, limit: safeLimit, viewerId }),
    getAlbums({ q, page: safePage, limit: safeLimit }),
  ]);
  return { q, page: safePage, limit: safeLimit, tracks, artists, albums };
}

export async function getFeaturedPlaylists(limit = 8, viewerId = "") {
  const safeLimit = Math.min(Math.max(limit, 1), 20);
  const docs = (await Playlist.find({ isPublic: true })
    .populate("owner", "name")
    .sort({ updatedAt: -1 })
    .limit(safeLimit)
    .lean()) as unknown as LeanPlaylist[];
  return toPlaylistDTOs(docs, viewerId);
}

export { id as dtoId };
