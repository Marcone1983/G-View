import { FlatList, Text, View, Pressable, StyleSheet, TextInput, Share, Alert } from "react-native";
import { useState, useEffect } from "react";
import { router } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getVideosByCategory, getAllCategories, VideoData } from "@/lib/video-service";
import { Image } from "react-native";

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  videoCount: number;
}

interface TrendingTopic {
  id: string;
  title: string;
  views: string;
  category: string;
}

// Categorie con icone e colori
const CATEGORY_META: Record<string, { icon: string; color: string }> = {
  "Notizie": { icon: "📰", color: "#EF4444" },
  "Sport": { icon: "⚽", color: "#22C55E" },
  "Intrattenimento": { icon: "🎬", color: "#8B5CF6" },
  "Musica": { icon: "🎵", color: "#EC4899" },
  "Gaming": { icon: "🎮", color: "#06B6D4" },
  "Tecnologia": { icon: "💻", color: "#F59E0B" },
  "Cucina": { icon: "🍳", color: "#F97316" },
  "Viaggi": { icon: "✈️", color: "#3B82F6" },
  "Fitness": { icon: "💪", color: "#10B981" },
  "Arte": { icon: "🎨", color: "#A855F7" },
  "Scienza": { icon: "🔬", color: "#14B8A6" },
  "Comedy": { icon: "😂", color: "#FBBF24" },
  "Natura": { icon: "🌿", color: "#22C55E" },
};

