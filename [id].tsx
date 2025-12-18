import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { usePrompts } from "@/hooks/use-prompts";

export default function EditPromptScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { prompts, updatePrompt } = usePrompts();
  const prompt = prompts.find((p) => p.id === id);

  const [title, setTitle] = useState(prompt?.title || "");
  const [content, setContent] = useState(prompt?.content || "");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(prompt?.tags || []);
  const [imageUri, setImageUri] = useState<string | undefined>(prompt?.imageUri);

  useEffect(() => {
    if (prompt) {
      setTitle(prompt.title);
      setContent(prompt.content);
      setTags(prompt.tags);
      setImageUri(prompt.imageUri);
    }
  }, [prompt]);

  if (!prompt) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>プロンプトが見つかりません</ThemedText>
      </ThemedView>
    );
  }

  const handleCancel = () => {
    const hasChanges =
      title !== prompt.title ||
      content !== prompt.content ||
      imageUri !== prompt.imageUri ||
      JSON.stringify(tags) !== JSON.stringify(prompt.tags);

    if (hasChanges) {
      Alert.alert("確認", "変更を破棄しますか?", [
        { text: "キャンセル", style: "cancel" },
        {
          text: "破棄",
          style: "destructive",
          onPress: () => router.back(),
        },
      ]);
    } else {
      router.back();
    }
  };

  const handleSave = async () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert("エラー", "タイトルまたは内容を入力してください");
      return;
    }

    try {
      await updatePrompt(prompt.id, {
        title: title.trim() || "無題",
        content: content.trim(),
        tags,
        imageUri,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (error) {
      Alert.alert("エラー", "保存に失敗しました");
    }
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput("");
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error("Image picker error:", error);
      Alert.alert("エラー", "画像の選択に失敗しました");
    }
  };

  const handleRemoveImage = () => {
    setImageUri(undefined);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        {/* Header */}
        <View
          style={[
            styles.header,
            {
              paddingTop: Math.max(insets.top, 16),
              backgroundColor: colors.background,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <View style={styles.headerRow}>
            <Pressable onPress={handleCancel} hitSlop={8}>
              <ThemedText style={{ color: colors.tint, fontSize: 17, lineHeight: 22 }}>
                キャンセル
              </ThemedText>
            </Pressable>
            <ThemedText type="defaultSemiBold" style={{ fontSize: 17, lineHeight: 22 }}>
              編集
            </ThemedText>
            <Pressable onPress={handleSave} hitSlop={8}>
              <ThemedText
                style={{
                  color: colors.tint,
                  fontSize: 17,
                  lineHeight: 22,
                  fontWeight: "600",
                }}
              >
                保存
              </ThemedText>
            </Pressable>
          </View>
        </View>

        {/* Form */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title Input */}
          <View style={styles.section}>
            <ThemedText type="defaultSemiBold" style={styles.label}>
              タイトル
            </ThemedText>
            <TextInput
              style={[
                styles.titleInput,
                { color: colors.text, backgroundColor: colors.card, borderColor: colors.border },
              ]}
              placeholder="プロンプトのタイトル"
              placeholderTextColor={colors.icon}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* Content Input */}
          <View style={styles.section}>
            <View style={styles.labelRow}>
              <ThemedText type="defaultSemiBold" style={styles.label}>
                内容
              </ThemedText>
              <ThemedText style={[styles.charCount, { color: colors.textSecondary }]}>
                {content.length}文字
              </ThemedText>
            </View>
            <TextInput
              style={[
                styles.contentInput,
                { color: colors.text, backgroundColor: colors.card, borderColor: colors.border },
              ]}
              placeholder="プロンプトの内容を入力..."
              placeholderTextColor={colors.icon}
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Image Picker */}
          <View style={styles.section}>
            <ThemedText type="defaultSemiBold" style={styles.label}>
              画像
            </ThemedText>
            {imageUri ? (
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: imageUri }}
                  style={styles.selectedImage}
                  contentFit="cover"
                />
                <Pressable
                  onPress={handleRemoveImage}
                  style={[styles.removeImageButton, { backgroundColor: "rgba(0,0,0,0.6)" }]}
                >
                  <IconSymbol name="xmark" size={16} color="#fff" />
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={handlePickImage}
                style={[
                  styles.imagePickerButton,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <IconSymbol name="plus" size={32} color={colors.icon} />
                <ThemedText style={[styles.imagePickerText, { color: colors.textSecondary }]}>
                  画像を追加
                </ThemedText>
              </Pressable>
            )}
          </View>

          {/* Tags Input */}
          <View style={styles.section}>
            <ThemedText type="defaultSemiBold" style={styles.label}>
              タグ
            </ThemedText>
            <View style={styles.tagInputRow}>
              <TextInput
                style={[
                  styles.tagInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="タグを追加"
                placeholderTextColor={colors.icon}
                value={tagInput}
                onChangeText={setTagInput}
                onSubmitEditing={handleAddTag}
                returnKeyType="done"
              />
              <Pressable
                onPress={handleAddTag}
                style={[styles.addTagButton, { backgroundColor: colors.tint }]}
              >
                <IconSymbol name="plus" size={20} color="#fff" />
              </Pressable>
            </View>
            {tags.length > 0 && (
              <View style={styles.tags}>
                {tags.map((tag) => (
                  <Pressable
                    key={tag}
                    onPress={() => handleRemoveTag(tag)}
                    style={[styles.tag, { backgroundColor: colors.tint + "20" }]}
                  >
                    <ThemedText style={[styles.tagText, { color: colors.tint }]}>
                      {tag}
                    </ThemedText>
                    <IconSymbol name="xmark" size={14} color={colors.tint} />
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    marginBottom: 8,
    fontSize: 15,
    lineHeight: 20,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  charCount: {
    fontSize: 13,
    lineHeight: 18,
  },
  titleInput: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 16,
    lineHeight: 22,
  },
  contentInput: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 16,
    lineHeight: 24,
    minHeight: 200,
  },
  tagInputRow: {
    flexDirection: "row",
    gap: 8,
  },
  tagInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 16,
    lineHeight: 22,
  },
  addTagButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
  imageContainer: {
    position: "relative",
    width: "100%",
  },
  selectedImage: {
    width: "100%",
    height: 200,
    borderRadius: 10,
  },
  removeImageButton: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  imagePickerButton: {
    height: 150,
    borderRadius: 10,
    borderWidth: 2,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  imagePickerText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
