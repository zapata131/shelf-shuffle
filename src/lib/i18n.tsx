"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "es" | "en";

export const translations = {
  es: {
    app: {
      title: "Shelf Shuffler",
      slogan: "Transforma tu biblioteca digital de BoardGameGeek en un deck de catálogo táctil y de alta calidad.",
      powered_by: "Impulsado por BoardGameGeek",
    },
    landing: {
      sync: {
        title: "1. Sincroniza",
        desc: "Conecta tu colección de BGG al instante.",
      },
      customize: {
        title: "2. Personaliza",
        desc: "Activa diseñadores, artistas y peso con capas de glassmorfismo.",
      },
      print: {
        title: "3. Imprime",
        desc: "Genera cuadrículas profesionales de 3x3 listas para fundas estándar de póker.",
      },
      get_started: "Comenzar",
    },
    sidebar: {
      engine: "Motor de Personalización",
      anatomy: "Anatomía de la Carta",
      controls: {
        title: "Título",
        designer: "Diseñador",
        artist: "Artista",
        weight: "Peso",
        description: "Descripción",
      },
      member: "Miembro",
      account_settings: "Configuración",
      sign_out: "Cerrar Sesión",
      sign_in: "Ingresar para Guardar",
      prepare_queue: "Preparar Deck de Impresión",
    },
    dashboard: {
      connect: "Conectar Biblioteca",
      sync_button: "Sincronizar Colección",
      refresh_collection: "Actualizar Colección",
      search_placeholder: "Buscar en la colección...",
      add_all: "Añadir Todo",
      clear_queue: "Limpiar Deck",
      library_label: "Biblioteca",
      setup_desc: "Ingresa tu usuario de BGG para comenzar.",
      username_placeholder: "Usuario BGG",
      fetching_details: "Obteniendo Detalles...",
      analyzing_data: "Analizando datos del juego...",
      live_preview: "Vista Previa",
      live_preview_desc: "Personaliza la anatomía de tu deck de catálogo.",
      select_game: "Selecciona un juego para profundizar",
      add_to_queue: "Añadir al Deck",
      remove_from_queue: "Quitar del Deck",
      sync_reminder: "¿Añadiste juegos nuevos a tu BGG? Pulsa actualizar para sincronizar.",
    },
    auth: {
      welcome: "BIENVENIDO",
      join: "ÚNETE AL DECK",
      sign_in_desc: "Inicia sesión para gestionar tu colección",
      sign_up_desc: "Crea una cuenta para guardar tus decks",
      google_button: "Continuar con Google",
      or: "O",
      email_label: "CORREO ELECTRÓNICO",
      password_label: "CONTRASEÑA",
      sign_in_button: "INICIAR SESIÓN",
      sign_up_button: "REGISTRARSE",
      register_button: "REGISTRAR CUENTA",
      new_to_app: "¿Eres nuevo en Shelf Shuffler?",
      already_have_account: "¿Ya tienes cuenta?",
      logging_in: "Ingresando...",
      signing_up: "Registrando...",
    },
    settings: {
      title: "Configuración",
      bgg_label: "Usuario BoardGameGeek",
      bgg_desc: "Cambiar esto actualizará instantáneamente tu biblioteca.",
      update_button: "Actualizar",
      updated: "Actualizado",
      email: "Correo Electrónico",
    },
    print: {
      download: "Descargar PDF",
      part: "Parte {i} · cartas {from}–{to}",
      loading_artwork: "Cargando imágenes {done}/{total}",
      building: "Generando PDF…",
      hint: "Imprime a doble cara al 100%.",
      ready: "PDF listo. Imprime al 100% (tamaño real).",
      failed_images: "Imágenes que no se pudieron cargar: {n}",
      lost_characters: "Títulos con caracteres que no se pueden imprimir: {n}",
      error: "No se pudo generar el PDF.",
      paper: "Papel",
      paper_letter: "Carta",
      paper_a4: "A4",
      back: "Reverso",
      back_color: "Color",
      back_line: "Línea",
      back_none: "Ninguno",
    },
    card: {
      players: "Jugadores",
      time: "Tiempo",
      complexity: "Peso",
      designer: "Diseño",
      artist: "Arte",
    }
  },
  en: {
    app: {
      title: "Shelf Shuffler",
      slogan: "Transform your digital BoardGameGeek library into a tactile, high-art Catalog Deck.",
      powered_by: "Powered by BoardGameGeek",
    },
    landing: {
      sync: {
        title: "1. Sync",
        desc: "Connect your BGG collection instantly.",
      },
      customize: {
        title: "2. Customize",
        desc: "Toggle designers, artists, and weights with glassmorphism overlays.",
      },
      print: {
        title: "3. Print",
        desc: "Generate professional 3x3 grids ready for standard poker sleeves.",
      },
      get_started: "Get Started",
    },
    sidebar: {
      engine: "Customization Engine",
      anatomy: "Card Anatomy",
      controls: {
        title: "Title",
        designer: "Designer",
        artist: "Artist",
        weight: "Weight",
        description: "Description",
      },
      member: "Member",
      account_settings: "Settings",
      sign_out: "Sign Out",
      sign_in: "Sign In to Save",
      prepare_queue: "Prepare Print Deck",
    },
    dashboard: {
      connect: "Connect Library",
      sync_button: "Sync Collection",
      refresh_collection: "Refresh Collection",
      search_placeholder: "Search collection...",
      add_all: "Add All",
      clear_queue: "Clear Deck",
      library_label: "Library",
      setup_desc: "Enter your BGG username to begin.",
      username_placeholder: "BGG Username",
      fetching_details: "Fetching Details...",
      analyzing_data: "Analyzing board game data...",
      live_preview: "Live Preview",
      live_preview_desc: "Customize your catalog deck card anatomy.",
      select_game: "Select a game to begin",
      add_to_queue: "Add to Deck",
      remove_from_queue: "Remove from Deck",
      sync_reminder: "Added new games to your BGG? Hit refresh to sync again.",
    },
    auth: {
      welcome: "WELCOME BACK",
      join: "JOIN THE DECK",
      sign_in_desc: "Sign in to manage your collection",
      sign_up_desc: "Create an account to save your decks",
      google_button: "Continue with Google",
      or: "OR",
      email_label: "EMAIL ADDRESS",
      password_label: "PASSWORD",
      sign_in_button: "SIGN IN",
      sign_up_button: "SIGN UP",
      register_button: "REGISTER ACCOUNT",
      new_to_app: "New to Shelf Shuffler?",
      already_have_account: "Already have an account?",
      logging_in: "Logging in...",
      signing_up: "Signing up...",
    },
    settings: {
      title: "Settings",
      bgg_label: "BoardGameGeek Username",
      bgg_desc: "Changing this will instantly refresh your collection view.",
      update_button: "Update",
      updated: "Updated",
      email: "Email Address",
    },
    print: {
      download: "Download PDF",
      part: "Part {i} · cards {from}–{to}",
      loading_artwork: "Loading artwork {done}/{total}",
      building: "Building PDF…",
      hint: "Print double-sided at 100% scale.",
      ready: "PDF ready. Print at 100% scale (actual size).",
      failed_images: "Images that could not be loaded: {n}",
      lost_characters: "Titles with characters that can't be printed: {n}",
      error: "Could not build the PDF.",
      paper: "Paper",
      paper_letter: "Letter",
      paper_a4: "A4",
      back: "Card back",
      back_color: "Color",
      back_line: "Line art",
      back_none: "None",
    },
    card: {
      players: "Players",
      time: "Time",
      complexity: "Weight",
      designer: "Designer",
      artist: "Artist",
    }
  }
};

/** Fills the {name} placeholders of a translated string. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name) => (name in values ? String(values[name]) : match));
}

type ContextProps = {
  lang: Language;
  setLang: (lang: Language) => void;
  t: any;
};

const I18nContext = createContext<ContextProps | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>("es");

  useEffect(() => {
    const saved = localStorage.getItem("shelf-shuffle-lang") as Language;
    if (saved) setLang(saved);
  }, []);

  const handleSetLang = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem("shelf-shuffle-lang", newLang);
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
