import { ScrollView, Text, View, Pressable, StyleSheet, RefreshControl } from "react-native";
import { useState, useEffect, useCallback } from "react";
import { router } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "react-native";

interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
  requirement: string;
}

interface Stat {
  label: string;
  value: string;
  icon: string;
}

interface UserStats {
  videosWatched: number;
  videosLiked: number;
  videosSaved: number;
  storiesCreated: number;
  votesGiven: number;
  xp: number;
  hoursWatched: number;
}

const MENU_ITEMS = [
  { id: "0", title: "🧠 AI Learning Stats", icon: "sparkles" as const, subtitle: "Cosa l'AI ha imparato sui tuoi gusti", action: "ai-stats" },
  { id: "1", title: "Preferenze", icon: "gear" as const, subtitle: "Personalizza i tuoi contenuti", action: "preferences" },
  { id: "2", title: "Video Salvati", icon: "bookmark.fill" as const, subtitle: "I tuoi video preferiti", action: "saved" },
  { id: "3", title: "Cronologia", icon: "play.tv.fill" as const, subtitle: "I tuoi video recenti", action: "history" },
  { id: "4", title: "Le Mie Storie", icon: "book.fill" as const, subtitle: "Storie che hai creato", action: "stories" },
];

export default function ProfileScreen() {
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<UserStats>({
    videosWatched: 0,
    videosLiked: 0,
    videosSaved: 0,
    storiesCreated: 0,
    votesGiven: 0,
    xp: 0,
    hoursWatched: 0,
  });
  const [badges, setBadges] = useState<Badge[]>([]);

  // Carica statistiche
  const loadStats = async () => {
    try {
      const savedStats = await AsyncStorage.getItem("userStats");
      const likedVideos = await AsyncStorage.getItem("likedVideos");
      const savedVideos = await AsyncStorage.getItem("savedVideos");
      const myStories = await AsyncStorage.getItem("myStories");

      const parsedStats = savedStats ? JSON.parse(savedStats) : {};
      const likedCount = likedVideos ? JSON.parse(likedVideos).length : 0;
      const savedCount = savedVideos ? JSON.parse(savedVideos).length : 0;
      const storiesCount = myStories ? JSON.parse(myStories).length : 0;

      const newStats: UserStats = {
        videosWatched: parsedStats.videosWatched || 0,
        videosLiked: likedCount,
        videosSaved: savedCount,
        storiesCreated: storiesCount,
        votesGiven: parsedStats.votesGiven || 0,
        xp: parsedStats.xp || 0,
        hoursWatched: Math.round((parsedStats.minutesWatched || 0) / 60),
      };

      setStats(newStats);

      // Calcola badge sbloccati
      const newBadges: Badge[] = [
        {
          id: "1",
          name: "Early Adopter",
          icon: "🌟",
          description: "Hai iniziato ad usare GTV",
          unlocked: true, // Sempre sbloccato
          requirement: "Inizia ad usare l'app",
        },
        {
          id: "2",
          name: "Video Lover",
          icon: "❤️",
          description: "Hai messo like a 5 video",
          unlocked: likedCount >= 5,
          requirement: `${likedCount}/5 video`,
        },
        {
          id: "3",
          name: "Story Creator",
          icon: "✍️",
          description: "Hai creato la tua prima storia",
          unlocked: storiesCount >= 1,
          requirement: `${storiesCount}/1 storia`,
        },
        {
          id: "4",
          name: "Voter",
          icon: "🗳️",
          description: "Hai votato in 3 storie",
          unlocked: (parsedStats.votesGiven || 0) >= 3,
          requirement: `${parsedStats.votesGiven || 0}/3 voti`,
        },
        {
          id: "5",
          name: "Collector",
          icon: "📚",
          description: "Hai salvato 10 video",
          unlocked: savedCount >= 10,
          requirement: `${savedCount}/10 video`,
        },
        {
          id: "6",
          name: "Prolific Writer",
          icon: "📖",
          description: "Hai creato 5 storie",
          unlocked: storiesCount >= 5,
          requirement: `${storiesCount}/5 storie`,
        },
      ];

      setBadges(newBadges);
    } catch (error) {
      console.error("Errore caricamento stats:", error);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  }, []);

  const handleMenuPress = (action: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    switch (action) {
      case "ai-stats":
        router.push("/ai-stats");
        break;
      case "preferences":
        router.push("/onboarding");
        break;
      case "stories":
        router.push("/(tabs)/stories");
        break;
      default:
        // Altri menu non ancora implementati
        break;
    }
  };

  // Calcola livello e XP
  const level = Math.floor(stats.xp / 500) + 1;
  const xpForCurrentLevel = stats.xp % 500;
  const xpForNextLevel = 500;
  const xpPercentage = Math.round((xpForCurrentLevel / xpForNextLevel) * 100);

  // Statistiche da mostrare
  const displayStats: Stat[] = [
    { label: "Video Piaciuti", value: stats.videosLiked.toString(), icon: "❤️" },
    { label: "Video Salvati", value: stats.videosSaved.toString(), icon: "📚" },
    { label: "Storie Create", value: stats.storiesCreated.toString(), icon: "✨" },
    { label: "Voti Dati", value: stats.votesGiven.toString(), icon: "🗳️" },
  ];

  const unlockedBadges = badges.filter(b => b.unlocked).length;

  return (
    <ScreenContainer>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Image
              source={require("@/assets/images/gview-logo.png")}
              style={styles.headerLogo}
              resizeMode="contain"
            />
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>Profilo</Text>
          </View>
          <Pressable
            style={({ pressed }) => [
              styles.settingsButton,
              pressed && { opacity: 0.7 },
            ]}
            onPress={() => handleMenuPress("preferences")}
          >
            <IconSymbol name="gear" size={24} color={colors.foreground} />
          </Pressable>
        </View>

        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>👤</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.userName, { color: colors.foreground }]}>Utente GTV</Text>
            <Text style={[styles.userLevel, { color: colors.muted }]}>
              Livello {level} • {stats.xp} XP
            </Text>
          </View>
          <View style={[styles.levelBadge, { backgroundColor: colors.primary + "20" }]}>
            <IconSymbol name="trophy.fill" size={16} color={colors.primary} />
            <Text style={[styles.levelText, { color: colors.primary }]}>
              {level >= 10 ? "Pro" : level >= 5 ? "Fan" : "Nuovo"}
            </Text>
          </View>
        </View>

        {/* XP Progress */}
        <View style={[styles.xpContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.xpHeader}>
            <Text style={[styles.xpLabel, { color: colors.foreground }]}>Prossimo Livello</Text>
            <Text style={[styles.xpValue, { color: colors.muted }]}>
              {xpForCurrentLevel} / {xpForNextLevel} XP
            </Text>
          </View>
          <View style={[styles.xpBar, { backgroundColor: colors.border }]}>
            <View style={[styles.xpFill, { backgroundColor: colors.primary, width: `${xpPercentage}%` }]} />
          </View>
          <Text style={[styles.xpHint, { color: colors.muted }]}>
            Guadagna XP guardando video, creando storie e votando!
          </Text>
        </View>

        {/* Stats Grid */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Le Tue Statistiche</Text>
        <View style={styles.statsGrid}>
          {displayStats.map((stat) => (
            <View
              key={stat.label}
              style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Text style={styles.statIcon}>{stat.icon}</Text>
              <Text style={[styles.statValue, { color: colors.foreground }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.muted }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Badges */}
        <View style={styles.badgeHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 0, marginBottom: 0 }]}>
            Badge Collezionati
          </Text>
          <Text style={[styles.badgeCount, { color: colors.primary }]}>
            {unlockedBadges}/{badges.length}
          </Text>
        </View>
        <View style={styles.badgesContainer}>
          {badges.map((badge) => (
            <Pressable
              key={badge.id}
              style={[
                styles.badgeItem,
                { backgroundColor: colors.surface, borderColor: badge.unlocked ? colors.primary : colors.border },
                !badge.unlocked && { opacity: 0.5 },
              ]}
              onPress={() => {
                if (Platform.OS !== "web") {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
              }}
            >
              <Text style={styles.badgeIcon}>{badge.icon}</Text>
              <Text style={[styles.badgeName, { color: colors.foreground }]} numberOfLines={1}>
                {badge.name}
              </Text>
              <Text style={[styles.badgeRequirement, { color: badge.unlocked ? colors.success : colors.muted }]}>
                {badge.unlocked ? "✓ Sbloccato" : badge.requirement}
              </Text>
              {!badge.unlocked && (
                <View style={[styles.lockOverlay, { backgroundColor: colors.background + "70" }]}>
                  <Text style={styles.lockIcon}>🔒</Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>

        {/* Menu Items */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Impostazioni</Text>
        <View style={[styles.menuContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {MENU_ITEMS.map((item, index) => (
            <Pressable
              key={item.id}
              style={({ pressed }) => [
                styles.menuItem,
                index < MENU_ITEMS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                pressed && { opacity: 0.7 },
              ]}
              onPress={() => handleMenuPress(item.action)}
            >
              <IconSymbol name={item.icon} size={22} color={colors.primary} />
              <View style={styles.menuInfo}>
                <Text style={[styles.menuTitle, { color: colors.foreground }]}>{item.title}</Text>
                <Text style={[styles.menuSubtitle, { color: colors.muted }]}>{item.subtitle}</Text>
              </View>
              <IconSymbol name="chevron.right" size={18} color={colors.muted} />
            </Pressable>
          ))}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerLogo: {
    width: 36,
    height: 36,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  settingsButton: {
    padding: 8,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 28,
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 2,
  },
  userLevel: {
    fontSize: 14,
  },
  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  levelText: {
    fontSize: 13,
    fontWeight: "600",
  },
  xpContainer: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  xpHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  xpLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  xpValue: {
    fontSize: 13,
  },
  xpBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  xpFill: {
    height: "100%",
    borderRadius: 4,
  },
  xpHint: {
    fontSize: 12,
    marginTop: 8,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 8,
  },
  statCard: {
    width: "48%",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    marginHorizontal: "1%",
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
  },
  badgeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  badgeCount: {
    fontSize: 14,
    fontWeight: "600",
  },
  badgesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 8,
  },
  badgeItem: {
    width: "31%",
    aspectRatio: 0.85,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: "1%",
    position: "relative",
    overflow: "hidden",
    padding: 8,
  },
  badgeIcon: {
    fontSize: 28,
    marginBottom: 4,
  },
  badgeName: {
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 2,
  },
  badgeRequirement: {
    fontSize: 9,
    textAlign: "center",
  },
  lockOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  lockIcon: {
    fontSize: 20,
  },
  menuContainer: {
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  menuInfo: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 13,
  },
  bottomSpacer: {
    height: 40,
  },
});
