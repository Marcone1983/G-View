import { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { trpc } from "@/lib/trpc";

const GENRES = [
  { id: "thriller", name: "Thriller", icon: "🔪", color: "#EF4444" },
  { id: "romance", name: "Romance", icon: "💕", color: "#EC4899" },
  { id: "scifi", name: "Sci-Fi", icon: "🚀", color: "#8B5CF6" },
  { id: "comedy", name: "Comedy", icon: "😂", color: "#FBBF24" },
  { id: "horror", name: "Horror", icon: "👻", color: "#1F2937" },
  { id: "drama", name: "Drama", icon: "🎭", color: "#3B82F6" },
  { id: "action", name: "Action", icon: "💥", color: "#F97316" },
  { id: "mystery", name: "Mystery", icon: "🔍", color: "#14B8A6" },
];

const DURATIONS = [
  { id: "short", name: "Breve", description: "2-3 min", minutes: 2 },
  { id: "medium", name: "Medio", description: "5-7 min", minutes: 5 },
  { id: "long", name: "Lungo", description: "10-15 min", minutes: 10 },
];

export default function CreateStoryScreen() {
  const colors = useColors();
  const [theme, setTheme] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<string>("medium");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState("");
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

  // Mutation per creare la storia
  const createStoryMutation = trpc.stories.create.useMutation({
    onSuccess: async (data) => {
      setGenerationStatus("Storia creata con successo!");
      
      // Salva la storia localmente
      const myStories = JSON.parse(await AsyncStorage.getItem("myStories") || "[]");
      const newStory = {
        id: data.storyId,
        title: `Storia: ${theme.substring(0, 30)}...`,
        genre: selectedGenre,
        totalEpisodes: 1,
        currentEpisode: 1,
        thumbnail: GENRES.find(g => g.id === selectedGenre)?.icon || "📖",
        theme: theme,
        status: "active",
        createdAt: new Date(),
        isNew: true,
      };
      myStories.unshift(newStory);
      await AsyncStorage.setItem("myStories", JSON.stringify(myStories));
      
      // Aggiorna statistiche
      const stats = JSON.parse(await AsyncStorage.getItem("userStats") || "{}");
      stats.storiesCreated = (stats.storiesCreated || 0) + 1;
      stats.xp = (stats.xp || 0) + 50;
      await AsyncStorage.setItem("userStats", JSON.stringify(stats));
      
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      
      setIsGenerating(false);
      
      // Naviga al player della storia
      router.replace({ pathname: "/story-player", params: { id: data.storyId.toString() } });
    },
    onError: (error) => {
      console.error("Errore creazione storia:", error);
      setIsGenerating(false);
      
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      
      Alert.alert(
        "Errore",
        "Si è verificato un errore durante la generazione della storia. Riprova.",
        [{ text: "OK" }]
      );
    },
  });

  const handleGenreSelect = (genreId: string) => {
    setSelectedGenre(genreId);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleDurationSelect = (durationId: string) => {
    setSelectedDuration(durationId);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleCreate = async () => {
    if (!theme.trim() || !selectedGenre || !visitorId) return;

    if (theme.trim().length < 10) {
      Alert.alert("Tema troppo breve", "Descrivi meglio il tema della tua storia (almeno 10 caratteri)");
      return;
    }

    setIsGenerating(true);
    setGenerationStatus("Inizializzazione AI...");
    
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    // Simula stati di generazione per UX
    const statusMessages = [
      "Analizzando il tema...",
      "Costruendo la trama...",
      "Generando personaggi...",
      "Scrivendo il primo episodio...",
      "Creando opzioni di voto...",
      "Finalizzando...",
    ];
    
    let statusIndex = 0;
    const statusInterval = setInterval(() => {
      if (statusIndex < statusMessages.length) {
        setGenerationStatus(statusMessages[statusIndex]);
        statusIndex++;
      }
    }, 2000);

    try {
      await createStoryMutation.mutateAsync({
        theme: theme.trim(),
        genre: selectedGenre,
        duration: selectedDuration as "short" | "medium" | "long",
        visitorId: visitorId,
      });
    } finally {
      clearInterval(statusInterval);
    }
  };

  const canCreate = theme.trim().length >= 10 && selectedGenre !== null && visitorId !== "";

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <View style={styles.header}>
        <Pressable
          style={({ pressed }) => [
            styles.closeButton,
            pressed && { opacity: 0.7 },
          ]}
          onPress={() => router.back()}
          disabled={isGenerating}
        >
          <IconSymbol name="xmark" size={24} color={isGenerating ? colors.muted : colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Crea AI Story
        </Text>
        <View style={styles.placeholder} />
      </View>

      {isGenerating ? (
        <View style={styles.generatingContainer}>
          <View style={[styles.generatingCard, { backgroundColor: colors.surface }]}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.generatingTitle, { color: colors.foreground }]}>
              Generazione in corso...
            </Text>
            <Text style={[styles.generatingStatus, { color: colors.primary }]}>
              {generationStatus}
            </Text>
            <Text style={[styles.generatingHint, { color: colors.muted }]}>
              L'AI sta creando una storia unica basata sul tuo tema.
              Questo potrebbe richiedere fino a 30 secondi.
            </Text>
            
            {/* Progress dots */}
            <View style={styles.progressDots}>
              {[0, 1, 2, 3, 4].map((i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    { backgroundColor: colors.primary, opacity: 0.3 + (i * 0.15) }
                  ]}
                />
              ))}
            </View>
          </View>
        </View>
      ) : (
        <>
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Theme Input */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Di cosa vuoi che parli la storia?
              </Text>
              <Text style={[styles.sectionSubtitle, { color: colors.muted }]}>
                Descrivi il tema, l'ambientazione o l'idea principale (min. 10 caratteri)
              </Text>
              <TextInput
                style={[
                  styles.themeInput,
                  {
                    backgroundColor: colors.surface,
                    borderColor: theme.length >= 10 ? colors.primary : colors.border,
                    color: colors.foreground,
                  },
                ]}
                placeholder="Es: Un detective che indaga su misteriose sparizioni in una città futuristica dove le persone scompaiono senza lasciare traccia..."
                placeholderTextColor={colors.muted}
                value={theme}
                onChangeText={setTheme}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                returnKeyType="done"
              />
              <Text style={[styles.charCount, { color: theme.length >= 10 ? colors.success : colors.muted }]}>
                {theme.length}/10 caratteri minimi
              </Text>
            </View>

            {/* Genre Selection */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Scegli il genere
              </Text>
              <View style={styles.genreGrid}>
                {GENRES.map((genre) => (
                  <Pressable
                    key={genre.id}
                    style={({ pressed }) => [
                      styles.genreCard,
                      {
                        backgroundColor:
                          selectedGenre === genre.id
                            ? genre.color + "30"
                            : colors.surface,
                        borderColor:
                          selectedGenre === genre.id ? genre.color : colors.border,
                      },
                      pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
                    ]}
                    onPress={() => handleGenreSelect(genre.id)}
                  >
                    <Text style={styles.genreIcon}>{genre.icon}</Text>
                    <Text
                      style={[
                        styles.genreName,
                        {
                          color:
                            selectedGenre === genre.id
                              ? genre.color
                              : colors.foreground,
                        },
                      ]}
                    >
                      {genre.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Duration Selection */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Durata episodio
              </Text>
              <View style={styles.durationRow}>
                {DURATIONS.map((duration) => (
                  <Pressable
                    key={duration.id}
                    style={({ pressed }) => [
                      styles.durationCard,
                      {
                        backgroundColor:
                          selectedDuration === duration.id
                            ? colors.primary + "20"
                            : colors.surface,
                        borderColor:
                          selectedDuration === duration.id
                            ? colors.primary
                            : colors.border,
                      },
                      pressed && { opacity: 0.8 },
                    ]}
                    onPress={() => handleDurationSelect(duration.id)}
                  >
                    <Text
                      style={[
                        styles.durationName,
                        {
                          color:
                            selectedDuration === duration.id
                              ? colors.primary
                              : colors.foreground,
                        },
                      ]}
                    >
                      {duration.name}
                    </Text>
                    <Text
                      style={[
                        styles.durationDesc,
                        {
                          color:
                            selectedDuration === duration.id
                              ? colors.primary
                              : colors.muted,
                        },
                      ]}
                    >
                      {duration.description}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Info Box */}
            <View
              style={[
                styles.infoBox,
                { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" },
              ]}
            >
              <Text style={styles.infoIcon}>✨</Text>
              <View style={styles.infoContent}>
                <Text style={[styles.infoTitle, { color: colors.foreground }]}>
                  Come funziona
                </Text>
                <Text style={[styles.infoText, { color: colors.muted }]}>
                  L'AI genererà il primo episodio basandosi sul tuo tema. Alla fine di ogni
                  episodio potrai votare per decidere come continua la storia!
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Create Button */}
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <Pressable
              style={({ pressed }) => [
                styles.createButton,
                {
                  backgroundColor: canCreate ? colors.primary : colors.muted,
                },
                pressed && canCreate && { opacity: 0.9, transform: [{ scale: 0.98 }] },
              ]}
              onPress={handleCreate}
              disabled={!canCreate}
            >
              <Text style={styles.createButtonText}>
                {canCreate ? "🚀 Genera la tua storia" : "Compila tutti i campi"}
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 6,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 12,
  },
  themeInput: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    minHeight: 120,
    lineHeight: 22,
  },
  charCount: {
    fontSize: 12,
    marginTop: 8,
    textAlign: "right",
  },
  genreGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  genreCard: {
    width: "23%",
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  genreIcon: {
    fontSize: 28,
  },
  genreName: {
    fontSize: 11,
    fontWeight: "600",
  },
  durationRow: {
    flexDirection: "row",
    gap: 10,
  },
  durationCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    gap: 4,
  },
  durationName: {
    fontSize: 15,
    fontWeight: "700",
  },
  durationDesc: {
    fontSize: 13,
  },
  infoBox: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  infoIcon: {
    fontSize: 24,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 20,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  createButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  createButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  generatingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  generatingCard: {
    width: "100%",
    padding: 32,
    borderRadius: 20,
    alignItems: "center",
    gap: 16,
  },
  generatingTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 8,
  },
  generatingStatus: {
    fontSize: 16,
    fontWeight: "600",
  },
  generatingHint: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  progressDots: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
