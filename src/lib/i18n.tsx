"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { readStorage, writeStorage } from "@/lib/print/settings";

export type Language = "es" | "en";

export const translations = {
  es: {
    app: {
      title: "Shelf Shuffler",
      slogan: "Escribe tu usuario de BGG, elige los juegos y descarga un PDF listo para imprimir a doble cara",
      powered_by: "Impulsado por BoardGameGeek",
    },
    landing: {
      headline: "Tu colección de BoardGameGeek, en un deck de cartas para imprimir",
      no_account: "Sin cuenta, solo tu usuario de BGG",
      sync: {
        title: "Sincroniza",
        desc: "Escribe tu usuario de BGG para cargar tu colección",
      },
      customize: {
        title: "Personaliza",
        desc: "Elige qué muestra cada carta: título, diseñador, artista, peso y descripción",
      },
      print: {
        title: "Imprime",
        desc: "Descarga un PDF con ocho cartas de tamaño póker por hoja y sus reversos, en Carta o A4",
      },
      get_started: "Comenzar",
    },
    sidebar: {
      anatomy: "Anatomía de la carta",
      controls: {
        title: "Título",
        designer: "Diseñador",
        artist: "Artista",
        weight: "Peso",
        description: "Descripción",
      },
      account_settings: "Configuración",
    },
    dashboard: {
      connect: "Conectar biblioteca",
      sync_button: "Sincronizar colección",
      refresh_collection: "Actualizar colección",
      search_placeholder: "Buscar",
      add_all: "Añadir todo",
      clear_queue: "Vaciar deck",
      library_label: "Biblioteca",
      setup_desc: "Escribe tu usuario de BGG para comenzar",
      username_placeholder: "Usuario de BGG",
      fetching_details: "Cargando detalles…",
      live_preview: "Vista previa",
      front: "Frente",
      example: "Ejemplo",
      example_description: "Convierte tu colección de BoardGameGeek en un deck de cartas. Elige los juegos, decide qué muestra cada carta e imprímelas a doble cara.",
      select_game: "Selecciona un juego para ver su carta",
      add_to_queue: "Añadir al deck",
      remove_from_queue: "Quitar del deck",
      sync_reminder: "¿Añadiste juegos en BGG? Actualiza para cargarlos",
    },
    settings: {
      title: "Configuración",
      bgg_label: "Usuario de BoardGameGeek",
      bgg_desc: "Al cambiarlo se recarga tu colección",
      update_button: "Actualizar",
      updated: "Actualizado",
      email: "Correo electrónico",
    },
    print: {
      download: "Descargar PDF",
      part: "Parte {i} · cartas {from}–{to}",
      loading_artwork: "Cargando imágenes {done}/{total}",
      building: "Generando PDF…",
      hint: "Imprime a doble cara al 100%",
      ready: "PDF listo. Imprime al 100% (tamaño real).",
      failed_images: "Imágenes que no se pudieron cargar: {n}",
      lost_characters: "Títulos con caracteres que no se pueden imprimir: {n}",
      error: "No se pudo generar el PDF",
      paper: "Papel",
      paper_letter: "Carta",
      paper_a4: "A4",
      back: "Reverso",
      back_color: "Color",
      back_line: "Línea",
      back_none: "Ninguno",
    },
  },
  en: {
    app: {
      title: "Shelf Shuffler",
      slogan: "Enter your BGG username, pick the games, and download a PDF ready to print double-sided",
      powered_by: "Powered by BoardGameGeek",
    },
    landing: {
      headline: "Your BoardGameGeek collection, as a deck of cards you can print",
      no_account: "No account, just your BGG username",
      sync: {
        title: "Sync",
        desc: "Enter your BGG username to load your collection",
      },
      customize: {
        title: "Customize",
        desc: "Choose what each card shows: title, designer, artist, weight, and description",
      },
      print: {
        title: "Print",
        desc: "Download a PDF with eight poker-size cards per sheet and their backs, on Letter or A4",
      },
      get_started: "Get started",
    },
    sidebar: {
      anatomy: "Card anatomy",
      controls: {
        title: "Title",
        designer: "Designer",
        artist: "Artist",
        weight: "Weight",
        description: "Description",
      },
      account_settings: "Settings",
    },
    dashboard: {
      connect: "Connect library",
      sync_button: "Sync collection",
      refresh_collection: "Refresh collection",
      search_placeholder: "Search",
      add_all: "Add all",
      clear_queue: "Clear deck",
      library_label: "Library",
      setup_desc: "Enter your BGG username to begin",
      username_placeholder: "BGG username",
      fetching_details: "Loading details…",
      live_preview: "Preview",
      front: "Front",
      example: "Example",
      example_description: "Turn your BoardGameGeek collection into a deck of cards. Pick the games, choose what each card shows, and print them double-sided.",
      select_game: "Select a game to see its card",
      add_to_queue: "Add to deck",
      remove_from_queue: "Remove from deck",
      sync_reminder: "Added games on BGG? Refresh to load them",
    },
    settings: {
      title: "Settings",
      bgg_label: "BoardGameGeek username",
      bgg_desc: "Changing this reloads your collection",
      update_button: "Update",
      updated: "Updated",
      email: "Email",
    },
    print: {
      download: "Download PDF",
      part: "Part {i} · cards {from}–{to}",
      loading_artwork: "Loading artwork {done}/{total}",
      building: "Building PDF…",
      hint: "Print double-sided at 100% scale",
      ready: "PDF ready. Print at 100% scale (actual size).",
      failed_images: "Images that could not be loaded: {n}",
      lost_characters: "Titles with characters that can't be printed: {n}",
      error: "Could not build the PDF",
      paper: "Paper",
      paper_letter: "Letter",
      paper_a4: "A4",
      back: "Card back",
      back_color: "Color",
      back_line: "Line art",
      back_none: "None",
    },
  }
};

/** Fills the {name} placeholders of a translated string. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name) => (name in values ? String(values[name]) : match));
}

type ContextProps = {
  lang: Language;
  setLang: (lang: Language) => void;
  t: typeof translations.es;
};

const I18nContext = createContext<ContextProps | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>("es");

  useEffect(() => {
    const saved = readStorage("shelf-shuffle-lang");
    if (saved === "es" || saved === "en") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage can only be read after hydration
      setLang(saved);
    }
  }, []);

  const handleSetLang = (newLang: Language) => {
    setLang(newLang);
    writeStorage("shelf-shuffle-lang", newLang);
  };

  const t = translations[lang];

  return (
    <I18nContext.Provider value={{ lang, setLang: handleSetLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useTranslation must be used within I18nProvider");
  return context;
}
