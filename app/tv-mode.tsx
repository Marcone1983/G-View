/**
 * TV Mode - Autoplay continuo senza interruzioni
 * Come una vera TV: i video si susseguono automaticamente
 */

import { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  ActivityIndicator,
  StatusBar,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { useKeepAwake } from "expo-keep-awake";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Image } from "expo-image";
import {
  getPersonalizedFeed,
  analyzeUserTastes,
  VideoData,
} from "@/lib/video-service";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const STORAGE_KEYS = {
  LIKED_IDS: "gview_liked_ids",
  DISLIKED_IDS: "gview_disliked_ids",
  PREFERRED_CATEGORIES: "gview_preferred_categories",
};

export default function TVModeScreen() {
  // Keep screen awake
  useKeepAwake();

  const router = useRouter();
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showControls, setShowControls] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [dislikedIds, setDislikedIds] = useState<string[]>([]);
  const controlsTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Animation values
  const controlsOpacity = useSharedValue(0);
  const likeScale = useSharedValue(1);
  const dislikeScale = useSharedValue(1);

  const currentVideo = videos[currentIndex];

  // Video player
  const player = useVideoPlayer(currentVideo?.videoUrl || "", (p) => {
    p.loop = false;
    p.play();
  });

  // Load data
  useEffect(() => {
    loadData();
  }, []);

  // Handle video end - auto advance
  useEffect(() => {
    if (!player) return;

    const subscription = player.addListener("playToEnd", () => {
      // Auto advance to next video
      goToNextVideo();
    });

    return () => subscription.remove();
  }, [player, currentIndex, videos.length]);

  // Update video source when index changes
  useEffect(() => {
    if (currentVideo && player) {
      player.replace(currentVideo.videoUrl);
      if (!isPaused) {
        player.play();
      }
    }
  }, [currentIndex, currentVideo]);

  const loadData = async () => {
    try {
      // Load preferences
      const [likedJson, dislikedJson, categoriesJson] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.LIKED_IDS),
        AsyncStorage.getItem(STORAGE_KEYS.DISLIKED_IDS),
        AsyncStorage.getItem(STORAGE_KEYS.PREFERRED_CATEGORIES),
      ]);

      const liked = likedJson ? JSON.parse(likedJson) : [];
      const disliked = dislikedJson ? JSON.parse(dislikedJson) : [];
      const categories = categoriesJson ? JSON.parse(categoriesJson) : [];

      setLikedIds(liked);
      setDislikedIds(disliked);

      // Analyze tastes
      const tastes = analyzeUserTastes(liked, disliked);

      // Get personalized feed
      const feed = getPersonalizedFeed(
        categories.length > 0 ? categories : tastes.preferredCategories,
        liked,
        disliked,
        tastes.dislikedTags
      );

      setVideos(feed);
      setIsLoading(false);
    } catch (error) {
      console.error("Error loading TV mode data:", error);
      setIsLoading(false);
    }
  };

  const goToNextVideo = useCallback(() => {
    if (currentIndex < videos.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Loop back to start
      setCurrentIndex(0);
    }
  }, [currentIndex, videos.length]);

  const goToPrevVideo = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const togglePause = useCallback(() => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (isPaused) {
      player.play();
    } else {
      player.pause();
    }
    setIsPaused(!isPaused);
  }, [isPaused, player]);

  const handleLike = async () => {
    if (!currentVideo) return;
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    likeScale.value = withSequence(
      withTiming(1.3, { duration: 100 }),
      withTiming(1, { duration: 100 })
    );

    const newLiked = [...likedIds, currentVideo.id];
    setLikedIds(newLiked);
    await AsyncStorage.setItem(STORAGE_KEYS.LIKED_IDS, JSON.stringify(newLiked));

    // Auto advance after like
    setTimeout(goToNextVideo, 300);
  };

  const handleDislike = async () => {
    if (!currentVideo) return;
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    dislikeScale.value = withSequence(
      withTiming(1.3, { duration: 100 }),
      withTiming(1, { duration: 100 })
    );

    const newDisliked = [...dislikedIds, currentVideo.id];
    setDislikedIds(newDisliked);
    await AsyncStorage.setItem(
      STORAGE_KEYS.DISLIKED_IDS,
      JSON.stringify(newDisliked)
    );

    // Remove from current list and advance
    setVideos((prev) => prev.filter((v) => v.id !== currentVideo.id));
    // Index stays same, next video slides in
  };

  const showControlsTemporarily = () => {
    setShowControls(true);
    controlsOpacity.value = withTiming(1, { duration: 200 });

    if (controlsTimeout.current) {
      clearTimeout(controlsTimeout.current);
    }

    controlsTimeout.current = setTimeout(() => {
      controlsOpacity.value = withTiming(0, { duration: 200 });
      setTimeout(() => setShowControls(false), 200);
    }, 3000);
  };

  const handleScreenPress = () => {
    if (showControls) {
      togglePause();
    } else {
      showControlsTemporarily();
    }
  };

  const handleExit = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.back();
  };

  const controlsAnimatedStyle = useAnimatedStyle(() => ({
    opacity: controlsOpacity.value,
  }));

  const likeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: likeScale.value }],
  }));

  const dislikeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: dislikeScale.value }],
  }));

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar hidden />
        <ActivityIndicator size="large" color="#9333EA" />
        <Text style={styles.loadingText}>Preparando la tua TV...</Text>
      </View>
    );
  }

  if (!currentVideo) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar hidden />
        <Text style={styles.loadingText}>Nessun video disponibile</Text>
        <Pressable style={styles.exitButtonCenter} onPress={handleExit}>
          <Text style={styles.exitButtonText}>Torna alla Home</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      {/* Video Player */}
      <Pressable style={styles.videoContainer} onPress={handleScreenPress}>
        <VideoView
          player={player}
          style={styles.video}
          contentFit="cover"
          nativeControls={false}
        />

        {/* Pause Overlay */}
        {isPaused && (
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(200)}
            style={styles.pauseOverlay}
          >
            <View style={styles.pauseIcon}>
              <IconSymbol name="pause.fill" size={60} color="#FFFFFF" />
            </View>
          </Animated.View>
        )}
      </Pressable>

      {/* Controls Overlay */}
      {showControls && (
        <Animated.View style={[styles.controlsOverlay, controlsAnimatedStyle]}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <Pressable
              style={({ pressed }) => [
                styles.exitButton,
                pressed && { opacity: 0.7 },
              ]}
              onPress={handleExit}
            >
              <IconSymbol name="xmark" size={24} color="#FFFFFF" />
            </Pressable>

            <View style={styles.tvModeIndicator}>
              <Image
                source={require("@/assets/images/gview-logo.png")}
                style={styles.logo}
                contentFit="contain"
              />
              <Text style={styles.tvModeText}>TV Mode</Text>
            </View>

            <View style={styles.videoCounter}>
              <Text style={styles.counterText}>
                {currentIndex + 1} / {videos.length}
              </Text>
            </View>
          </View>

          {/* Video Info */}
          <View style={styles.videoInfo}>
            <Text style={styles.channelName}>{currentVideo.channel}</Text>
            <Text style={styles.videoTitle}>{currentVideo.title}</Text>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{currentVideo.category}</Text>
            </View>
          </View>

          {/* Bottom Controls */}
          <View style={styles.bottomControls}>
            {/* Previous */}
            <Pressable
              style={({ pressed }) => [
                styles.controlButton,
                pressed && { opacity: 0.7 },
                currentIndex === 0 && styles.controlButtonDisabled,
              ]}
              onPress={goToPrevVideo}
              disabled={currentIndex === 0}
            >
              <IconSymbol name="chevron.left.forwardslash.chevron.right" size={28} color="#FFFFFF" />
              <Text style={styles.controlLabel}>Indietro</Text>
            </Pressable>

            {/* Dislike */}
            <Animated.View style={dislikeAnimatedStyle}>
              <Pressable
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.dislikeButton,
                  pressed && { opacity: 0.7 },
                ]}
                onPress={handleDislike}
              >
                <IconSymbol name="hand.thumbsdown.fill" size={32} color="#FFFFFF" />
                <Text style={styles.actionLabel}>Mai più</Text>
              </Pressable>
            </Animated.View>

            {/* Play/Pause */}
            <Pressable
              style={({ pressed }) => [
                styles.playPauseButton,
                pressed && { opacity: 0.7 },
              ]}
              onPress={togglePause}
            >
              <IconSymbol
                name={isPaused ? "play.fill" : "pause.fill"}
                size={40}
                color="#FFFFFF"
              />
            </Pressable>

            {/* Like */}
            <Animated.View style={likeAnimatedStyle}>
              <Pressable
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.likeButton,
                  pressed && { opacity: 0.7 },
                ]}
                onPress={handleLike}
              >
                <IconSymbol name="hand.thumbsup.fill" size={32} color="#FFFFFF" />
                <Text style={styles.actionLabel}>Mi piace</Text>
              </Pressable>
            </Animated.View>

            {/* Next */}
            <Pressable
              style={({ pressed }) => [
                styles.controlButton,
                pressed && { opacity: 0.7 },
              ]}
              onPress={goToNextVideo}
            >
              <IconSymbol name="forward.fill" size={28} color="#FFFFFF" />
              <Text style={styles.controlLabel}>Avanti</Text>
            </Pressable>
          </View>

          {/* AI Learning Indicator */}
          <View style={styles.aiIndicator}>
            <Text style={styles.aiText}>✨ L'AI sta imparando i tuoi gusti</Text>
          </View>
        </Animated.View>
      )}

      {/* Tap hint */}
      {!showControls && (
        <Animated.View
          entering={FadeIn.delay(2000).duration(500)}
          style={styles.tapHint}
        >
          <Text style={styles.tapHintText}>Tocca per i controlli</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#000000",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 16,
  },
  videoContainer: {
    flex: 1,
  },
  video: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  pauseIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(147, 51, 234, 0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "space-between",
    paddingTop: 50,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  exitButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  exitButtonCenter: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "#9333EA",
    borderRadius: 20,
  },
  exitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  tvModeIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(147, 51, 234, 0.8)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logo: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  tvModeText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  videoCounter: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  counterText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  videoInfo: {
    alignItems: "center",
  },
  channelName: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 14,
    marginBottom: 4,
  },
  videoTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: "rgba(147, 51, 234, 0.8)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  bottomControls: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  controlButton: {
    alignItems: "center",
    padding: 8,
  },
  controlButtonDisabled: {
    opacity: 0.3,
  },
  controlLabel: {
    color: "#FFFFFF",
    fontSize: 10,
    marginTop: 4,
  },
  actionButton: {
    alignItems: "center",
    padding: 12,
    borderRadius: 30,
    minWidth: 70,
  },
  likeButton: {
    backgroundColor: "rgba(34, 197, 94, 0.8)",
  },
  dislikeButton: {
    backgroundColor: "rgba(239, 68, 68, 0.8)",
  },
  actionLabel: {
    color: "#FFFFFF",
    fontSize: 10,
    marginTop: 4,
    fontWeight: "600",
  },
  playPauseButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(147, 51, 234, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  aiIndicator: {
    alignItems: "center",
  },
  aiText: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 12,
  },
  tapHint: {
    position: "absolute",
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  tapHintText: {
    color: "rgba(255, 255, 255, 0.5)",
    fontSize: 14,
  },
});
