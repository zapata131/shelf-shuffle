"use client";

import { PrintView } from "@/components/print-view";
import { FIXTURE_GAMES } from "@/lib/fixtures";

const SETTINGS = {
  showTitle: true,
  showDesigner: true,
  showArtist: true,
  showWeight: true,
  showDescription: true,
};

/**
 * Login-free test page: renders the print sheet with fixture games, visible
 * on screen and printable with the browser's print command.
 */
export default function DevSheetPage() {
  return <PrintView queue={FIXTURE_GAMES} settings={SETTINGS} />;
}
