export type UserDTO = {
  id: string;
  name: string;
  email: string;
  role: "artist" | "listener";
  avatarUrl: string;
  bio: string;
};

export type ArtistDTO = {
  id: string;
  ownerId: string;
  name: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  genres: string[];
  followersCount: number;
  albumsCount: number;
  tracksCount: number;
  isFollowing: boolean;
};

export type AlbumDTO = {
  id: string;
  artistId: string;
  artistName: string;
  title: string;
  releaseYear: number;
  coverUrl: string;
  tracksCount: number;
};

export type TrackDTO = {
  id: string;
  artistId: string;
  artistName: string;
  albumId: string | null;
  albumTitle: string;
  title: string;
  duration: number;
  trackNumber: number;
  audioUrl: string;
  coverUrl: string;
  playCount: number;
  likedByMe: boolean;
};

export type PlaylistDTO = {
  id: string;
  ownerId: string;
  ownerName: string;
  name: string;
  description: string;
  isPublic: boolean;
  tracks: TrackDTO[];
  trackCount: number;
  createdAt: string;
  updatedAt: string;
};

export type PageResult<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
};
