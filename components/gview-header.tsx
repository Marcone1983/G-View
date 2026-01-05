import { View, Text, StyleSheet, Image } from "react-native";
import { useColors } from "@/hooks/use-colors";

interface GViewHeaderProps {
  title?: string;
  showLogo?: boolean;
  rightElement?: React.ReactNode;
}

/**
 * Header component with GView logo
 * Use this in all screens to maintain consistent branding
 */
export function GViewHeader({ title, showLogo = true, rightElement }: GViewHeaderProps) {
  const colors = useColors();

  return (
    <View style={styles.header}>
      <View style={styles.leftSection}>
        {showLogo && (
          <Image
            source={require("@/assets/images/gview-logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        )}
        {title && (
          <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
        )}
      </View>
      {rightElement && <View style={styles.rightSection}>{rightElement}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 8,
    height: 56,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 40,
    height: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
  },
});
