"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { NormalizedGame } from "@/lib/normalizer";
import { useLibrary } from "./library-context";
import { useToast } from "./toast-context";
import { loadDeck, loadGameCache, saveDeck, saveToGameCache } from "@/lib/cache";
import { BGGCollectionItem } from "@/lib/bgg";

interface PrintContextType {
  printDeck: NormalizedGame[];
  bulkLoading: boolean;
  toggleDeckItem: (e: React.MouseEvent | null, item: BGGCollectionItem) => Promise<void>;
  addToDeck: (game: NormalizedGame | null) => void;
  removeFromDeck: (game: NormalizedGame | null) => void;
  addAllToDeck: (filteredItems: BGGCollectionItem[]) => Promise<void>;
  clearDeck: () => void;
  setPrintDeck: React.Dispatch<React.SetStateAction<NormalizedGame[]>>;
}

const PrintContext = createContext<PrintContextType | undefined>(undefined);

export function PrintProvider({ children }: { children: React.ReactNode }) {
  const toast = useToast();
  const { loadGameDetails } = useLibrary();
  const [printDeck, setPrintDeck] = useState<NormalizedGame[]>([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  // The deck is saved in this browser. It is restored after the first render,
  // so the server and the browser render the same thing.
  // The save effect comes first on purpose: on the first render it runs before
  // the deck is restored and does nothing, so the empty starting deck is never saved.
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) saveDeck(printDeck);
  }, [printDeck]);
  useEffect(() => {
    restored.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage can only be read after hydration
    setPrintDeck(loadDeck());
  }, []);

  const toggleDeckItem = async (e: React.MouseEvent | null, item: BGGCollectionItem) => {
    if (e) e.stopPropagation();
    const existing = printDeck.find(g => g.id === item.id);
    if (existing) {
      setPrintDeck(prev => prev.filter(g => g.id !== item.id));
    } else {
      const details = await loadGameDetails(item.id);
      if (details) {
        setPrintDeck(prev => (prev.some(g => g.id === details.id) ? prev : [...prev, details]));
      }
    }
  };

  const addToDeck = (game: NormalizedGame | null) => {
    if (game && !printDeck.find(g => g.id === game.id)) {
      setPrintDeck(prev => [...prev, game]);
    }
  };

  const removeFromDeck = (game: NormalizedGame | null) => {
    if (game) {
      setPrintDeck(prev => prev.filter(g => g.id !== game.id));
    }
  };

  const addAllToDeck = async (filteredItems: BGGCollectionItem[]) => {
    if (filteredItems.length === 0) return;
    setBulkLoading(true);
    const promise = async () => {
      try {
        const cache = loadGameCache();
        const allToFetchIds: string[] = [];
        const cachedItems: NormalizedGame[] = [];

        filteredItems.forEach(item => {
          if (cache[item.id]) {
            cachedItems.push(cache[item.id]);
          } else {
            allToFetchIds.push(item.id);
          }
        });

        const fetchedItems: NormalizedGame[] = [];
        const batchSize = 20;
        let failedGames = 0;

        for (let i = 0; i < allToFetchIds.length; i += batchSize) {
          const batch = allToFetchIds.slice(i, i + batchSize);
          const ids = batch.join(",");
          const res = await fetch(`/api/bgg/game/${ids}`);
          const data = await res.json().catch(() => null);

          // An error response is not a game. Skip the batch and keep going.
          if (!res.ok || !data) {
            failedGames += batch.length;
          } else if (Array.isArray(data)) {
            fetchedItems.push(...data);
          } else {
            fetchedItems.push(data);
          }
        }
        if (failedGames > 0) toast.error(`Could not add ${failedGames} games`);

        if (fetchedItems.length > 0) {
          saveToGameCache(fetchedItems);
        }

        const allNormalized = [...cachedItems, ...fetchedItems];

        setPrintDeck(prev => {
          const existingIds = new Set(prev.map(g => g.id));
          const newItems = allNormalized.filter(g => !existingIds.has(g.id));
          return [...prev, ...newItems];
        });
        return `Added ${allNormalized.length} items to deck`;
      } catch (e) {
        console.error("Bulk add error:", e);
        throw e;
      }
    };

    toast.promise(promise(), {
      loading: 'Fetching game details...',
      success: (data: string) => data,
      error: 'Failed to add all items to deck',
    }).catch(() => {}).finally(() => {
      setBulkLoading(false);
    });
  };

  const clearDeck = () => setPrintDeck([]);

  return (
    <PrintContext.Provider
      value={{
        printDeck,
        bulkLoading,
        toggleDeckItem,
        addToDeck,
        removeFromDeck,
        addAllToDeck,
        clearDeck,
        setPrintDeck,
      }}
    >
      {children}
    </PrintContext.Provider>
  );
}

export function usePrint() {
  const context = useContext(PrintContext);
  if (context === undefined) {
    throw new Error("usePrint must be used within a PrintProvider");
  }
  return context;
}
