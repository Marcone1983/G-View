import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Dimensions,
  FlatList,
  ViewToken,
  Share,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { 
  getVideosByCategory, 
  getPersonalizedFeed, 
  analyzeUserTastes,
  VideoData 
} from "@/lib/video-service";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");
const VIDEO_HEIGHT = SCREEN_HEIGHT - 140;

// Tutte le categorie disponibili
const ALL_CATEGORIES = [
  "Per Te",
  "Notizie",
  "Sport",
  "Intrattenimento",
  "Musica",
  "Gaming",
  "Tecnologia",
  "Cucina",
  "Viaggi",
  "Fitness",
  "Arte",
  "Scienza",
  "Comedy",
  "Natura",
];

function VideoCard({
  item,
  isActive,
  onThumbUp,
  onThumbDown,
  onSave,
}: {
  item: VideoData;
  isActive: boolean;
  onThumbUp: (id: string) => void;
  onThumbDown: (id: string) => void;
  onSave: (id: string) => void;
}) {
  const colors = useColors();
  const [thumbUp, setThumbUp] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(item.likes);

  const player = useVideoPlayer(item.videoUrl, (player) => {
    player.loop = true;
    player.muted = false;
  });

  // Control playback based on visibility
  useEffect(() => {
    if (isActive) {
      player.play();
    } else {
      player.pause();
    }
  }, [isActive, player]);

  const handleThumbUp = async () => {
    const newThumbUp = !thumbUp;
    setThumbUp(newThumbUp);
    setLikeCount(prev => newThumbUp ? prev + 1 : prev - 1);
    
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    if (newThumbUp) {
      onThumbUp(item.id);
    }
  };

  const handleThumbDown = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    
    // Mostra feedback visivo
    Alert.alert(
      "Video nascosto",
      "Non vedrai più questo tipo di contenuto. L'AI sta imparando i tuoi gusti!",
      [{ text: "OK" }]
    );
    
    onThumbDown(item.id);
  };

  const handleSave = async () => {
    const newSaved = !saved;
    setSaved(newSaved);
    
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    if (newSaved) {
      onSave(item.id);
    }
  };

  const handleShare = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    try {
      await Share.share({
        message: `Guarda "${item.title}" su GView! 📺\n\n${item.description}`,
        title: item.title,
      });
    } catch (error) {
      console.error("Errore condivisione:", error);
    }
  };

  const formatLikes = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <View style={[styles.videoContainer, { height: VIDEO_HEIGHT }]}>
      <VideoView
        player={player}
        style={styles.video}
        contentFit="cover"
        nativeControls={false}
      />

      {/* Gradient overlay for text readability */}
      <View style={styles.gradientOverlay} />

      {/* Video Info */}
      <View style={styles.videoInfo}>
        <View style={styles.channelRow}>
          <View style={[styles.channelAvatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.channelAvatarText}>
              {item.channel.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.channelInfo}>
            <Text style={styles.channelName}>{item.channel}</Text>
            <Text style={styles.categoryTag}>{item.category}</Text>
          </View>
        </View>
        <Text style={styles.videoTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.videoDescription} numberOfLines={1}>
          {item.description}
        </Text>
      </View>

      {/* Action Buttons - Pollice Su/Giù */}
      <View style={styles.actionButtons}>
        {/* Pollice Su */}
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] },
          ]}
          onPress={handleThumbUp}
        >
          <IconSymbol
            name="hand.thumbsup.fill"
            size={32}
            color={thumbUp ? "#22C55E" : "#fff"}
          />
          <Text style={[styles.actionText, thumbUp && { color: "#22C55E" }]}>
            {formatLikes(likeCount)}
          </Text>
        </Pressable>

        {/* Pollice Giù */}
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] },
          ]}
          onPress={handleThumbDown}
        >
          <IconSymbol
            name="hand.thumbsdown.fill"
            size={32}
            color="#fff"
          />
          <Text style={styles.actionText}>Mai più</Text>
        </Pressable>

        {/* Salva */}
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] },
          ]}
          onPress={handleSave}
        >
          <IconSymbol
            name="bookmark.fill"
            size={28}
            color={saved ? colors.primary : "#fff"}
          />
          <Text style={styles.actionText}>{saved ? "Salvato" : "Salva"}</Text>
        </Pressable>

        {/* Condividi */}
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] },
          ]}
          onPress={handleShare}
        >
          <IconSymbol name="paperplane.fill" size={28} color="#fff" />
          <Text style={styles.actionText}>Condividi</Text>
        </Pressable>
      </View>

      {/* AI Learning Badge */}
      <View style={[styles.aiBadge, { backgroundColor: colors.primary + "CC" }]}>
        <Text style={styles.aiBadgeText}>✨ L'AI impara i tuoi gusti</Text>
      </View>

      {/* Duration Badge */}
      <View style={styles.durationBadge}>
        <Text style={styles.durationText}>{item.duration}</Text>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("Per Te");
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [userPreferences, setUserPreferences] = useState<string[]>([]);
  const [likedVideoIds, setLikedVideoIds] = useState<string[]>([]);
  const [dislikedVideoIds, setDislikedVideoIds] = useState<string[]>([]);
  const [dislikedTags, setDislikedTags] = useState<string[]>([]);

  // Carica preferenze e cronologia utente
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const prefs = await AsyncStorage.getItem("userPreferences");
        if (prefs) {
          const parsed = JSON.parse(prefs);
          setUserPreferences(parsed.categories || []);
        }
        
        const liked = await AsyncStorage.getItem("likedVideoIds");
        if (liked) {
          setLikedVideoIds(JSON.parse(liked));
        }
        
        const disliked = await AsyncStorage.getItem("dislikedVideoIds");
        if (disliked) {
          setDislikedVideoIds(JSON.parse(disliked));
        }
        
        const tags = await AsyncStorage.getItem("dislikedTags");
        if (tags) {
          setDislikedTags(JSON.parse(tags));
        }
      } catch (error) {
        console.error("Errore caricamento dati utente:", error);
      }
    };
    loadUserData();
  }, []);

  // Carica video quando cambia categoria o preferenze
  useEffect(() => {
    setLoading(true);
    
    let newVideos: VideoData[];
    if (selectedCategory === "Per Te") {
      // Feed personalizzato con AI learning
      newVideos = getPersonalizedFeed(
        userPreferences,
        likedVideoIds,
        dislikedVideoIds,
        dislikedTags
      );
    } else {
      // Categoria specifica, escludi video con pollice giù
      newVideos = getVideosByCategory(selectedCategory, dislikedVideoIds);
    }
    
    setVideos(newVideos);
    setActiveIndex(0);
    setLoading(false);
  }, [selectedCategory, userPreferences, likedVideoIds, dislikedVideoIds, dislikedTags]);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setActiveIndex(viewableItems[0].index);
      }
    },
    []
  );

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50,
  };

  const handleThumbUp = async (id: string) => {
    // Aggiungi ai video piaciuti
    const newLiked = [...likedVideoIds, id];
    setLikedVideoIds(newLiked);
    await AsyncStorage.setItem("likedVideoIds", JSON.stringify(newLiked));
    
    // Aggiorna statistiche utente
    const stats = await AsyncStorage.getItem("userStats");
    const parsed = stats ? JSON.parse(stats) : { videosLiked: 0, xp: 0 };
    parsed.videosLiked = (parsed.videosLiked || 0) + 1;
    parsed.xp = (parsed.xp || 0) + 5;
    await AsyncStorage.setItem("userStats", JSON.stringify(parsed));
    
    // Analizza gusti e aggiorna preferenze
    const tastes = analyzeUserTastes(newLiked, dislikedVideoIds);
    if (tastes.preferredCategories.length > 0) {
      const prefs = { categories: tastes.preferredCategories };
      await AsyncStorage.setItem("userPreferences", JSON.stringify(prefs));
      setUserPreferences(tastes.preferredCategories);
    }
  };

  const handleThumbDown = async (id: string) => {
    // Aggiungi alla blacklist (mai più mostrato)
    const newDisliked = [...dislikedVideoIds, id];
    setDislikedVideoIds(newDisliked);
    await AsyncStorage.setItem("dislikedVideoIds", JSON.stringify(newDisliked));
    
    // Analizza gusti e aggiorna tag da evitare
    const tastes = analyzeUserTastes(likedVideoIds, newDisliked);
    if (tastes.dislikedTags.length > 0) {
      setDislikedTags(tastes.dislikedTags);
      await AsyncStorage.setItem("dislikedTags", JSON.stringify(tastes.dislikedTags));
    }
    
    // Rimuovi il video dalla lista corrente
    setVideos(prev => prev.filter(v => v.id !== id));
    
    // Aggiorna statistiche
    const stats = await AsyncStorage.getItem("userStats");
    const parsed = stats ? JSON.parse(stats) : { videosSkipped: 0 };
    parsed.videosSkipped = (parsed.videosSkipped || 0) + 1;
    await AsyncStorage.setItem("userStats", JSON.stringify(parsed));
  };

  const handleSave = async (id: string) => {
    // Aggiorna statistiche utente
    const stats = await AsyncStorage.getItem("userStats");
    const parsed = stats ? JSON.parse(stats) : { videosSaved: 0, xp: 0 };
    parsed.videosSaved = (parsed.videosSaved || 0) + 1;
    parsed.xp = (parsed.xp || 0) + 3;
    await AsyncStorage.setItem("userStats", JSON.stringify(parsed));
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const renderVideoItem = ({ item, index }: { item: VideoData; index: number }) => (
    <VideoCard
      item={item}
      isActive={index === activeIndex}
      onThumbUp={handleThumbUp}
      onThumbDown={handleThumbDown}
      onSave={handleSave}
    />
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer, { backgroundColor: "#000" }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>L'AI sta preparando i tuoi contenuti...</Text>
      </View>
    );
  }

  const handleTVMode = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push("/tv-mode");
  };

  return (
    <View style={[styles.container, { backgroundColor: "#000" }]}>
      {/* GView Logo Header */}
      <View style={styles.logoHeader}>
        <Image
          source={require("@/assets/images/gview-logo.png")}
          style={styles.headerLogo}
          resizeMode="contain"
        />
        
        {/* TV Mode Button */}
        <Pressable
          style={({ pressed }) => [
            styles.tvModeButton,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.8, transform: [{ scale: 0.95 }] },
          ]}
          onPress={handleTVMode}
        >
          <IconSymbol name="play.tv.fill" size={18} color="#fff" />
          <Text style={styles.tvModeText}>TV Mode</Text>
        </Pressable>
      </View>

      {/* Category Pills - Fixed at top */}
      <View style={styles.categoryContainer}>
        <FlatList
          data={ALL_CATEGORIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [
                styles.categoryPill,
                {
                  backgroundColor:
                    selectedCategory === item ? colors.primary : "rgba(255,255,255,0.15)",
                },
                pressed && { opacity: 0.8 },
              ]}
              onPress={() => handleCategoryChange(item)}
            >
              <Text
                style={[
                  styles.categoryText,
                  { color: selectedCategory === item ? "#fff" : "rgba(255,255,255,0.8)" },
                ]}
              >
                {item}
              </Text>
            </Pressable>
          )}
          keyExtractor={(item) => item}
        />
      </View>

      {/* Video Feed */}
      {videos.length > 0 ? (
        <FlatList
          data={videos}
          renderItem={renderVideoItem}
          keyExtractor={(item) => item.id}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          snapToInterval={VIDEO_HEIGHT}
          decelerationRate="fast"
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          contentContainerStyle={{ paddingTop: 100 }}
          getItemLayout={(_, index) => ({
            length: VIDEO_HEIGHT,
            offset: VIDEO_HEIGHT * index + 100,
            index,
          })}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🎬</Text>
          <Text style={[styles.emptyTitle, { color: "#fff" }]}>
            Nessun video disponibile
          </Text>
          <Text style={[styles.emptyText, { color: "rgba(255,255,255,0.7)" }]}>
            {dislikedVideoIds.length > 0 
              ? "Hai nascosto molti video. L'AI sta cercando contenuti più adatti a te!"
              : "Prova a selezionare un'altra categoria"}
          </Text>
          <Pressable
            style={[styles.emptyButton, { backgroundColor: colors.primary }]}
            onPress={() => setSelectedCategory("Per Te")}
          >
            <Text style={styles.emptyButtonText}>Torna a Per Te</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  logoHeader: {
    position: "absolute",
    top: 8,
    left: 12,
    right: 12,
    zIndex: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLogo: {
    width: 44,
    height: 44,
  },
  tvModeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  tvModeText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    marginTop: 16,
    fontSize: 16,
  },
  categoryContainer: {
    position: "absolute",
    top: 56,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  categoryList: {
    paddingHorizontal: 12,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "600",
  },
  videoContainer: {
    width: SCREEN_WIDTH,
    position: "relative",
  },
  video: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  gradientOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 200,
    backgroundColor: "transparent",
    opacity: 0.8,
  },
  videoInfo: {
    position: "absolute",
    bottom: 100,
    left: 16,
    right: 80,
  },
  channelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  channelAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  channelAvatarText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  channelInfo: {
    marginLeft: 10,
  },
  channelName: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  categoryTag: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    marginTop: 2,
  },
  videoTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  videoDescription: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  actionButtons: {
    position: "absolute",
    right: 12,
    bottom: 120,
    alignItems: "center",
    gap: 20,
  },
  actionButton: {
    alignItems: "center",
    gap: 4,
  },
  actionText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  aiBadge: {
    position: "absolute",
    top: 10,
    right: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  aiBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  durationBadge: {
    position: "absolute",
    bottom: 80,
    left: 16,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  durationText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: 100,
  },
  emptyIcon: {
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
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  emptyButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});
