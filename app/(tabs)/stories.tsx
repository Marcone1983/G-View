import { FlatList, Text, View, Pressable, StyleSheet, ActivityIndicator, RefreshControl } from "react-native";
import { router } from "expo-router";
import { useState, useEffect, useCallback } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { trpc } from "@/lib/trpc";
import { Image } from "react-native";

interface Story {
  id: number;
  title: string;
  genre: string;
  totalEpisodes: number;
  currentEpisode: number;
  thumbnail: string;
  theme: string;
  status: string;
  createdAt: Date;
  isNew: boolean;
}

export default function StoriesScreen() {
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<"my" | "trending">("my");
  const [myStories, setMyStories] = useState<Story[]>([]);
  const [trendingStories, setTrendingStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [visitorId, setVisitorId] = useState<string>("");

  // Carica visitor ID
  useEffect(() => {
    const loadVisitorId = async () => {
      let id = await AsyncStorage.getItem("visitorId");
      if (!id) {
        id = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await AsyncStorage.setItem("visitorId", id);
      }
      setVisitorId(id);
    };
    loadVisitorId();
  }, []);

  // Query per le storie
  const storiesQuery = trpc.stories.list.useQuery(undefined, {
    enabled: !!visitorId,
  });

  // Gestisci i dati quando arrivano
  useEffect(() => {
    if (storiesQuery.data) {
      const transformed = storiesQuery.data.map((s) => ({
        ...s,
        currentEpisode: s.totalEpisodes || 1,
        isNew: new Date(s.createdAt).getTime() > Date.now() - 24 * 60 * 60 * 1000,
      }));
      setTrendingStories(transformed);
      setLoading(false);
    }
  }, [storiesQuery.data]);

  useEffect(() => {
    if (storiesQuery.error) {
      setLoading(false);
      loadLocalStories();
    }
  }, [storiesQuery.error]);

  // Carica storie salvate localmente
  const loadLocalStories = async () => {
    try {
      const saved = await AsyncStorage.getItem("myStories");
      if (saved) {
        setMyStories(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Errore caricamento storie locali:", e);
    }
  };

  useEffect(() => {
    loadLocalStories();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await storiesQuery.refetch();
    await loadLocalStories();
    setRefreshing(false);
  }, [storiesQuery]);

  const handleStoryPress = (storyId: number) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push({ pathname: "/story-player", params: { id: storyId.toString() } });
  };

  const handleCreatePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push("/create-story");
  };

  const renderStoryCard = ({ item }: { item: Story }) => (
    <Pressable
      style={({ pressed }) => [
        styles.storyCard,
        { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && { opacity: 0.8 },
      ]}
      onPress={() => handleStoryPress(item.id)}
    >
      <View style={styles.thumbnailContainer}>
        <Text style={styles.thumbnailEmoji}>{item.thumbnail}</Text>
        {item.isNew && (
          <View style={[styles.newBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.newBadgeText}>NEW</Text>
          </View>
        )}
      </View>
      <View style={styles.storyInfo}>
        <Text style={[styles.storyTitle, { color: colors.foreground }]} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={[styles.storyGenre, { color: colors.muted }]}>{item.genre}</Text>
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
                  width: `${(item.currentEpisode / Math.max(item.totalEpisodes, 1)) * 100}%`,
                },
              ]}
            />
          </View>
          <Text style={[styles.episodeText, { color: colors.muted }]}>
            {item.currentEpisode}/{item.totalEpisodes} ep
          </Text>
        </View>
      </View>
    </Pressable>
  );

  const currentStories = activeTab === "my" ? myStories : trendingStories;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image
            source={require("@/assets/images/gview-logo.png")}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>AI Stories</Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.createButton,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
          ]}
          onPress={handleCreatePress}
        >
          <IconSymbol name="plus.circle.fill" size={20} color="#fff" />
          <Text style={styles.createButtonText}>Crea</Text>
        </Pressable>
      </View>

      <View style={styles.tabsContainer}>
        <Pressable
          style={({ pressed }) => [
            styles.tab,
            activeTab === "my" && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
            pressed && { opacity: 0.7 },
          ]}
          onPress={() => setActiveTab("my")}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === "my" ? colors.primary : colors.muted },
            ]}
          >
            Le Mie Storie
          </Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.tab,
            activeTab === "trending" && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
            pressed && { opacity: 0.7 },
          ]}
          onPress={() => setActiveTab("trending")}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === "trending" ? colors.primary : colors.muted },
            ]}
          >
            Trending
          </Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.muted }]}>
            Caricamento storie...
          </Text>
        </View>
      ) : (
        <FlatList
          data={currentStories}
          renderItem={renderStoryCard}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>
                {activeTab === "my" ? "📝" : "🔥"}
              </Text>
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                {activeTab === "my"
                  ? "Nessuna storia ancora"
                  : "Nessuna storia trending"}
              </Text>
              <Text style={[styles.emptyText, { color: colors.muted }]}>
                {activeTab === "my"
                  ? "Crea la tua prima storia AI! L'intelligenza artificiale genererà episodi unici basati sul tuo tema."
                  : "Le storie più popolari appariranno qui. Sii il primo a crearne una!"}
              </Text>
              {activeTab === "my" && (
                <Pressable
                  style={[styles.emptyButton, { backgroundColor: colors.primary }]}
                  onPress={handleCreatePress}
                >
                  <Text style={styles.emptyButtonText}>Crea la tua storia</Text>
                </Pressable>
              )}
            </View>
          }
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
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
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  createButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
  tabsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  tabText: {
    fontSize: 15,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 100,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  storyCard: {
    width: "48%",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  thumbnailContainer: {
    height: 120,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  thumbnailEmoji: {
    fontSize: 48,
  },
  newBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  newBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  storyInfo: {
    padding: 12,
  },
  storyTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  storyGenre: {
    fontSize: 12,
    marginBottom: 8,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  episodeText: {
    fontSize: 11,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  emptyText: {
    textAlign: "center",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 24,
  },
  emptyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
