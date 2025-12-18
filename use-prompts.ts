import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

import type { Prompt, SortOption } from "@/types/prompt";

const STORAGE_KEY = "@prompts";

export function usePrompts() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);

  // Load prompts from AsyncStorage
  const loadPrompts = useCallback(async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        setPrompts(parsed);
      }
    } catch (error) {
      console.error("Failed to load prompts:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save prompts to AsyncStorage
  const savePrompts = useCallback(async (newPrompts: Prompt[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newPrompts));
      setPrompts(newPrompts);
    } catch (error) {
      console.error("Failed to save prompts:", error);
    }
  }, []);

  // Add a new prompt
  const addPrompt = useCallback(
    async (title: string, content: string, tags: string[] = [], imageUri?: string) => {
      const newPrompt: Prompt = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        title,
        content,
        tags,
        isFavorite: false,
        imageUri,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updated = [newPrompt, ...prompts];
      await savePrompts(updated);
      return newPrompt;
    },
    [prompts, savePrompts],
  );

  // Update an existing prompt
  const updatePrompt = useCallback(
    async (id: string, updates: Partial<Omit<Prompt, "id" | "createdAt">>) => {
      const updated = prompts.map((p) =>
        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p,
      );
      await savePrompts(updated);
    },
    [prompts, savePrompts],
  );

  // Delete a prompt
  const deletePrompt = useCallback(
    async (id: string) => {
      const updated = prompts.filter((p) => p.id !== id);
      await savePrompts(updated);
    },
    [prompts, savePrompts],
  );

  // Toggle favorite status
  const toggleFavorite = useCallback(
    async (id: string) => {
      const updated = prompts.map((p) =>
        p.id === id
          ? { ...p, isFavorite: !p.isFavorite, updatedAt: new Date().toISOString() }
          : p,
      );
      await savePrompts(updated);
    },
    [prompts, savePrompts],
  );

  // Get all unique tags
  const getAllTags = useCallback(() => {
    const tagSet = new Set<string>();
    prompts.forEach((p) => p.tags.forEach((tag) => tagSet.add(tag)));
    return Array.from(tagSet).sort();
  }, [prompts]);

  // Filter and sort prompts
  const filterPrompts = useCallback(
    (searchQuery: string, selectedTags: string[], sortBy: SortOption, favoritesOnly: boolean) => {
      let filtered = [...prompts];

      // Filter by favorites
      if (favoritesOnly) {
        filtered = filtered.filter((p) => p.isFavorite);
      }

      // Filter by search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.title.toLowerCase().includes(query) ||
            p.content.toLowerCase().includes(query) ||
            p.tags.some((tag) => tag.toLowerCase().includes(query)),
        );
      }

      // Filter by tags
      if (selectedTags.length > 0) {
        filtered = filtered.filter((p) => selectedTags.some((tag) => p.tags.includes(tag)));
      }

      // Sort
      switch (sortBy) {
        case "newest":
          filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          break;
        case "oldest":
          filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
          break;
        case "title":
          filtered.sort((a, b) => a.title.localeCompare(b.title));
          break;
      }

      return filtered;
    },
    [prompts],
  );

  // Export data
  const exportData = useCallback(() => {
    return JSON.stringify(prompts, null, 2);
  }, [prompts]);

  // Import data
  const importData = useCallback(
    async (jsonData: string) => {
      try {
        const imported = JSON.parse(jsonData);
        if (Array.isArray(imported)) {
          await savePrompts(imported);
          return true;
        }
        return false;
      } catch (error) {
        console.error("Failed to import data:", error);
        return false;
      }
    },
    [savePrompts],
  );

  useEffect(() => {
    loadPrompts();
  }, [loadPrompts]);

  // Refresh prompts from storage
  const refresh = useCallback(async () => {
    await loadPrompts();
  }, [loadPrompts]);

  return {
    prompts,
    loading,
    addPrompt,
    updatePrompt,
    deletePrompt,
    toggleFavorite,
    getAllTags,
    filterPrompts,
    exportData,
    importData,
    refresh,
  };
}
