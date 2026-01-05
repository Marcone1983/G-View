import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Dimensions,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

const CATEGORIES: Category[] = [
  { id: "news", name: "Notizie", icon: "📰", color: "#EF4444" },
  { id: "sports", name: "Sport", icon: "⚽", color: "#22C55E" },
  { id: "entertainment", name: "Intrattenimento", icon: "🎬", color: "#8B5CF6" },
  { id: "music", name: "Musica", icon: "🎵", color: "#EC4899" },
  { id: "gaming", name: "Gaming", icon: "🎮", color: "#06B6D4" },
  { id: "tech", name: "Tecnologia", icon: "💻", color: "#F59E0B" },
  { id: "cooking", name: "Cucina", icon: "🍳", color: "#F97316" },
  { id: "travel", name: "Viaggi", icon: "✈️", color: "#3B82F6" },
  { id: "fitness", name: "Fitness", icon: "💪", color: "#10B981" },
  { id: "art", name: "Arte", icon: "🎨", color: "#A855F7" },
  { id: "science", name: "Scienza", icon: "🔬", color: "#14B8A6" },
  { id: "comedy", name: "Comedy", icon: "😂", color: "#FBBF24" },
];

const WATCH_TIMES = [
  { id: "short", name: "15-30 min", description: "Ho poco tempo", icon: "⚡" },
  { id: "medium", name: "1-2 ore", description: "Tempo medio", icon: "☕" },
  { id: "long", name: "2+ ore", description: "Maratona!", icon: "🍿" },
];

export default function OnboardingScreen() {
  const colors = useColors();
  const [step, setStep] = useState(0);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedWatchTime, setSelectedWatchTime] = useState<string | null>(null);

  const progress = useSharedValue(0);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  const handleCategoryToggle = (categoryId: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleWatchTimeSelect = (timeId: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedWatchTime(timeId);
  };

  const handleNext = async () => {
    if (step === 0 && selectedCategories.length >= 3) {
      setStep(1);
      progress.value = withTiming(50, { duration: 300 });
    } else if (step === 1 && selectedWatchTime) {
      progress.value = withTiming(100, { duration: 300 });
      
      // Save preferences
      await AsyncStorage.setItem(
        "userPreferences",
        JSON.stringify({
          categories: selectedCategories,
          watchTime: selectedWatchTime,
          onboardingComplete: true,
        })
      );

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      // Navigate to main app
      router.replace("/(tabs)");
    }
  };

  const canProceed =
    (step === 0 && selectedCategories.length >= 3) ||
    (step === 1 && selectedWatchTime !== null);

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
          <Animated.View
            style={[
              styles.progressFill,
              { backgroundColor: colors.primary },
              progressStyle,
            ]}
          />
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {step === 0 ? (
          <>
            {/* Step 1: Categories */}
            <View style={styles.header}>
              <Text style={styles.welcomeEmoji}>👋</Text>
              <Text style={[styles.title, { color: colors.foreground }]}>
                Benvenuto su AI TV!
              </Text>
              <Text style={[styles.subtitle, { color: colors.muted }]}>
                Seleziona almeno 3 categorie che ti interessano.
                L'AI personalizzerà i contenuti per te.
              </Text>
            </View>

            <View style={styles.categoriesGrid}>
              {CATEGORIES.map((category) => {
                const isSelected = selectedCategories.includes(category.id);
                return (
                  <Pressable
                    key={category.id}
                    style={({ pressed }) => [
                      styles.categoryCard,
                      {
                        backgroundColor: isSelected
                          ? category.color + "25"
                          : colors.surface,
                        borderColor: isSelected ? category.color : colors.border,
                      },
                      pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
                    ]}
                    onPress={() => handleCategoryToggle(category.id)}
                  >
                    <Text style={styles.categoryIcon}>{category.icon}</Text>
                    <Text
                      style={[
                        styles.categoryName,
                        { color: isSelected ? category.color : colors.foreground },
                      ]}
                    >
                      {category.name}
                    </Text>
                    {isSelected && (
                      <View
                        style={[
                          styles.checkmark,
                          { backgroundColor: category.color },
                        ]}
                      >
                        <Text style={styles.checkmarkText}>✓</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.selectionCount, { color: colors.muted }]}>
              {selectedCategories.length}/3 categorie selezionate
              {selectedCategories.length < 3 && " (minimo 3)"}
            </Text>
          </>
        ) : (
          <>
            {/* Step 2: Watch Time */}
            <View style={styles.header}>
              <Text style={styles.welcomeEmoji}>⏰</Text>
              <Text style={[styles.title, { color: colors.foreground }]}>
                Quanto tempo hai?
              </Text>
              <Text style={[styles.subtitle, { color: colors.muted }]}>
                Ci aiuta a suggerirti contenuti della giusta durata.
              </Text>
            </View>

            <View style={styles.watchTimeContainer}>
              {WATCH_TIMES.map((time) => {
                const isSelected = selectedWatchTime === time.id;
                return (
                  <Pressable
                    key={time.id}
                    style={({ pressed }) => [
                      styles.watchTimeCard,
                      {
                        backgroundColor: isSelected
                          ? colors.primary + "15"
                          : colors.surface,
                        borderColor: isSelected ? colors.primary : colors.border,
                      },
                      pressed && { opacity: 0.8 },
                    ]}
                    onPress={() => handleWatchTimeSelect(time.id)}
                  >
                    <Text style={styles.watchTimeIcon}>{time.icon}</Text>
                    <View style={styles.watchTimeInfo}>
                      <Text
                        style={[
                          styles.watchTimeName,
                          {
                            color: isSelected
                              ? colors.primary
                              : colors.foreground,
                          },
                        ]}
                      >
                        {time.name}
                      </Text>
                      <Text
                        style={[
                          styles.watchTimeDesc,
                          { color: isSelected ? colors.primary : colors.muted },
                        ]}
                      >
                        {time.description}
                      </Text>
                    </View>
                    {isSelected && (
                      <View
                        style={[
                          styles.radioSelected,
                          { backgroundColor: colors.primary },
                        ]}
                      />
                    )}
                    {!isSelected && (
                      <View
                        style={[
                          styles.radioUnselected,
                          { borderColor: colors.border },
                        ]}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <Pressable
          style={({ pressed }) => [
            styles.nextButton,
            {
              backgroundColor: canProceed ? colors.primary : colors.muted,
            },
            pressed && canProceed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
          ]}
          onPress={handleNext}
          disabled={!canProceed}
        >
          <Text style={styles.nextButtonText}>
            {step === 0 ? "Continua" : "Inizia a guardare"}
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  progressContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  header: {
    alignItems: "center",
    marginTop: 32,
    marginBottom: 32,
  },
  welcomeEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "center",
  },
  categoryCard: {
    width: "29%",
    aspectRatio: 1,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  categoryIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: "600",
  },
  checkmark: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  checkmarkText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  selectionCount: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 14,
  },
  watchTimeContainer: {
    gap: 16,
  },
  watchTimeCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    gap: 16,
  },
  watchTimeIcon: {
    fontSize: 36,
  },
  watchTimeInfo: {
    flex: 1,
  },
  watchTimeName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  watchTimeDesc: {
    fontSize: 14,
  },
  radioSelected: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  radioUnselected: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
  },
  nextButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  nextButtonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
  },
});
