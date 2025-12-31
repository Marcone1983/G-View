import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface WatchedVideo {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
  watchedAt: string;
  duration: number;
  watchedDuration: number;
}

interface UserStats {
  totalWatchTime: number; // in minutes
  videosWatched: number;
  storiesCreated: number;
  votesGiven: number;
  currentStreak: number;
  longestStreak: number;
  xp: number;
  level: number;
}

interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlockedAt?: string;
}

interface UserPreferences {
  categories: string[];
  watchTime: string;
  onboardingComplete: boolean;
}

interface UserContextType {
  preferences: UserPreferences | null;
  stats: UserStats;
  watchHistory: WatchedVideo[];
  badges: Badge[];
  isLoading: boolean;
  updatePreferences: (prefs: Partial<UserPreferences>) => Promise<void>;
  addToWatchHistory: (video: Omit<WatchedVideo, "watchedAt">) => Promise<void>;
  incrementStat: (stat: keyof Pick<UserStats, "videosWatched" | "storiesCreated" | "votesGiven">) => Promise<void>;
  addWatchTime: (minutes: number) => Promise<void>;
  unlockBadge: (badgeId: string) => Promise<void>;
  addXP: (amount: number) => Promise<void>;
}

const DEFAULT_STATS: UserStats = {
  totalWatchTime: 47 * 60, // 47 hours in minutes (mock data)
  videosWatched: 312,
  storiesCreated: 4,
  votesGiven: 89,
  currentStreak: 5,
  longestStreak: 12,
  xp: 2450,
  level: 7,
};

const ALL_BADGES: Badge[] = [
  { id: "early_adopter", name: "Early Adopter", icon: "🌟", description: "Tra i primi utenti di AI TV" },
  { id: "binge_watcher", name: "Binge Watcher", icon: "🎬", description: "Guarda 10+ video in un giorno" },
  { id: "story_creator", name: "Story Creator", icon: "✍️", description: "Crea la tua prima AI Story" },
  { id: "influencer", name: "Influencer", icon: "👑", description: "I tuoi voti influenzano 100+ storie" },
  { id: "marathon_runner", name: "Marathon Runner", icon: "🏃", description: "Guarda 5+ ore di contenuti" },
  { id: "night_owl", name: "Night Owl", icon: "🦉", description: "Guarda contenuti dopo mezzanotte" },
  { id: "explorer", name: "Explorer", icon: "🧭", description: "Esplora tutte le categorie" },
  { id: "loyal_fan", name: "Loyal Fan", icon: "💎", description: "7 giorni consecutivi di utilizzo" },
];

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [stats, setStats] = useState<UserStats>(DEFAULT_STATS);
  const [watchHistory, setWatchHistory] = useState<WatchedVideo[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from AsyncStorage on mount
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const [prefsData, statsData, historyData, badgesData] = await Promise.all([
        AsyncStorage.getItem("userPreferences"),
        AsyncStorage.getItem("userStats"),
        AsyncStorage.getItem("watchHistory"),
        AsyncStorage.getItem("userBadges"),
      ]);

      if (prefsData) setPreferences(JSON.parse(prefsData));
      if (statsData) setStats({ ...DEFAULT_STATS, ...JSON.parse(statsData) });
      if (historyData) setWatchHistory(JSON.parse(historyData));
      
      // Initialize badges with unlock status
      const unlockedBadgeIds = badgesData ? JSON.parse(badgesData) : ["early_adopter", "binge_watcher", "story_creator", "night_owl"];
      setBadges(
        ALL_BADGES.map((badge) => ({
          ...badge,
          unlockedAt: unlockedBadgeIds.includes(badge.id) ? new Date().toISOString() : undefined,
        }))
      );
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updatePreferences = async (prefs: Partial<UserPreferences>) => {
    const newPrefs = { ...preferences, ...prefs } as UserPreferences;
    setPreferences(newPrefs);
    await AsyncStorage.setItem("userPreferences", JSON.stringify(newPrefs));
  };

  const addToWatchHistory = async (video: Omit<WatchedVideo, "watchedAt">) => {
    const newVideo: WatchedVideo = {
      ...video,
      watchedAt: new Date().toISOString(),
    };
    const newHistory = [newVideo, ...watchHistory].slice(0, 100); // Keep last 100
    setWatchHistory(newHistory);
    await AsyncStorage.setItem("watchHistory", JSON.stringify(newHistory));
  };

  const incrementStat = async (stat: keyof Pick<UserStats, "videosWatched" | "storiesCreated" | "votesGiven">) => {
    const newStats = { ...stats, [stat]: stats[stat] + 1 };
    setStats(newStats);
    await AsyncStorage.setItem("userStats", JSON.stringify(newStats));
  };

  const addWatchTime = async (minutes: number) => {
    const newStats = { ...stats, totalWatchTime: stats.totalWatchTime + minutes };
    setStats(newStats);
    await AsyncStorage.setItem("userStats", JSON.stringify(newStats));
  };

  const unlockBadge = async (badgeId: string) => {
    const newBadges = badges.map((badge) =>
      badge.id === badgeId && !badge.unlockedAt
        ? { ...badge, unlockedAt: new Date().toISOString() }
        : badge
    );
    setBadges(newBadges);
    const unlockedIds = newBadges.filter((b) => b.unlockedAt).map((b) => b.id);
    await AsyncStorage.setItem("userBadges", JSON.stringify(unlockedIds));
  };

  const addXP = async (amount: number) => {
    const newXP = stats.xp + amount;
    const xpPerLevel = 500;
    const newLevel = Math.floor(newXP / xpPerLevel) + 1;
    const newStats = { ...stats, xp: newXP, level: newLevel };
    setStats(newStats);
    await AsyncStorage.setItem("userStats", JSON.stringify(newStats));
  };

  return (
    <UserContext.Provider
      value={{
        preferences,
        stats,
        watchHistory,
        badges,
        isLoading,
        updatePreferences,
        addToWatchHistory,
        incrementStat,
        addWatchTime,
        unlockBadge,
        addXP,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
