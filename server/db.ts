import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// TODO: add feature queries here as your schema grows.

import { desc, and, sql } from "drizzle-orm";
import {
  stories, InsertStory, Story,
  episodes, InsertEpisode, Episode,
  voteOptions, InsertVoteOption, VoteOption,
  userVotes,
  userPreferences, InsertUserPreference, UserPreference,
  userStats, UserStat,
  userBadges,
  videos, InsertVideo, Video,
  videoInteractions,
} from "../drizzle/schema";

// ============================================
// STORIES
// ============================================

export async function createStory(data: InsertStory): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(stories).values(data);
  return Number(result[0].insertId);
}

export async function getStoryById(id: number): Promise<Story | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(stories).where(eq(stories.id, id));
  return result[0];
}

export async function getAllStories(limit = 20): Promise<Story[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(stories).orderBy(desc(stories.createdAt)).limit(limit);
}

export async function getStoriesByCreator(creatorId: number): Promise<Story[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(stories).where(eq(stories.creatorId, creatorId)).orderBy(desc(stories.createdAt));
}

export async function updateStory(id: number, data: Partial<InsertStory>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(stories).set(data).where(eq(stories.id, id));
}

// ============================================
// EPISODES
// ============================================

export async function createEpisode(data: InsertEpisode): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(episodes).values(data);
  
  // Update story's total episodes count
  await db.update(stories)
    .set({ totalEpisodes: sql`totalEpisodes + 1` })
    .where(eq(stories.id, data.storyId));
  
  return Number(result[0].insertId);
}

export async function getEpisodesByStory(storyId: number): Promise<Episode[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(episodes).where(eq(episodes.storyId, storyId)).orderBy(episodes.episodeNumber);
}

export async function getLatestEpisode(storyId: number): Promise<Episode | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(episodes)
    .where(eq(episodes.storyId, storyId))
    .orderBy(desc(episodes.episodeNumber))
    .limit(1);
  return result[0];
}

// ============================================
// VOTE OPTIONS
// ============================================

export async function createVoteOptions(episodeId: number, options: { text: string; emoji: string }[]): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const insertData: InsertVoteOption[] = options.map(opt => ({
    episodeId,
    optionText: opt.text,
    emoji: opt.emoji,
  }));
  
  await db.insert(voteOptions).values(insertData);
}

export async function getVoteOptionsByEpisode(episodeId: number): Promise<VoteOption[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(voteOptions).where(eq(voteOptions.episodeId, episodeId));
}

export async function castVote(optionId: number, visitorId: string, userId?: number): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if already voted
  const existing = await db.select().from(userVotes)
    .where(and(eq(userVotes.optionId, optionId), eq(userVotes.visitorId, visitorId)));
  
  if (existing.length > 0) return false;
  
  // Record vote
  await db.insert(userVotes).values({ optionId, visitorId, userId });
  
  // Increment vote count
  await db.update(voteOptions)
    .set({ voteCount: sql`voteCount + 1` })
    .where(eq(voteOptions.id, optionId));
  
  return true;
}

// ============================================
// USER PREFERENCES
// ============================================

export async function saveUserPreferences(data: InsertUserPreference): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(userPreferences)
    .where(eq(userPreferences.visitorId, data.visitorId));
  
  if (existing.length > 0) {
    await db.update(userPreferences)
      .set({ categories: data.categories, watchTime: data.watchTime, onboardingComplete: data.onboardingComplete })
      .where(eq(userPreferences.visitorId, data.visitorId));
  } else {
    await db.insert(userPreferences).values(data);
  }
}

export async function getUserPreferences(visitorId: string): Promise<UserPreference | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(userPreferences)
    .where(eq(userPreferences.visitorId, visitorId));
  return result[0];
}

// ============================================
// USER STATS
// ============================================

export async function getOrCreateUserStats(visitorId: string, userId?: number): Promise<UserStat> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(userStats)
    .where(eq(userStats.visitorId, visitorId));
  
  if (existing.length > 0) {
    return existing[0];
  }
  
  await db.insert(userStats).values({ visitorId, userId });
  const result = await db.select().from(userStats)
    .where(eq(userStats.visitorId, visitorId));
  return result[0];
}