export default function DiscoverScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  const [searchResults, setSearchResults] = useState<VideoData[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Carica categorie con conteggio video
  useEffect(() => {
    const allCategories = getAllCategories();
    const categoriesWithMeta = allCategories.map((cat, index) => {
      const meta = CATEGORY_META[cat.name] || { icon: "📁", color: "#6B7280" };
      return {
        id: (index + 1).toString(),
        name: cat.name,
        icon: meta.icon,
        color: meta.color,
        videoCount: cat.count,
      };
    });
    setCategories(categoriesWithMeta);

    // Genera trending topics basati sui video più popolari
    const allVideos = getVideosByCategory("Per Te");
    const sortedByLikes = [...allVideos].sort((a, b) => b.likes - a.likes).slice(0, 5);
    const trending = sortedByLikes.map((video, index) => ({
      id: video.id,
      title: video.title,
      views: formatViews(video.likes * 10), // Stima views
      category: video.category,
    }));
    setTrendingTopics(trending);
  }, []);

  // Cerca video quando cambia la query
  useEffect(() => {
    if (searchQuery.trim().length > 2) {
      setIsSearching(true);
      const allVideos = getVideosByCategory("Per Te");
      const results = allVideos.filter(
        (video) =>
          video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          video.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          video.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          video.channel.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(results);
    } else {
      setIsSearching(false);
      setSearchResults([]);
    }
  }, [searchQuery]);

  const formatViews = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(0) + "K";
    }
    return num.toString();
  };

  const handleCategoryPress = async (category: Category) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    // Salva la categoria selezionata e naviga alla home
    await AsyncStorage.setItem("selectedCategory", category.name);
    
    // Naviga alla home con la categoria selezionata
    router.push({
      pathname: "/(tabs)",
      params: { category: category.name },
    });
  };

  const handleTrendingPress = async (topic: TrendingTopic) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    // Naviga alla home con la categoria del topic
    await AsyncStorage.setItem("selectedCategory", topic.category);
    router.push({
      pathname: "/(tabs)",
      params: { category: topic.category },
    });
  };

  const handleSearchResultPress = (video: VideoData) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    // Per ora naviga alla categoria del video
    AsyncStorage.setItem("selectedCategory", video.category);
    router.push({
      pathname: "/(tabs)",
      params: { category: video.category },
    });
  };

  const handleShareCategory = async (category: Category) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    try {
      await Share.share({
        message: `Guarda i migliori video di ${category.name} su GTV! ${category.icon}\n\n${category.videoCount} video disponibili`,
        title: `GTV - ${category.name}`,
      });
    } catch (error) {
      console.error("Errore condivisione:", error);
    }
  };

  const renderCategory = ({ item }: { item: Category }) => (
    <Pressable
      style={({ pressed }) => [
        styles.categoryCard,
        { backgroundColor: item.color + "15", borderColor: item.color + "30" },
        pressed && { opacity: 0.7, transform: [{ scale: 0.97 }] },
      ]}
      onPress={() => handleCategoryPress(item)}
      onLongPress={() => handleShareCategory(item)}
    >
      <Text style={styles.categoryIcon}>{item.icon}</Text>
      <Text style={[styles.categoryName, { color: colors.foreground }]}>{item.name}</Text>
      <Text style={[styles.categoryCount, { color: item.color }]}>
        {item.videoCount} video
      </Text>
    </Pressable>
  );

  const renderTrendingTopic = ({ item, index }: { item: TrendingTopic; index: number }) => (
    <Pressable
      style={({ pressed }) => [
        styles.trendingItem,
        { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && { opacity: 0.8 },
      ]}
      onPress={() => handleTrendingPress(item)}
    >
      <Text style={[styles.trendingRank, { color: colors.primary }]}>#{index + 1}</Text>
      <View style={styles.trendingInfo}>
        <Text style={[styles.trendingTitle, { color: colors.foreground }]} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={[styles.trendingViews, { color: colors.muted }]}>
          {item.views} views • {item.category}
        </Text>
      </View>
      <IconSymbol name="chevron.right" size={20} color={colors.muted} />
    </Pressable>
  );

  const renderSearchResult = ({ item }: { item: VideoData }) => (
    <Pressable
      style={({ pressed }) => [
        styles.searchResultItem,
        { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && { opacity: 0.8 },
      ]}
      onPress={() => handleSearchResultPress(item)}
    >
      <View style={[styles.searchResultThumb, { backgroundColor: colors.primary + "20" }]}>
        <Text style={styles.searchResultIcon}>
          {CATEGORY_META[item.category]?.icon || "🎬"}
        </Text>
      </View>
      <View style={styles.searchResultInfo}>
        <Text style={[styles.searchResultTitle, { color: colors.foreground }]} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={[styles.searchResultMeta, { color: colors.muted }]}>
          {item.channel} • {item.category}
        </Text>
      </View>
    </Pressable>
  );

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Image
          source={require("@/assets/images/gview-logo.png")}
          style={styles.headerLogo}
          resizeMode="contain"
        />
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Discover</Text>
      </View>

      <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder="Cerca video, canali, categorie..."
          placeholderTextColor={colors.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery("")}>
            <IconSymbol name="xmark" size={18} color={colors.muted} />
          </Pressable>
        )}
      </View>

      {isSearching ? (
        // Risultati ricerca
        <FlatList
          data={searchResults}
          renderItem={renderSearchResult}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={[styles.searchResultsHeader, { color: colors.muted }]}>
              {searchResults.length} risultati per "{searchQuery}"
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.emptySearch}>
              <Text style={styles.emptySearchIcon}>🔍</Text>
              <Text style={[styles.emptySearchText, { color: colors.muted }]}>
                Nessun risultato trovato per "{searchQuery}"
              </Text>
            </View>
          }
        />
      ) : (
        // Vista normale con categorie e trending
        <FlatList
          ListHeaderComponent={
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Categorie
              </Text>
              <FlatList
                data={categories}
                renderItem={renderCategory}
                keyExtractor={(item) => item.id}
                numColumns={3}
                columnWrapperStyle={styles.categoryRow}
                scrollEnabled={false}
                contentContainerStyle={styles.categoriesContainer}
              />

              <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 24 }]}>
                🔥 Trending Now
              </Text>
            </>
          }
          data={trendingTopics}
          renderItem={renderTrendingTopic}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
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
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  categoriesContainer: {
    gap: 10,
  },
  categoryRow: {
    justifyContent: "space-between",
    marginBottom: 10,
  },
  categoryCard: {
    width: "31%",
    aspectRatio: 0.9,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    padding: 8,
  },
  categoryIcon: {
    fontSize: 28,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  categoryCount: {
    fontSize: 10,
    fontWeight: "500",
  },
  trendingItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  trendingRank: {
    fontSize: 18,
    fontWeight: "bold",
    width: 36,
  },
  trendingInfo: {
    flex: 1,
  },
  trendingTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  trendingViews: {
    fontSize: 13,
  },
  searchResultsHeader: {
    fontSize: 14,
    marginBottom: 16,
  },
  searchResultItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  searchResultThumb: {
    width: 60,
    height: 60,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  searchResultIcon: {
    fontSize: 24,
  },
  searchResultInfo: {
    flex: 1,
  },
  searchResultTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  searchResultMeta: {
    fontSize: 12,
  },
  emptySearch: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptySearchIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptySearchText: {
    fontSize: 15,
    textAlign: "center",
  },
});
