"use client";

import React, { createContext, useContext, useRef, useState } from "react";
import { BGGCollectionItem } from "@/lib/bgg";
import { NormalizedGame } from "@/lib/normalizer";
import { loadCollectionCache, loadGameCache, saveCollectionCache, saveToGameCache } from "@/lib/cache";
import { useToast } from "./toast-context";

interface LibraryContextType {
  collection: BGGCollectionItem[];
  loading: boolean;
  selectedGame: NormalizedGame | null;
  loadingDetails: boolean;
  /** With `cached`, a collection saved in this browser is shown and BGG is not asked. */
  fetchCollection: (username?: string, options?: { cached?: boolean }) => Promise<void>;
  clearCollection: () => void;
  loadGameDetails: (id: string) => Promise<NormalizedGame | null>;
  setSelectedGame: (game: NormalizedGame | null) => void;
  filteredCollection: (search: string) => BGGCollectionItem[];
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const toast = useToast();
  const [collection, setCollection] = useState<BGGCollectionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedGame, setSelectedGameState] = useState<NormalizedGame | null>(null);
  const selectedGameRef = useRef<NormalizedGame | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const detailsRequestRef = useRef(0);

  const setSelectedGame = (game: NormalizedGame | null) => {
    selectedGameRef.current = game;
    setSelectedGameState(game);
  };

  const fetchCollection = async (username?: string, options?: { cached?: boolean }) => {
    if (!username) return;
    const saved = options?.cached ? loadCollectionCache(username) : null;
    if (saved) {
      setCollection(saved);
      if (saved.length > 0 && !selectedGameRef.current) loadGameDetails(saved[0].id);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/bgg/collection/${encodeURIComponent(username)}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setCollection(data);
        saveCollectionCache(username, data);
        if (data.length > 0 && !selectedGameRef.current) {
          loadGameDetails(data[0].id);
        }
      } else {
        toast.error(data.error || "Failed to fetch collection");
      }
    } catch (e) {
      console.error("Collection fetch error:", e);
      toast.error("Network error while fetching collection");
    } finally {
      setLoading(false);
    }
  };

  const loadGameDetails = async (id: string): Promise<NormalizedGame | null> => {
    const requestId = ++detailsRequestRef.current;
    const cache = loadGameCache();
    if (cache[id]) {
      setSelectedGame(cache[id]);
      setLoadingDetails(false);
      return cache[id];
    }

    setLoadingDetails(true);
    try {
      const res = await fetch(`/api/bgg/game/${id}`);
      const data = await res.json();
      if (res.ok) {
        saveToGameCache([data]);
        if (detailsRequestRef.current === requestId) {
          setSelectedGame(data);
        }
        return data;
      } else {
        toast.error(data.error || "Failed to fetch game details");
        return null;
      }
    } catch (e) {
      console.error("Game details fetch error:", e);
      toast.error("Network error while fetching game details");
      return null;
    } finally {
      if (detailsRequestRef.current === requestId) {
        setLoadingDetails(false);
      }
    }
  };

  const clearCollection = () => setCollection([]);

  const filteredCollection = (search: string) => {
    return collection.filter((item) =>
      item.name.toLowerCase().includes(search.toLowerCase())
    );
  };

  return (
    <LibraryContext.Provider
      value={{
        collection,
        loading,
        selectedGame,
        loadingDetails,
        fetchCollection,
        clearCollection,
        loadGameDetails,
        setSelectedGame,
        filteredCollection,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (context === undefined) {
    throw new Error("useLibrary must be used within a LibraryProvider");
  }
  return context;
}
