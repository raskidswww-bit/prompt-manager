import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import type { Prompt } from "@/types/prompt";

interface PromptCardProps {
  prompt: Prompt;
  onToggleFavorite: (id: string) => void;
}

export function PromptCard({ prompt, onToggleFavorite }: PromptCardProps) {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/prompt/[id]" as any,
      params: { id: prompt.id },
    });
  };

  const handleFavoritePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onToggleFavorite(prompt.id);
  };

  // Get preview text (first 2 lines)
  const previewText = prompt.content.split("\n").slice(0, 2).join("\n");
  const hasMore = prompt.content.split("\n").length > 2;

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "今日";
    if (diffDays === 1) return "昨日";
    if (diffDays < 7) return `${diffDays}日前`;
    return date.toLocaleDateString("ja-JP", { month: "short", day: "numeric" });
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
        pressed && styles.cardPressed,
      ]}
    >
      {prompt.imageUri && (
        <Image
          source={{ uri: prompt.imageUri }}
          style={styles.image}
          contentFit="cover"
        />
      )}
      <View style={styles.header}>
        <ThemedText type="defaultSemiBold" style={styles.title} numberOfLines={1}>
          {prompt.title || "無題"}
        </ThemedText>
        <Pressable onPress={handleFavoritePress} hitSlop={8}>
          <IconSymbol
            name={prompt.isFavorite ? "heart.fill" : "heart"}
            size={20}
            color={prompt.isFavorite ? "#FF3B30" : colors.icon}
          />
        </Pressable>
      </View>

      <ThemedText
        style={[styles.preview, { color: colors.textSecondary }]}
        numberOfLines={2}
      >
        {previewText}
        {hasMore && "..."}
      </ThemedText>

      <View style={styles.footer}>
        <View style={styles.tags}>
          {prompt.tags.slice(0, 3).map((tag) => (
            <View key={tag} style={[styles.tag, { backgroundColor: colors.tint + "20" }]}>
              <ThemedText style={[styles.tagText, { color: colors.tint }]}>
                {tag}
              </ThemedText>
            </View>
          ))}
          {prompt.tags.length > 3 && (
            <ThemedText style={[styles.tagText, { color: colors.textSecondary }]}>
              +{prompt.tags.length - 3}
            </ThemedText>
          )}
        </View>
        <ThemedText style={[styles.date, { color: colors.textSecondary }]}>
          {formatDate(prompt.updatedAt)}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  image: {
    width: "100%",
    height: 150,
    borderRadius: 8,
    marginBottom: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    flex: 1,
    marginRight: 8,
    fontSize: 17,
    lineHeight: 22,
  },
  preview: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tags: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
  date: {
    fontSize: 12,
    lineHeight: 16,
  },
});
