/**
 * AI Stats - Mostra cosa l'AI ha imparato sui gusti dell'utente
 */

import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { Image } from "expo-image";
import { analyzeUserTastes, getAllVideos } from "@/lib/video-service";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface AIStats {
  totalVideosWatched: number;
  totalLikes: number;
  totalDislikes: number;
  totalSaved: number;
  preferredCategories: string[];
  preferredTags: string[];
  dislikedTags: string[];
  watchTimeMinutes: number;
  xp: number;
  level: number;
  accuracy: number; // Percentuale di accuratezza AI
}

const STORAGE_KEYS = {
  LIKED_IDS: "likedVideoIds",
  DISLIKED_IDS: "dislikedVideoIds",
  USER_STATS: "userStats",
  PREFERRED_CATEGORIES: "userPreferences",
};

export default function AIStatsScreen() {
  const router = useRouter();
  const colors = useColors();
  const [stats, setStats] = useState<AIStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Load all data from AsyncStorage
      const [likedJson, dislikedJson, statsJson, prefsJson] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.LIKED_IDS),
        AsyncStorage.getItem(STORAGE_KEYS.DISLIKED_IDS),
        AsyncStorage.getItem(STORAGE_KEYS.USER_STATS),
        AsyncStorage.getItem(STORAGE_KEYS.PREFERRED_CATEGORIES),
      ]);

      const likedIds = likedJson ? JSON.parse(likedJson) : [];
      const dislikedIds = dislikedJson ? JSON.parse(dislikedJson) : [];
      const userStats = statsJson ? JSON.parse(statsJson) : {};
      const prefs = prefsJson ? JSON.parse(prefsJson) : {};

      // Analyze tastes
      const tastes = analyzeUserTastes(likedIds, dislikedIds);

      // Calculate AI accuracy based on interactions
      const totalInteractions = likedIds.length + dislikedIds.length;
      const accuracy = totalInteractions > 0 
        ? Math.min(95, 50 + (likedIds.length / totalInteractions) * 45) 
        : 50;

      // Calculate level from XP
      const xp = userStats.xp || 0;
      const level = Math.floor(xp / 100) + 1;

      setStats({
        totalVideosWatched: userStats.videosWatched || 0,
        totalLikes: likedIds.length,
        totalDislikes: dislikedIds.length,
        totalSaved: userStats.videosSaved || 0,
        preferredCategories: tastes.preferredCategories.slice(0, 5),
        preferredTags: tastes.preferredTags.slice(0, 8),
        dislikedTags: tastes.dislikedTags.slice(0, 5),
        watchTimeMinutes: userStats.watchTimeMinutes || 0,
        xp,
        level,
        accuracy: Math.round(accuracy),
      });

      setLoading(false);
    } catch (error) {
      console.error("Error loading AI stats:", error);
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  const handleResetAI = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    
    // Reset all AI learning data
    await Promise.all([
      AsyncStorage.removeItem(STORAGE_KEYS.LIKED_IDS),
      AsyncStorage.removeItem(STORAGE_KEYS.DISLIKED_IDS),
    ]);
    
    // Reload stats
    loadStats();
  };

  if (loading || !stats) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center bg-background">
        <Text className="text-foreground">Caricamento statistiche AI...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [
              styles.closeButton,
              pressed && { opacity: 0.7 },
            ]}
            onPress={handleClose}
          >
            <IconSymbol name="xmark" size={24} color={colors.foreground} />
          </Pressable>
          
          <Image
            source={require("@/assets/images/gview-logo.png")}
            style={styles.logo}
            contentFit="contain"
          />
          
          <View style={{ width: 44 }} />
        </View>

        {/* Title */}
        <Animated.View entering={FadeInDown.delay(100)} style={styles.titleSection}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            🧠 AI Learning Stats
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Ecco cosa l'AI ha imparato sui tuoi gusti
          </Text>
        </Animated.View>

        {/* AI Accuracy Card */}
        <Animated.View entering={FadeInDown.delay(200)} style={styles.accuracyCard}>
          <View style={[styles.accuracyCircle, { borderColor: colors.primary }]}>
            <Text style={[styles.accuracyNumber, { color: colors.primary }]}>
              {stats.accuracy}%
            </Text>
            <Text style={[styles.accuracyLabel, { color: colors.muted }]}>
              Accuratezza
            </Text>
          </View>
          <Text style={[styles.accuracyDescription, { color: colors.muted }]}>
            Più interagisci, più l'AI diventa precisa nel capire i tuoi gusti
          </Text>
        </Animated.View>

        {/* Stats Grid */}
        <Animated.View entering={FadeInDown.delay(300)} style={styles.statsGrid}>
          <StatCard
            icon="👁️"
            value={stats.totalVideosWatched}
            label="Video guardati"
            color={colors.primary}
          />
          <StatCard
            icon="👍"
            value={stats.totalLikes}
            label="Mi piace"
            color="#22C55E"
          />
          <StatCard
            icon="👎"
            value={stats.totalDislikes}
            label="Mai più"
            color="#EF4444"
          />
          <StatCard
            icon="🔖"
            value={stats.totalSaved}
            label="Salvati"
            color="#F59E0B"
          />
        </Animated.View>

        {/* Preferred Categories */}
        <Animated.View entering={FadeInDown.delay(400)} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            ❤️ Categorie Preferite
          </Text>
          {stats.preferredCategories.length > 0 ? (
            <View style={styles.tagsContainer}>
              {stats.preferredCategories.map((cat, index) => (
                <View
                  key={cat}
                  style={[
                    styles.tag,
                    { backgroundColor: colors.primary + "30" },
                  ]}
                >
                  <Text style={[styles.tagText, { color: colors.primary }]}>
                    {cat}
                  </Text>
                  <View style={[styles.tagRank, { backgroundColor: colors.primary }]}>
                    <Text style={styles.tagRankText}>#{index + 1}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Metti like ai video per scoprire le tue categorie preferite
            </Text>
          )}
        </Animated.View>

        {/* Preferred Tags */}
        <Animated.View entering={FadeInDown.delay(500)} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            🏷️ Tag che Ti Piacciono
          </Text>
          {stats.preferredTags.length > 0 ? (
            <View style={styles.tagsContainer}>
              {stats.preferredTags.map((tag) => (
                <View
                  key={tag}
                  style={[
                    styles.smallTag,
                    { backgroundColor: "#22C55E" + "30" },
                  ]}
                >
                  <Text style={[styles.smallTagText, { color: "#22C55E" }]}>
                    #{tag}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              I tag appariranno dopo alcuni like
            </Text>
          )}
        </Animated.View>

        {/* Disliked Tags */}
        <Animated.View entering={FadeInDown.delay(600)} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            🚫 Tag che Eviti
          </Text>
          {stats.dislikedTags.length > 0 ? (
            <View style={styles.tagsContainer}>
              {stats.dislikedTags.map((tag) => (
                <View
                  key={tag}
                  style={[
                    styles.smallTag,
                    { backgroundColor: "#EF4444" + "30" },
                  ]}
                >
                  <Text style={[styles.smallTagText, { color: "#EF4444" }]}>
                    #{tag}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Metti "Mai più" ai video per insegnare all'AI cosa evitare
            </Text>
          )}
        </Animated.View>

        {/* Level & XP */}
        <Animated.View entering={FadeInDown.delay(700)} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            🏆 Il Tuo Livello
          </Text>
          <View style={[styles.levelCard, { backgroundColor: colors.surface }]}>
            <View style={styles.levelInfo}>
              <Text style={[styles.levelNumber, { color: colors.primary }]}>
                Livello {stats.level}
              </Text>
              <Text style={[styles.xpText, { color: colors.muted }]}>
                {stats.xp} XP totali
              </Text>
            </View>
            <View style={styles.progressContainer}>
              <View
                style={[
                  styles.progressBar,
                  { backgroundColor: colors.border },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: colors.primary,
                      width: `${(stats.xp % 100)}%`,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.progressText, { color: colors.muted }]}>
                {stats.xp % 100}/100 XP per il prossimo livello
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* How AI Works */}
        <Animated.View entering={FadeInDown.delay(800)} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            💡 Come Funziona l'AI
          </Text>
          <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
            <InfoRow
              icon="👍"
              text="Metti like ai video che ti piacciono"
              color={colors.muted}
            />
            <InfoRow
              icon="👎"
              text="Metti 'Mai più' ai video che non vuoi vedere"
              color={colors.muted}
            />
            <InfoRow
              icon="🧠"
              text="L'AI analizza le tue scelte e impara i tuoi gusti"
              color={colors.muted}
            />
            <InfoRow
              icon="✨"
              text="Il feed si personalizza automaticamente"
              color={colors.muted}
            />
          </View>
        </Animated.View>

        {/* Reset Button */}
        <Animated.View entering={FadeInUp.delay(900)} style={styles.resetSection}>
          <Pressable
            style={({ pressed }) => [
              styles.resetButton,
              { borderColor: "#EF4444" },
              pressed && { opacity: 0.7 },
            ]}
            onPress={handleResetAI}
          >
            <Text style={[styles.resetButtonText, { color: "#EF4444" }]}>
              🔄 Resetta AI Learning
            </Text>
          </Pressable>
          <Text style={[styles.resetDescription, { color: colors.muted }]}>
            Cancella tutti i dati di apprendimento e ricomincia da zero
          </Text>
        </Animated.View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

// Stat Card Component
function StatCard({
  icon,
  value,
  label,
  color,
}: {
  icon: string;
  value: number;
  label: string;
  color: string;
}) {
  const colors = useColors();
  return (
    <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.muted }]}>{label}</Text>
    </View>
  );
}

// Info Row Component
function InfoRow({
  icon,
  text,
  color,
}: {
  icon: string;
  text: string;
  color: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <Text style={[styles.infoText, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 50,
    height: 50,
  },
  titleSection: {
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
  },
  accuracyCard: {
    alignItems: "center",
    marginBottom: 24,
  },
  accuracyCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 6,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  accuracyNumber: {
    fontSize: 42,
    fontWeight: "800",
  },
  accuracyLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  accuracyDescription: {
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  statCard: {
    width: (SCREEN_WIDTH - 52) / 2,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 12,
  },
  statIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingLeft: 14,
    paddingRight: 8,
    borderRadius: 20,
    gap: 8,
  },
  tagText: {
    fontSize: 14,
    fontWeight: "600",
  },
  tagRank: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  tagRankText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  smallTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  smallTagText: {
    fontSize: 13,
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 14,
    fontStyle: "italic",
  },
  levelCard: {
    padding: 20,
    borderRadius: 16,
  },
  levelInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  levelNumber: {
    fontSize: 24,
    fontWeight: "800",
  },
  xpText: {
    fontSize: 14,
  },
  progressContainer: {
    gap: 8,
  },
  progressBar: {
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 5,
  },
  progressText: {
    fontSize: 12,
    textAlign: "center",
  },
  infoCard: {
    padding: 16,
    borderRadius: 16,
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoIcon: {
    fontSize: 20,
  },
  infoText: {
    fontSize: 14,
    flex: 1,
  },
  resetSection: {
    alignItems: "center",
    marginTop: 12,
  },
  resetButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 2,
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  resetDescription: {
    fontSize: 12,
    marginTop: 8,
    textAlign: "center",
  },
});
