export interface Prompt {
  id: string;
  title: string;
  content: string;
  tags: string[];
  isFavorite: boolean;
  imageUri?: string;
  createdAt: string;
  updatedAt: string;
}

export type SortOption = "newest" | "oldest" | "title";

export interface FilterOptions {
  searchQuery: string;
  selectedTags: string[];
  sortBy: SortOption;
  showFavoritesOnly: boolean;
}
