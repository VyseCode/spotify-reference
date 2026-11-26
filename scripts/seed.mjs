import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/spotify_ref";
const dbName = new URL(URI).pathname.slice(1) || "spotify_ref";
if (dbName !== "spotify_ref") {
  throw new Error(`Refusing to seed database '${dbName}'; expected spotify_ref`);
}

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true },
    password: String,
    role: { type: String, enum: ["artist", "listener"], default: "listener" },
    avatarUrl: String,
    bio: String,
  },
  { timestamps: true },
);

const artistSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true },
    name: String,
    bio: String,
    avatarUrl: String,
    coverUrl: String,
    genres: [String],
    followersCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
artistSchema.index({ name: "text", bio: "text", genres: "text" });
artistSchema.index({ name: 1 });
artistSchema.index({ followersCount: -1, name: 1 });

const albumSchema = new mongoose.Schema(
  {
    artist: { type: mongoose.Schema.Types.ObjectId, ref: "Artist", index: true },
    title: String,
    releaseYear: Number,
    coverUrl: String,
    tracksCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
albumSchema.index({ artist: 1, createdAt: -1 });
albumSchema.index({ title: "text" });
albumSchema.index({ title: 1 });
albumSchema.index({ releaseYear: -1 });
albumSchema.index({ createdAt: -1 });

const trackSchema = new mongoose.Schema(
  {
    artist: { type: mongoose.Schema.Types.ObjectId, ref: "Artist", index: true },
    album: { type: mongoose.Schema.Types.ObjectId, ref: "Album", default: null, index: true },
    title: String,
    duration: Number,
    trackNumber: Number,
    audioUrl: String,
    coverUrl: String,
    playCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
trackSchema.index({ album: 1, trackNumber: 1 });
trackSchema.index({ title: "text" });
trackSchema.index({ title: 1 });
trackSchema.index({ playCount: -1 });
trackSchema.index({ createdAt: -1 });

const playlistSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    name: String,
    description: String,
    isPublic: { type: Boolean, default: false },
    tracks: [{ type: mongoose.Schema.Types.ObjectId, ref: "Track" }],
  },
  { timestamps: true },
);
playlistSchema.index({ owner: 1, updatedAt: -1 });
playlistSchema.index({ isPublic: 1, updatedAt: -1 });
playlistSchema.index({ name: "text", description: "text" });
playlistSchema.index({ name: 1 });

const followSchema = new mongoose.Schema(
  {
    follower: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    artist: { type: mongoose.Schema.Types.ObjectId, ref: "Artist" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
followSchema.index({ follower: 1, artist: 1 }, { unique: true });

const likedTrackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    track: { type: mongoose.Schema.Types.ObjectId, ref: "Track" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
likedTrackSchema.index({ user: 1, track: 1 }, { unique: true });
likedTrackSchema.index({ user: 1, createdAt: -1 });

const recentlyPlayedSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    track: { type: mongoose.Schema.Types.ObjectId, ref: "Track" },
    playedAt: { type: Date, default: Date.now },
  },
  { timestamps: false },
);
recentlyPlayedSchema.index({ user: 1, track: 1 }, { unique: true });
recentlyPlayedSchema.index({ user: 1, playedAt: -1 });

const User = mongoose.model("User", userSchema);
const Artist = mongoose.model("Artist", artistSchema);
const Album = mongoose.model("Album", albumSchema);
const Track = mongoose.model("Track", trackSchema);
const Playlist = mongoose.model("Playlist", playlistSchema);
const Follow = mongoose.model("Follow", followSchema);
const LikedTrack = mongoose.model("LikedTrack", likedTrackSchema);
const RecentlyPlayed = mongoose.model("RecentlyPlayed", recentlyPlayedSchema);

const users = [
  { email: "alex@example.com", name: "Alex Morgan", role: "listener", bio: "Just here for the music." },
  { email: "nova@example.com", name: "Nova Reynolds", role: "artist", bio: "Synth-driven soundscapes." },
  { email: "kairo@example.com", name: "Kairo Sen", role: "artist", bio: "Beats, brass and late nights." },
  { email: "luna@example.com", name: "Luna Flores", role: "artist", bio: "Dream pop with a soft edge." },
  { email: "priya@example.com", name: "Priya Sharma", role: "listener", bio: "Collector of hidden gems." },
  { email: "marcus@example.com", name: "Marcus Lee", role: "listener", bio: "Headphones on, world off." },
];

const artistProfiles = [
  { email: "nova@example.com", name: "Nova Vale", bio: "Electronic textures and cinematic synths from Berlin.", genres: ["Electronic", "Ambient"], followersCount: 3 },
  { email: "kairo@example.com", name: "Kairo Sound", bio: "Hip-hop production collective blending jazz and soul.", genres: ["Hip-Hop", "Jazz"], followersCount: 2 },
  { email: "luna@example.com", name: "Luna Bloom", bio: "Dream pop songs about cities, distance and daylight.", genres: ["Indie", "Dream Pop"], followersCount: 1 },
];

const albums = [
  { email: "nova@example.com", title: "Night Signals", releaseYear: 2024, tracks: ["Static Bloom", "Neon Harbour", "Midnight Circuit", "Afterglow"] },
  { email: "nova@example.com", title: "Analog Dreams", releaseYear: 2022, tracks: ["Tape Loop", "Soft Machine", "Glass Tower", "Slow Return"] },
  { email: "kairo@example.com", title: "Golden Hour", releaseYear: 2025, tracks: ["Sidewalk Suite", "Brass & Bone", "Late Checkout", "Blue Hour"] },
  { email: "kairo@example.com", title: "Concrete Garden", releaseYear: 2023, tracks: ["Rooftop Drums", "Market Street", "Nocturne", "First Light"] },
  { email: "luna@example.com", title: "Paper Moons", releaseYear: 2024, tracks: ["Window Seat", "Pale Blue", "Half Asleep", "Long Way Home"] },
  { email: "luna@example.com", title: "Quiet Weather", releaseYear: 2021, tracks: ["Rain Radio", "Sunday Noise", "Empty Room", "Good Morning"] },
];

const trackTitles = albums.flatMap((album) => album.tracks);

async function main() {
  await mongoose.connect(URI);
  if (mongoose.connection.name !== "spotify_ref") {
    throw new Error(`Refusing to seed database '${mongoose.connection.name}'`);
  }

  await Promise.all([
    User.createIndexes(),
    Artist.createIndexes(),
    Album.createIndexes(),
    Track.createIndexes(),
    Playlist.createIndexes(),
    Follow.createIndexes(),
    LikedTrack.createIndexes(),
    RecentlyPlayed.createIndexes(),
  ]);

  await Promise.all([
    User.deleteMany({}),
    Artist.deleteMany({}),
    Album.deleteMany({}),
    Track.deleteMany({}),
    Playlist.deleteMany({}),
    Follow.deleteMany({}),
    LikedTrack.deleteMany({}),
    RecentlyPlayed.deleteMany({}),
  ]);

  const password = await bcrypt.hash("password123", 12);
  const createdUsers = await User.create(
    users.map((user) => ({ ...user, password, avatarUrl: "", bio: user.bio ?? "" })),
  );
  const userByEmail = new Map(createdUsers.map((user) => [user.email, user]));

  const createdArtists = await Artist.create(
    artistProfiles.map((profile) => ({
      ...profile,
      owner: userByEmail.get(profile.email)._id,
      avatarUrl: "",
      coverUrl: "",
    })),
  );
  const artistByEmail = new Map(
    artistProfiles.map((profile, index) => [profile.email, createdArtists[index]]),
  );

  const albumDocs = [];
  for (const album of albums) {
    const doc = await Album.create({
      artist: artistByEmail.get(album.email)._id,
      title: album.title,
      releaseYear: album.releaseYear,
      coverUrl: "",
      tracksCount: album.tracks.length,
    });
    albumDocs.push({ doc, album });
  }

  const trackDocs = [];
  let counter = 0;
  for (const { doc, album } of albumDocs) {
    for (let index = 0; index < album.tracks.length; index += 1) {
      const track = await Track.create({
        artist: doc.artist,
        album: doc._id,
        title: album.tracks[index],
        duration: 150 + ((counter * 17) % 140),
        trackNumber: index + 1,
        audioUrl: `https://example.com/audio/${counter + 1}.mp3`,
        coverUrl: "",
        playCount: counter % 7 === 0 ? 40 + counter : counter % 3 === 0 ? 8 : 0,
      });
      trackDocs.push(track);
      counter += 1;
    }
  }

  const alex = userByEmail.get("alex@example.com")._id;
  const nova = userByEmail.get("nova@example.com")._id;
  const priya = userByEmail.get("priya@example.com")._id;
  const novaArtist = artistByEmail.get("nova@example.com")._id;
  const kairoArtist = artistByEmail.get("kairo@example.com")._id;

  await Playlist.create([
    {
      owner: alex,
      name: "Chill Focus",
      description: "Instrumental backgrounds for deep work.",
      isPublic: true,
      tracks: [trackDocs[0]._id, trackDocs[1]._id, trackDocs[4]._id, trackDocs[8]._id, trackDocs[16]._id],
    },
    {
      owner: nova,
      name: "Late Night Drive",
      description: "Synths for empty highways.",
      isPublic: true,
      tracks: [trackDocs[2]._id, trackDocs[3]._id, trackDocs[5]._id, trackDocs[7]._id],
    },
    {
      owner: alex,
      name: "My Private Mix",
      description: "Not for sharing.",
      isPublic: false,
      tracks: [trackDocs[9]._id, trackDocs[10]._id, trackDocs[11]._id],
    },
    {
      owner: alex,
      name: "Empty Draft",
      description: "Nothing here yet.",
      isPublic: false,
      tracks: [],
    },
    {
      owner: priya,
      name: "Workspace Classics",
      description: "A public playlist by another listener.",
      isPublic: true,
      tracks: [trackDocs[12]._id, trackDocs[13]._id, trackDocs[14]._id, trackDocs[15]._id],
    },
  ]);

  await Follow.create([
    { follower: alex, artist: novaArtist },
    { follower: alex, artist: kairoArtist },
    { follower: priya, artist: novaArtist },
    { follower: userByEmail.get("marcus@example.com")._id, artist: kairoArtist },
  ]);
  await Artist.updateOne({ _id: novaArtist }, { $set: { followersCount: 2 } });
  await Artist.updateOne({ _id: kairoArtist }, { $set: { followersCount: 2 } });

  await LikedTrack.create([
    { user: alex, track: trackDocs[0]._id },
    { user: alex, track: trackDocs[3]._id },
    { user: alex, track: trackDocs[7]._id },
    { user: priya, track: trackDocs[1]._id },
  ]);

  await RecentlyPlayed.create([
    { user: alex, track: trackDocs[0]._id, playedAt: new Date(Date.now() - 1000) },
    { user: alex, track: trackDocs[5]._id, playedAt: new Date(Date.now() - 2000) },
    { user: alex, track: trackDocs[7]._id, playedAt: new Date(Date.now() - 3000) },
    { user: priya, track: trackDocs[2]._id, playedAt: new Date(Date.now() - 1000) },
  ]);

  console.log(
    `Seeded ${createdUsers.length} users, ${createdArtists.length} artists, ${albumDocs.length} albums, ${trackDocs.length} tracks (${trackTitles.length} titles), 5 playlists, 4 follows, 4 likes, 4 history entries.`,
  );
  console.log("Demo accounts: alex@example.com (listener), nova@example.com (artist), kairo@example.com (artist), luna@example.com (artist) - all password123");
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
