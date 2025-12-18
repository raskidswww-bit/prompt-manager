import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { usePrompts } from "@/hooks/use-prompts";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { exportData, importData, prompts } = usePrompts();

  const handleExport = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const jsonData = exportData();
      await Clipboard.setStringAsync(jsonData);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("成功", "データがクリップボードにコピーされました。\nテキストエディタに貼り付けて保存してください。");
    } catch (error) {
      console.error("Export error:", error);
      Alert.alert("エラー", "エクスポートに失敗しました");
    }
  };

  const handleImport = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const clipboardContent = await Clipboard.getStringAsync();
      
      if (!clipboardContent) {
        Alert.alert("エラー", "クリップボードにデータがありません");
        return;
      }

      Alert.alert(
        "確認",
        "既存のデータは上書きされます。続行しますか?",
        [
          { text: "キャンセル", style: "cancel" },
          {
            text: "インポート",
            style: "destructive",
            onPress: async () => {
              const success = await importData(clipboardContent);
              if (success) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                Alert.alert("成功", "データをインポートしました");
              } else {
                Alert.alert("エラー", "無効なデータ形式です");
              }
            },
          },
        ],
      );
    } catch (error) {
      console.error("Import error:", error);
      Alert.alert("エラー", "インポートに失敗しました");
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top, 16) },
        ]}
      >
        <ThemedText type="title" style={styles.title}>
          Settings
        </ThemedText>

        {/* Data Management Section */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            データ管理
          </ThemedText>

          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <SettingItem
              icon="doc.on.doc"
              title="エクスポート"
              subtitle={`${prompts.length}件のプロンプトをバックアップ`}
              onPress={handleExport}
              colors={colors}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SettingItem
              icon="square.and.arrow.up"
              title="インポート"
              subtitle="バックアップから復元"
              onPress={handleImport}
              colors={colors}
            />
          </View>
        </View>

        {/* App Info Section */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            アプリ情報
          </ThemedText>

          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <View style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>バージョン</ThemedText>
              <ThemedText style={[styles.infoValue, { color: colors.textSecondary }]}>
                1.0.0
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>プロンプト数</ThemedText>
              <ThemedText style={[styles.infoValue, { color: colors.textSecondary }]}>
                {prompts.length}
              </ThemedText>
            </View>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

interface SettingItemProps {
  icon: "square.and.arrow.up" | "doc.on.doc";
  title: string;
  subtitle: string;
  onPress: () => void;
  colors: any;
}

function SettingItem({ icon, title, subtitle, onPress, colors }: SettingItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.settingItem, pressed && styles.settingItemPressed]}
    >
      <View style={styles.settingIcon}>
        <IconSymbol name={icon} size={24} color={colors.tint} />
      </View>
      <View style={styles.settingContent}>
        <ThemedText type="defaultSemiBold">{title}</ThemedText>
        <ThemedText style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
          {subtitle}
        </ThemedText>
      </View>
      <IconSymbol name="chevron.right" size={20} color={colors.icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  title: {
    marginBottom: 24,
    fontSize: 34,
    lineHeight: 41,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    marginBottom: 12,
    fontSize: 20,
    lineHeight: 25,
  },
  card: {
    borderRadius: 12,
    overflow: "hidden",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  settingItemPressed: {
    opacity: 0.7,
  },
  settingIcon: {
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingSubtitle: {
    fontSize: 14,
    lineHeight: 18,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginLeft: 52,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  infoLabel: {
    fontSize: 16,
    lineHeight: 22,
  },
  infoValue: {
    fontSize: 16,
    lineHeight: 22,
  },
});
