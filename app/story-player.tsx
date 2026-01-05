import { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { trpc } from "@/lib/trpc";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface VoteOption {
  id: number;
  optionText: string;
  emoji: string;
  voteCount: number;
}

interface Episode {
  id: number;
  title: string;
  content: string;
  summary: string;
  episodeNumber: number;
  duration: number;
  voteOptions: VoteOption[];
}

interface Story {
  id: number;
  title: string;
  theme: string;
  genre: string;
  thumbnail: string;
  totalEpisodes: number;
  episodes: Episode[];
}

export default function StoryPlayerScreen() {
  const colors = useColors();
  const params = useLocalSearchParams();
  const storyId = parseInt(params.id as string);
  
  const [story, setStory] = useState<Story | null>(null);
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [selectedVote, setSelectedVote] = useState<number | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [visitorId, setVisitorId] = useState<string>("");
  const [showVoting, setShowVoting] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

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

  // Query per la storia
  const storyQuery = trpc.stories.get.useQuery(
    { id: storyId },
    {
      enabled: !!storyId && !isNaN(storyId),
    }
  );

  // Gestisci i dati della storia
  useEffect(() => {
    if (storyQuery.data) {
      setStory(storyQuery.data as unknown as Story);
      if (storyQuery.data.episodes && storyQuery.data.episodes.length > 0) {
        // Prendi l'ultimo episodio
        const latestEpisode = storyQuery.data.episodes[storyQuery.data.episodes.length - 1];
        setCurrentEpisode(latestEpisode as unknown as Episode);
      }
      setLoading(false);
    }
  }, [storyQuery.data]);

  useEffect(() => {
    if (storyQuery.error) {
      setLoading(false);
    }
  }, [storyQuery.error]);

  // Mutation per votare
  const voteMutation = trpc.stories.vote.useMutation({
    onSuccess: () => {
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    },
  });

  const handleVote = async (optionId: number) => {
    if (hasVoted || !visitorId) return;

    setSelectedVote(optionId);
    setHasVoted(true);

    // Aggiorna conteggio locale
    if (currentEpisode) {
      const updatedOptions = currentEpisode.voteOptions.map((opt) =>
        opt.id === optionId ? { ...opt, voteCount: opt.voteCount + 1 } : opt
      );
      setCurrentEpisode({ ...currentEpisode, voteOptions: updatedOptions });
    }

    // Invia voto al server
    try {
      await voteMutation.mutateAsync({
        optionId,
        visitorId,
      });
      
      // Aggiorna statistiche locali
      const stats = JSON.parse(await AsyncStorage.getItem("userStats") || "{}");
      stats.votesGiven = (stats.votesGiven || 0) + 1;
      stats.xp = (stats.xp || 0) + 10;
      await AsyncStorage.setItem("userStats", JSON.stringify(stats));
    } catch (error) {
      console.error("Errore nel voto:", error);
    }
  };

  const handleClose = () => {
    router.back();
  };

  const handleShowVoting = () => {
    setShowVoting(true);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const totalVotes = currentEpisode?.voteOptions?.reduce((sum, opt) => sum + opt.voteCount, 0) || 0;

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.muted }]}>
          Caricamento storia...
        </Text>
      </View>
    );
  }

  if (!story || !currentEpisode) {
    return (
      <View style={[styles.container, styles.errorContainer, { backgroundColor: colors.background }]}>
        <Text style={styles.errorEmoji}>📖</Text>
        <Text style={[styles.errorTitle, { color: colors.foreground }]}>
          Storia non trovata
        </Text>
        <Text style={[styles.errorText, { color: colors.muted }]}>
          La storia che stai cercando non esiste o è stata rimossa.
        </Text>
        <Pressable
          style={[styles.backButton, { backgroundColor: colors.primary }]}
          onPress={handleClose}
        >
          <Text style={styles.backButtonText}>Torna alle Stories</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          style={({ pressed }) => [
            styles.closeButton,
            { backgroundColor: colors.surface },
            pressed && { opacity: 0.7 },
          ]}
          onPress={handleClose}
        >
          <IconSymbol name="xmark" size={20} color={colors.foreground} />
        </Pressable>
        <View style={styles.episodeInfo}>
          <Text style={[styles.episodeTitle, { color: colors.muted }]}>
            Episodio {currentEpisode.episodeNumber}
          </Text>
          <Text style={[styles.storyTitle, { color: colors.foreground }]} numberOfLines={1}>
            {story.title}
          </Text>
        </View>
        <View style={[styles.genreBadge, { backgroundColor: colors.primary + "20" }]}>
          <Text style={[styles.genreText, { color: colors.primary }]}>
            {story.genre}
          </Text>
        </View>
      </View>

      {/* Story Content */}
      <ScrollView
        style={styles.contentScroll}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        onScroll={(e) => {
          const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
          const progress = (contentOffset.y / (contentSize.height - layoutMeasurement.height)) * 100;
          setReadProgress(Math.min(100, Math.max(0, progress)));
        }}
        scrollEventThrottle={16}
      >
        <View style={styles.episodeHeader}>
          <Text style={styles.thumbnail}>{story.thumbnail}</Text>
          <Text style={[styles.episodeTitleLarge, { color: colors.foreground }]}>
            {currentEpisode.title}
          </Text>
          <Text style={[styles.readTime, { color: colors.muted }]}>
            ⏱️ {currentEpisode.duration} min di lettura
          </Text>
        </View>

        <Text style={[styles.storyContent, { color: colors.foreground }]}>
          {currentEpisode.content}
        </Text>

        {/* Vote Button */}
        {!showVoting && currentEpisode.voteOptions && currentEpisode.voteOptions.length > 0 && (
          <Pressable
            style={[styles.voteButton, { backgroundColor: colors.primary }]}
            onPress={handleShowVoting}
          >
            <Text style={styles.voteButtonText}>🗳️ Vota per il prossimo episodio</Text>
          </Pressable>
        )}
      </ScrollView>

      {/* Progress Bar */}
      <View style={[styles.progressContainer, { backgroundColor: colors.surface }]}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${readProgress}%`, backgroundColor: colors.primary },
            ]}
          />
        </View>
        <Text style={[styles.progressText, { color: colors.muted }]}>
          {Math.round(readProgress)}% letto
        </Text>
      </View>

      {/* Voting Overlay */}
      {showVoting && currentEpisode.voteOptions && (
        <View style={styles.votingOverlay}>
          <View style={[styles.votingCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.votingTitle, { color: colors.foreground }]}>
              🗳️ Cosa dovrebbe succedere dopo?
            </Text>
            <Text style={[styles.votingSubtitle, { color: colors.muted }]}>
              Il tuo voto influenzerà il prossimo episodio!
            </Text>

            <View style={styles.voteOptions}>
              {currentEpisode.voteOptions.map((option) => {
                const percentage =
                  totalVotes > 0
                    ? Math.round((option.voteCount / totalVotes) * 100)
                    : 0;
                const isSelected = selectedVote === option.id;

                return (
                  <Pressable
                    key={option.id}
                    style={({ pressed }) => [
                      styles.voteOption,
                      {
                        backgroundColor: isSelected
                          ? colors.primary + "20"
                          : colors.background,
                        borderColor: isSelected ? colors.primary : colors.border,
                      },
                      pressed && !hasVoted && { opacity: 0.8 },
                    ]}
                    onPress={() => handleVote(option.id)}
                    disabled={hasVoted}
                  >
                    <View style={styles.voteOptionContent}>
                      <Text style={styles.voteEmoji}>{option.emoji}</Text>
                      <Text
                        style={[
                          styles.voteText,
                          {
                            color: isSelected
                              ? colors.primary
                              : colors.foreground,
                          },
                        ]}
                      >
                        {option.optionText}
                      </Text>
                    </View>
                    {hasVoted && (
                      <View style={styles.voteResult}>
                        <View
                          style={[
                            styles.voteBar,
                            {
                              width: `${percentage}%`,
                              backgroundColor: isSelected
                                ? colors.primary
                                : colors.muted + "40",
                            },
                          ]}
                        />
                        <Text
                          style={[
                            styles.votePercentage,
                            {
                              color: isSelected ? colors.primary : colors.muted,
                            },
                          ]}
                        >
                          {percentage}%
                        </Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            {hasVoted && (
              <View style={[styles.votedMessage, { backgroundColor: colors.success + "15" }]}>
                <IconSymbol name="checkmark" size={20} color={colors.success} />
                <Text style={[styles.votedText, { color: colors.success }]}>
                  Voto registrato! Il prossimo episodio sarà generato presto.
                </Text>
              </View>
            )}

            <Pressable
              style={({ pressed }) => [
                styles.continueButton,
                { backgroundColor: hasVoted ? colors.primary : colors.muted },
                pressed && { opacity: 0.9 },
              ]}
              onPress={handleClose}
            >
              <Text style={styles.continueButtonText}>
                {hasVoted ? "Torna alle Stories" : "Salta votazione"}
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  errorText: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: 24,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 24,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 50,
    borderBottomWidth: 1,
    gap: 12,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  episodeInfo: {
    flex: 1,
  },
  episodeTitle: {
    fontSize: 12,
    fontWeight: "600",
  },
  storyTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  genreBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  genreText: {
    fontSize: 12,
    fontWeight: "600",
  },
  contentScroll: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  episodeHeader: {
    alignItems: "center",
    marginBottom: 24,
  },
  thumbnail: {
    fontSize: 48,
    marginBottom: 12,
  },
  episodeTitleLarge: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  readTime: {
    fontSize: 14,
  },
  storyContent: {
    fontSize: 17,
    lineHeight: 28,
    textAlign: "justify",
  },
  voteButton: {
    marginTop: 32,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  voteButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  progressContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(0,0,0,0.1)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    fontWeight: "600",
    width: 60,
  },
  votingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  votingCard: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
  },
  votingTitle: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  votingSubtitle: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
  },
  voteOptions: {
    gap: 12,
    marginBottom: 20,
  },
  voteOption: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    overflow: "hidden",
  },
  voteOptionContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  voteEmoji: {
    fontSize: 24,
  },
  voteText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
  },
  voteResult: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  voteBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
  },
  votePercentage: {
    fontSize: 14,
    fontWeight: "700",
    width: 45,
    textAlign: "right",
  },
  votedMessage: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  votedText: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  continueButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  continueButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