export async function incrementUserStat(
  visitorId: string,
  stat: "videosWatched" | "storiesCreated" | "votesGiven",
  xpGain = 10
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updates: Record<string, unknown> = {
    [stat]: sql`${userStats[stat]} + 1`,
    xp: sql`xp + ${xpGain}`,
  };
  
  await db.update(userStats).set(updates).where(eq(userStats.visitorId, visitorId));
  
  await db.update(userStats)
    .set({ level: sql`FLOOR(xp / 500) + 1` })
    .where(eq(userStats.visitorId, visitorId));
}

export async function addWatchTime(visitorId: string, minutes: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(userStats)
    .set({ 
      totalWatchTime: sql`totalWatchTime + ${minutes}`,
      xp: sql`xp + ${minutes * 2}`
    })
    .where(eq(userStats.visitorId, visitorId));
}

// ============================================
// BADGES
// ============================================

export async function unlockBadge(visitorId: string, badgeId: string, userId?: number): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(userBadges)
    .where(and(eq(userBadges.visitorId, visitorId), eq(userBadges.badgeId, badgeId)));
  
  if (existing.length > 0) return false;
  
  await db.insert(userBadges).values({ visitorId, badgeId, userId });
  return true;
}

export async function getUserBadges(visitorId: string): Promise<string[]> {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(userBadges)
    .where(eq(userBadges.visitorId, visitorId));
  return result.map(b => b.badgeId);
}

// ============================================
// VIDEOS
// ============================================

export async function getVideosByCategory(category: string, limit = 20): Promise<Video[]> {
  const db = await getDb();
  if (!db) return [];
  
  if (category === "Per Te" || category === "all") {
    return db.select().from(videos)
      .where(eq(videos.isActive, true))
      .orderBy(desc(videos.createdAt))
      .limit(limit);
  }
  
  return db.select().from(videos)
    .where(and(eq(videos.category, category), eq(videos.isActive, true)))
    .orderBy(desc(videos.createdAt))
    .limit(limit);
}

export async function getPersonalizedVideos(visitorId: string, limit = 20): Promise<Video[]> {
  const db = await getDb();
  if (!db) return [];
  
  const prefs = await getUserPreferences(visitorId);
  
  if (!prefs || !prefs.categories || prefs.categories.length === 0) {
    return db.select().from(videos)
      .where(eq(videos.isActive, true))
      .orderBy(desc(videos.createdAt))
      .limit(limit);
  }
  
  return db.select().from(videos)
    .where(eq(videos.isActive, true))
    .orderBy(desc(videos.createdAt))
    .limit(limit);
}

export async function createVideo(data: InsertVideo): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(videos).values(data);
  return Number(result[0].insertId);
}

export async function likeVideo(videoId: number, visitorId: string, liked: boolean): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(videoInteractions)
    .where(and(eq(videoInteractions.videoId, videoId), eq(videoInteractions.visitorId, visitorId)));
  
  if (existing.length > 0) {
    await db.update(videoInteractions)
      .set({ liked })
      .where(and(eq(videoInteractions.videoId, videoId), eq(videoInteractions.visitorId, visitorId)));
  } else {
    await db.insert(videoInteractions).values({ videoId, visitorId, liked });
  }
  
  if (liked) {
    await db.update(videos).set({ likes: sql`likes + 1` }).where(eq(videos.id, videoId));
  } else {
    await db.update(videos).set({ likes: sql`likes - 1` }).where(eq(videos.id, videoId));
  }
}

export async function saveVideo(videoId: number, visitorId: string, saved: boolean): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(videoInteractions)
    .where(and(eq(videoInteractions.videoId, videoId), eq(videoInteractions.visitorId, visitorId)));
  
  if (existing.length > 0) {
    await db.update(videoInteractions)
      .set({ saved })
      .where(and(eq(videoInteractions.videoId, videoId), eq(videoInteractions.visitorId, visitorId)));
  } else {
    await db.insert(videoInteractions).values({ videoId, visitorId, saved });
  }
}
