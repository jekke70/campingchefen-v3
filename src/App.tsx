/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Tent, 
  Zap, 
  Home, 
  Store, 
  Scissors, 
  Trash2, 
  DollarSign, 
  Star, 
  Users, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  Award, 
  BarChart2, 
  MapPin, 
  CheckCircle2,
  TreePine,
  ChevronRight,
  Info,
  Clock,
  Megaphone,
  BookOpen,
  Trophy,
  Sparkles,
  Compass,
  Flame,
  UtensilsCrossed,
  Flag,
  Crown,
  Lock,
  Check,
  Gift,
  Menu,
  X,
  ChevronDown
} from 'lucide-react';

// Types
type TerrainType = 'grass' | 'beach' | 'water' | 'road' | 'forest';

type PlotType = 'overgrown' | 'cleared' | 'tent' | 'rv' | 'service' | 'kiosk' | 'sauna' | 'golf' | 'restaurant' | 'vip' | 'shellfish' | 'spa' | 'pier' | 'canoe' | 'beachvolley';

interface Plot {
  id: number;
  type: PlotType;
  grassLevel: number; // 0 to 100
  builtDay?: number;
}

type GuestType = 'tent' | 'rv' | 'family';

interface ActiveGuest {
  id: string;
  name: string;
  type: GuestType;
  nightsLeft: number;
  plotId: number;
}

interface GuestReviewItem {
  id: string;
  guestName: string;
  rating: number;
  text: string;
  day: number;
}

interface MarketingCampaign {
  id: string;
  title: string;
  cost: number;
  durationDays: number;
  daysRemaining: number;
  description: string;
  bonusGuests: number;
  requiresRating?: number;
}

interface CampsiteLevel {
  id: number;
  name: string;
  location: string;
  cols: number;
  rows: number;
  backgroundImage?: string;
  backgroundFallbackImage?: string;
  defaultTerrain: TerrainType[];
  clearCost: number;
  unlockMoney: number;
  unlockRating: number;
  description: string;
  imageEmoji: string;
  isPlus: boolean;
  mapUrl: string;
}

const DEFAULT_DALS_LANGED_TERRAIN: TerrainType[] = [
  'road', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'road',
  'forest', 'road', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'road', 'road', 'forest', 'forest', 'forest', 'forest', 'road', 'forest',
  'water', 'forest', 'road', 'road', 'road', 'road', 'road', 'road', 'road', 'road', 'road', 'road', 'road', 'forest', 'forest', 'water',
  'water', 'water', 'water', 'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'road', 'forest', 'beach', 'beach', 'forest', 'water', 'water',
  'water', 'water', 'water', 'water', 'forest', 'grass', 'grass', 'grass', 'road', 'forest', 'beach', 'beach', 'water', 'water', 'water', 'water',
  'water', 'water', 'water', 'water', 'forest', 'grass', 'grass', 'grass', 'road', 'forest', 'beach', 'water', 'water', 'water', 'water', 'water',
  'water', 'water', 'water', 'water', 'grass', 'grass', 'grass', 'grass', 'grass', 'road', 'water', 'water', 'water', 'water', 'water', 'water',
  'water', 'water', 'water', 'water', 'grass', 'grass', 'grass', 'grass', 'grass', 'forest', 'water', 'water', 'water', 'water', 'water', 'water',
  'water', 'water', 'water', 'water', 'grass', 'grass', 'grass', 'forest', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water',
  'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water'
];

const DEFAULT_VATTERN_TERRAIN: TerrainType[] = [
  'forest', 'forest', 'forest', 'forest', 'forest', 'road', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest',
  'forest', 'forest', 'forest', 'forest', 'road', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest',
  'forest', 'forest', 'road', 'road', 'road', 'road', 'grass', 'grass', 'grass', 'grass', 'forest', 'forest', 'forest', 'forest', 'forest', 'beach',
  'forest', 'road', 'road', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'beach', 'beach', 'beach',
  'forest', 'road', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'beach', 'beach', 'beach', 'water',
  'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'beach', 'beach', 'water', 'water', 'water',
  'forest', 'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'beach', 'beach', 'water', 'water', 'water', 'water', 'water',
  'forest', 'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'beach', 'beach', 'beach', 'water', 'water', 'water', 'water', 'water', 'water',
  'forest', 'forest', 'grass', 'grass', 'grass', 'beach', 'beach', 'beach', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water',
  'grass', 'grass', 'beach', 'beach', 'beach', 'beach', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water'
];

const DEFAULT_NORRA_OLAND_TERRAIN: TerrainType[] = [
  'water', 'water', 'water', 'water', 'water', 'water', 'beach', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'water', 'beach', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'road',
  'water', 'water', 'water', 'water', 'water', 'beach', 'beach', 'grass', 'grass', 'forest', 'forest', 'forest', 'forest', 'road', 'road', 'forest',
  'water', 'water', 'water', 'water', 'water', 'beach', 'beach', 'grass', 'grass', 'grass', 'grass', 'grass', 'road', 'road', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'beach', 'beach', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'forest', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'beach', 'beach', 'grass', 'grass', 'grass', 'grass', 'grass', 'forest', 'forest', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'beach', 'beach', 'grass', 'grass', 'grass', 'grass', 'grass', 'forest', 'forest', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'water', 'beach', 'beach', 'beach', 'grass', 'grass', 'grass', 'grass', 'forest', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'water', 'water', 'beach', 'beach', 'beach', 'beach', 'grass', 'grass', 'forest', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'beach', 'beach', 'beach', 'beach', 'forest', 'forest', 'forest'
];

const DEFAULT_KOSTERHAVET_TERRAIN: TerrainType[] = [
  'forest', 'road', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'water', 'water', 'water', 'water', 'water',
  'forest', 'forest', 'road', 'road', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'water', 'water', 'water', 'water',
  'forest', 'road', 'road', 'road', 'road', 'forest', 'forest', 'grass', 'grass', 'forest', 'forest', 'forest', 'forest', 'water', 'water', 'water',
  'forest', 'forest', 'forest', 'forest', 'road', 'road', 'road', 'grass', 'grass', 'grass', 'forest', 'forest', 'forest', 'forest', 'water', 'water',
  'forest', 'forest', 'forest', 'forest', 'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'forest', 'forest', 'forest', 'water', 'water',
  'forest', 'forest', 'forest', 'forest', 'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'forest', 'water', 'water', 'water',
  'water', 'forest', 'forest', 'forest', 'forest', 'forest', 'grass', 'grass', 'beach', 'beach', 'water', 'water', 'water', 'water', 'water', 'water',
  'water', 'water', 'water', 'forest', 'forest', 'forest', 'forest', 'beach', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water',
  'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water',
  'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water'
];

const DEFAULT_BOTTENVIKEN_TERRAIN: TerrainType[] = [
  'forest', 'forest', 'forest', 'forest', 'forest', 'road', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest',
  'forest', 'forest', 'forest', 'road', 'road', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest',
  'forest', 'road', 'road', 'road', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest',
  'forest', 'road', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'beach', 'beach', 'beach',
  'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'beach', 'beach', 'beach', 'water',
  'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'beach', 'beach', 'water', 'water', 'water',
  'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'beach', 'beach', 'water', 'water', 'water', 'water', 'water',
  'forest', 'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'beach', 'beach', 'beach', 'water', 'water', 'water', 'water', 'water', 'water',
  'forest', 'forest', 'grass', 'grass', 'beach', 'beach', 'beach', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water',
  'forest', 'beach', 'beach', 'beach', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water'
];

const DEFAULT_BOHUS_TERRAIN: TerrainType[] = [
  'water', 'water', 'water', 'water', 'water', 'water', 'water', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'water', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'forest', 'forest', 'grass', 'grass', 'grass', 'grass', 'forest', 'forest', 'forest', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'forest', 'forest', 'forest', 'road',
  'water', 'water', 'water', 'water', 'forest', 'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'road', 'road', 'road', 'road', 'forest',
  'water', 'water', 'water', 'water', 'forest', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'forest', 'forest', 'forest', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'forest', 'forest', 'grass', 'grass', 'grass', 'grass', 'forest', 'forest', 'forest', 'forest', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'forest', 'forest', 'beach', 'beach', 'forest', 'forest', 'forest', 'water', 'forest', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'forest', 'forest',
  'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water', 'water'
];

const TERRAIN_META: Record<TerrainType, { label: string; emoji: string; brushBg: string; overlayTint: string; description: string }> = {
  grass: {
    label: 'Gräs',
    emoji: '🟩',
    brushBg: 'bg-emerald-100 text-emerald-900 border-emerald-400',
    overlayTint: 'bg-emerald-500/40',
    description: 'Gräsyta – här får du bygga campingtomter, stugor, servicehus, reception, restaurang och aktiviteter.'
  },
  water: {
    label: 'Vatten',
    emoji: '🌊',
    brushBg: 'bg-sky-100 text-sky-900 border-sky-400',
    overlayTint: 'bg-sky-500/45',
    description: 'Vatten – här får du endast bygga vattenobjekt som brygga, kanotuthyrning och bastuflotte.'
  },
  beach: {
    label: 'Strand',
    emoji: '🏖️',
    brushBg: 'bg-amber-100 text-amber-900 border-amber-400',
    overlayTint: 'bg-amber-300/50',
    description: 'Sandstrand – ger naturlig +trevnad och tillåter endast strandaktiviteter som beachvolley, minigolf och kiosk.'
  },
  road: {
    label: 'Väg',
    emoji: '🛣️',
    brushBg: 'bg-stone-200 text-stone-900 border-stone-400',
    overlayTint: 'bg-stone-700/50',
    description: 'Infartsväg och vändplan – går ej att bygga på, fungerar som campingens väg.'
  },
  forest: {
    label: 'Skog',
    emoji: '🌲',
    brushBg: 'bg-green-100 text-green-950 border-green-500',
    overlayTint: 'bg-green-900/50',
    description: 'Skog och naturmark – går ej att bygga på, men ger naturlig charm och trevnad.'
  }
};

const createUniformTerrain = (cols: number, rows: number, fill: TerrainType = 'grass'): TerrainType[] =>
  Array.from({ length: cols * rows }, () => fill);

const resolveCampsiteGrid = (
  site: Pick<CampsiteLevel, 'cols' | 'rows' | 'defaultTerrain'>,
  customTerrain?: TerrainType[]
): { cols: number; rows: number; total: number; terrain: TerrainType[] } => {
  const source = customTerrain && customTerrain.length > 0 ? customTerrain : site.defaultTerrain;
  const cols = site.cols;
  // Auto-reconcile 144-cell custom terrain on a 16-col grid to 16×9
  const rows = cols === 16 && source.length === 144 ? 9 : site.rows;
  const total = cols * rows;
  const terrain: TerrainType[] = Array.from({ length: total }, (_, idx) => source[idx] ?? 'grass');
  return { cols, rows, total, terrain };
};

const createInitialPlotsForCampsite = (cols: number, rows: number, terrainMap: TerrainType[]): Plot[] => {
  const totalPlots = cols * rows;
  const initial: Plot[] = [];
  for (let i = 0; i < totalPlots; i++) {
    const terrain = terrainMap[i] ?? 'grass';
    const isNonGrass = terrain !== 'grass';
    initial.push({
      id: i,
      type: isNonGrass ? 'cleared' : 'overgrown',
      grassLevel: isNonGrass ? 0 : Math.floor(Math.random() * 30) + 40
    });
  }
  return initial;
};

const CAMPSITES: CampsiteLevel[] = [
  { 
    id: 1, 
    name: 'Råvarpen & Dalslands Kanal', 
    location: 'Dals Långed', 
    cols: 16, 
    rows: 10, 
    backgroundImage: '/maps/hogsbyn.jpg',
    backgroundFallbackImage: '/maps/hogsbyn.png',
    defaultTerrain: DEFAULT_DALS_LANGED_TERRAIN,
    clearCost: 300, 
    unlockMoney: 0, 
    unlockRating: 1.0, 
    description: 'Lugn insjöcamping vid Dalslands kanal med skog, kanoter och mysiga tält- och husbilsplatser.', 
    imageEmoji: '🌲', 
    isPlus: false,
    mapUrl: 'https://crazycamper.org'
  },
  { 
    id: 2, 
    name: 'Vätterns Strand', 
    location: 'Gränna', 
    cols: 16, 
    rows: 10, 
    backgroundImage: '/maps/vatten_strand.jpg',
    defaultTerrain: DEFAULT_VATTERN_TERRAIN,
    clearCost: 300, 
    unlockMoney: 15000, 
    unlockRating: 3.0, 
    description: 'Klassisk sommarcamping vid Vättern med utsikt mot Visingsö, polkagrisar och många barnfamiljer.', 
    imageEmoji: '☀️', 
    isPlus: false,
    mapUrl: 'https://crazycamper.org'
  },
  { 
    id: 3, 
    name: 'Norra Ölands Sandstrand', 
    location: 'Böda', 
    cols: 16, 
    rows: 10, 
    backgroundImage: '/maps/norra_oland.jpg',
    defaultTerrain: DEFAULT_NORRA_OLAND_TERRAIN,
    clearCost: 500, 
    unlockMoney: 35000, 
    unlockRating: 3.5, 
    description: 'Milslång sandstrand, tallskog och högt tryck på glasskiosk, elplatser och servicehus under högsommaren.', 
    imageEmoji: '🏖️', 
    isPlus: false,
    mapUrl: 'https://crazycamper.org'
  },
  { 
    id: 4, 
    name: 'Kosterhavet & Granitklipporna', 
    location: 'Strömstad', 
    cols: 16, 
    rows: 10, 
    backgroundImage: '/maps/kosterhavet.jpg',
    defaultTerrain: DEFAULT_KOSTERHAVET_TERRAIN,
    clearCost: 650, 
    unlockMoney: 65000, 
    unlockRating: 4.0, 
    description: 'Exklusiv västkustresort vid Kosterhavet med dyra markarbeten på granit, kräsna husbilsgäster och krav på Skaldjursrestaurang & VIP-platser.', 
    imageEmoji: '⚓', 
    isPlus: true,
    mapUrl: 'https://crazycamper.org'
  },
  { 
    id: 5, 
    name: 'Bottenvikens Riviera', 
    location: 'Piteå', 
    cols: 16, 
    rows: 10, 
    backgroundImage: '/maps/bottenviken.jpg',
    defaultTerrain: DEFAULT_BOTTENVIKEN_TERRAIN,
    clearCost: 800, 
    unlockMoney: 110000, 
    unlockRating: 4.3, 
    description: 'Sveriges nordligaste femstjärniga sommarresort med midnattssol, äventyrsgolf, Spa & utomhuspool och enorma gästflöden.', 
    imageEmoji: '☀️', 
    isPlus: true,
    mapUrl: 'https://crazycamper.org'
  },
  { 
    id: 6, 
    name: 'Bohus & Västerhavet', 
    location: 'Bohuslän', 
    cols: 16, 
    rows: 10, 
    backgroundImage: '/maps/bohus.jpg',
    defaultTerrain: DEFAULT_BOHUS_TERRAIN,
    clearCost: 900, 
    unlockMoney: 145000, 
    unlockRating: 4.5, 
    description: 'Solsäkra granitklippor, skärgårdsöar och exklusiva havsnära tomter mitt i Bohusläns vackraste kustband.', 
    imageEmoji: '🦞', 
    isPlus: true,
    mapUrl: 'https://crazycamper.org'
  },
];

interface CrazyCamperAppItem {
  id: string;
  name: string;
  badge: string;
  badgeColor: string;
  emoji: string;
  description: string;
  url: string;
}

const CRAZY_CAMPER_APPS: CrazyCamperAppItem[] = [
  {
    id: 'campsite-swe',
    name: 'Campsite Swe (Huvudappen)',
    badge: 'Gratis / Karta',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    emoji: '🗺️',
    description: 'Hitta tusentals svenska ställplatser, campingar, tömningsstationer och guldkorn på kartan.',
    url: 'https://app.crazycamper.org'
  },
  {
    id: 'helgresan',
    name: 'Vart ska vi åka i helgen? (Resmålsslumparen)',
    badge: '100 % Gratis',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    emoji: '🎲',
    description: 'Snurra fram helgens perfekta campingmål utifrån din position, körtid och live-väder.',
    url: 'https://slumpa.crazycamper.org'
  },
  {
    id: 'quiz',
    name: 'Stora Camping- & Husbilsquizet',
    badge: 'Gratis + Månadstävling',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    emoji: '🧠',
    description: '550+ frågor på 7 språk, lagspel & månadstävling där vinnaren får en personligt lasergraverad touchpenna!',
    url: 'https://quiz.crazycamper.org'
  },
  {
    id: 'campingchefen',
    name: 'Crazy Camper: Campingchefen',
    badge: 'Gratis att prova',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    emoji: '🏕️',
    description: 'Ta över och rusta upp svenska campingplatser från Dals Långed till Piteå i ett mysigt tycoon-spel.',
    url: 'https://campingchefen.crazycamper.org'
  },
  {
    id: 'packa',
    name: 'Packa & Överlev',
    badge: 'Gratis att prova',
    badgeColor: 'bg-orange-100 text-orange-800 border-orange-200',
    emoji: '🚐',
    description: 'Pussla ihop packningen i husbilen och klara oväntade väder- och vägäventyr runt om i Sverige.',
    url: 'https://packnsurvive.crazycamper.org'
  },
  {
    id: 'campingcheck',
    name: 'CampingCheck',
    badge: 'Gratis / Checklista',
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-200',
    emoji: '✅',
    description: 'Smart checklista för sommar & vinter, karta och Camping Slalom.',
    url: 'https://campingcheck.crazycamper.org'
  },
  {
    id: 'lastvikt',
    name: 'Lastvikts- & Totalviktskollen',
    badge: '100 % Gratis verktyg',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-200',
    emoji: '⚖️',
    description: 'Räkna ut exakt lastvikt i husbil, plåtis och husvagn så att du slipper överlast och böter på resan.',
    url: 'https://lastvikt.crazycamper.org'
  }
];

const isCurrentCrazyCamperApp = (appId: string): boolean => {
  if (typeof window === 'undefined') return appId === 'campingchefen';
  const hostname = window.location.hostname.toLowerCase();

  const isCampsiteHost = hostname.startsWith('app.') || hostname.includes('campsite');
  const isHelgHost = hostname.startsWith('slumpa.') || hostname.includes('slumpa') || hostname.includes('helg');
  const isQuizHost = hostname.startsWith('quiz.') || hostname.includes('quiz');
  const isPackaHost = hostname.startsWith('packnsurvive.') || hostname.includes('packnsurvive') || hostname.includes('packa');
  const isCampingCheckHost = hostname.startsWith('campingcheck.') || hostname.includes('campingcheck');
  const isLastviktHost = hostname.startsWith('lastvikt.') || hostname.includes('lastvikt');

  if (appId === 'campsite-swe') return isCampsiteHost;
  if (appId === 'helgresan') return isHelgHost;
  if (appId === 'quiz') return isQuizHost;
  if (appId === 'packa') return isPackaHost;
  if (appId === 'campingcheck') return isCampingCheckHost;
  if (appId === 'lastvikt') return isLastviktHost;
  if (appId === 'campingchefen') {
    return hostname.startsWith('campingchefen.') || hostname.includes('campingchefen') || (!isCampsiteHost && !isHelgHost && !isQuizHost && !isPackaHost && !isCampingCheckHost && !isLastviktHost);
  }
  return false;
};

type ProblemSceneKey =
  | 'power'
  | 'mud'
  | 'toilet'
  | 'mosquito'
  | 'dog'
  | 'flood'
  | 'wifi'
  | 'sewage'
  | 'grill';

interface GuestProblem {
  id: string;
  sceneKey: ProblemSceneKey;
  icon: string;
  title: string;
  description: string;
  options: {
    text: string;
    cost: number;
    effectDescription: string;
    resolve: () => void;
  }[];
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

// Sound effects using Web Audio API
class SoundFX {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playCash() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.08);
    osc.frequency.setValueAtTime(783.99, now + 0.16);
    osc.frequency.setValueAtTime(1046.50, now + 0.24);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.5);
  }

  playBuild() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.2);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  playMow() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(300, now);
    filter.Q.setValueAtTime(3, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.4);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
  }

  playAlert() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(554.37, now + 0.1);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  }
}

const soundFX = new SoundFX();

export default function App() {
  // Game state
  const [day, setDay] = useState<number>(1);
  const [season, setSeason] = useState<number>(1);
  const [isPlusUnlocked, setIsPlusUnlocked] = useState<boolean>(false);
  const [plusCodeInput, setPlusCodeInput] = useState<string>('');
  const [showPlusModal, setShowPlusModal] = useState<boolean>(false);
  const [showThankYouModal, setShowThankYouModal] = useState<boolean>(false);
  const [showEcosystemModal, setShowEcosystemModal] = useState<boolean>(false);
  const [codeCopied, setCodeCopied] = useState<boolean>(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState<boolean>(false);
  const [showTermsModal, setShowTermsModal] = useState<boolean>(false);
  const [user, setUser] = useState<{ email: string; name: string; picture?: string; isPlus?: boolean } | null>(() => {
    try {
      const defaultEmail = 'jerker70@gmail.com';
      const savedAcc = localStorage.getItem(`firebase_user_${defaultEmail}`) || localStorage.getItem(`user_account_${defaultEmail}`);
      if (savedAcc) {
        return JSON.parse(savedAcc);
      }
    } catch (e) {}
    return {
      email: 'jerker70@gmail.com',
      name: 'Jerker (Admin)',
      picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      isPlus: false
    };
  });
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [loginEmailInput, setLoginEmailInput] = useState<string>('jerker70@gmail.com');
  const [isMowingAnimation, setIsMowingAnimation] = useState<boolean>(false);
  const [activeMowPlotId, setActiveMowPlotId] = useState<number | null>(null);
  const [animatingPlotId, setAnimatingPlotId] = useState<number | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState<boolean>(false);
  const mapGridRef = useRef<HTMLDivElement | null>(null);
  const [popoverRect, setPopoverRect] = useState<{ left: number; top: number; bottom: number; width: number; height: number } | null>(null);
  const [terrainBySite, setTerrainBySite] = useState<Record<number, TerrainType[]>>(() => {
    const initial: Record<number, TerrainType[]> = {};
    CAMPSITES.forEach(site => {
      initial[site.id] = resolveCampsiteGrid(site).terrain;
    });
    try {
      const savedBySite = localStorage.getItem('campingchefen_terrain_by_site_v1');
      if (savedBySite) {
        const parsed = JSON.parse(savedBySite);
        if (parsed && typeof parsed === 'object') {
          CAMPSITES.forEach(site => {
            const arr = parsed[site.id];
            if (Array.isArray(arr) && (arr.length === site.cols * site.rows || (site.cols === 16 && arr.length === 144))) {
              initial[site.id] = resolveCampsiteGrid(site, arr).terrain;
            }
          });
          return initial;
        }
      }
      const legacyDals = localStorage.getItem('campingchefen_dals_langed_terrain_v1');
      if (legacyDals) {
        const parsed = JSON.parse(legacyDals);
        if (Array.isArray(parsed) && parsed.length > 0) {
          initial[1] = resolveCampsiteGrid(CAMPSITES[0], parsed).terrain;
        }
      }
    } catch (e) {}
    return initial;
  });
  const [isTerrainEditMode, setIsTerrainEditMode] = useState<boolean>(false);
  const [activeTerrainBrush, setActiveTerrainBrush] = useState<TerrainType>('grass');
  const [isPaintingTerrain, setIsPaintingTerrain] = useState<boolean>(false);
  const [terrainCopied, setTerrainCopied] = useState<boolean>(false);

  // Starting capital with +15% Plus bonus if unlocked
  const baseStartingCapital = 5000;
  const initialCapital = isPlusUnlocked ? Math.round(baseStartingCapital * 1.15) : baseStartingCapital;

  const [money, setMoney] = useState<number>(initialCapital);
  const [rating, setRating] = useState<number>(1.5);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [currentCampsiteId, setCurrentCampsiteId] = useState<number>(1);
  
  const currentCampsite = CAMPSITES.find(c => c.id === currentCampsiteId) || CAMPSITES[0];
  const activeGrid = resolveCampsiteGrid(currentCampsite, terrainBySite[currentCampsite.id]);
  const activeTerrain = activeGrid.terrain;
  const activeHasWater = activeTerrain.includes('water');

  // Difficulty scaling factors
  const revenueFactor = Math.max(0.55, Math.pow(0.92, season - 1));
  const costFactor = Math.min(1.8, Math.pow(1.10, season - 1));
  const unlockRequirementMultiplier = 1 + (season - 1) * 0.25;

  // Plots based on current campsite dimensions
  const [plots, setPlots] = useState<Plot[]>(() =>
    createInitialPlotsForCampsite(activeGrid.cols, activeGrid.rows, activeTerrain)
  );

  const [guests, setGuests] = useState<ActiveGuest[]>([]);
  const [reviewsList, setReviewsList] = useState<GuestReviewItem[]>([]);
  const [campaigns, setCampaigns] = useState<MarketingCampaign[]>([]);
  
  const [selectedPlotId, setSelectedPlotId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'camping' | 'reception' | 'map' | 'marketing' | 'reviews' | 'stats' | 'achievements' | 'help'>('camping');
  
  // Modals
  const [currentProblem, setCurrentProblem] = useState<GuestProblem | null>(null);
  const lastProblemSceneRef = useRef<ProblemSceneKey | null>(null);
  const [problemResultMsg, setProblemResultMsg] = useState<string | null>(null);
  const [overnightSummary, setOvernightSummary] = useState<{
    income: number;
    kioskBonus: number;
    newGuestsCount: number;
    departedCount: number;
    reviews: string[];
    morningEventTitle: string;
    morningEventDesc: string;
  } | null>(null);

  // Milestones & Victory
  const [milestones, setMilestones] = useState({
    m2: false,
    m3: false,
    m4: false,
    m5: false
  });
  const [showVictoryModal, setShowVictoryModal] = useState<boolean>(false);

  // Event log feed
  const [eventLog, setEventLog] = useState<{ id: string; text: string; time: string; type: 'info' | 'success' | 'warning' }[]>([
    { id: '1', text: `Välkommen till Campingchefen (Säsong ${season})! Du driver nu ${currentCampsite.name}.`, time: 'Dag 1', type: 'info' }
  ]);

  const [achievements, setAchievements] = useState<Achievement[]>([
    { id: 'first_clear', title: 'Första spadtaget', description: 'Röj din första igenvuxna ruta.', icon: '🌱', unlocked: false },
    { id: 'first_build', title: 'Campare välkommen', description: 'Bygg din första tält- eller ställplats.', icon: '⛺', unlocked: false },
    { id: 'service_ready', title: 'Modern bekvämlighet', description: 'Bygg ett servicehus för gästernas trevnad.', icon: '🚿', unlocked: false },
    { id: 'rating_3', title: 'Populärt ställe', description: 'Uppnå 3.0 ⭐ i campingbetyg.', icon: '⭐', unlocked: false },
    { id: 'rating_5', title: 'Sveriges Pärla', description: 'Uppnå maximala 5.0 ⭐ i campingbetyg.', icon: '🏆', unlocked: false },
    { id: 'rich_chef', title: 'Campingmiljonär', description: 'Samla ihop 1 000 000 kr i kassan.', icon: '💰', unlocked: false },
    { id: 'season_master', title: 'Säsongsstjärna', description: 'Nå Säsong 2 eller högre i Prestige-läget.', icon: '🔄', unlocked: false },
    { id: 'expansion', title: 'Ny Horizont', description: 'Flytta till en ny större campingplats i Sverige.', icon: '🗺️', unlocked: false }
  ]);

  const [stats, setStats] = useState({
    totalEarned: 0,
    guestsHosted: 0,
    plotsCleared: 0,
    timesMowed: 0,
    problemsSolved: 0,
    campsitesUnlocked: 1
  });

  // Load from localStorage on mount & handle Stripe payment return (?pro=success)
  useEffect(() => {
    const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const isProSuccess = urlParams?.get('pro') === 'success';

    let initialPlus = localStorage.getItem('campingchefen_plus_unlocked') === 'true';

    const saved = localStorage.getItem('campingchefen_save_v6');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setDay(data.day ?? 1);
        setMoney(data.money ?? 5000);
        setRating(data.rating ?? 1.5);
        setSeason(data.season ?? 1);
        const loadedSiteId = data.currentCampsiteId ?? 1;
        setCurrentCampsiteId(loadedSiteId);
        if (data.isPlusUnlocked) initialPlus = true;
        if (data.plots) {
          const loadedSite = CAMPSITES.find(c => c.id === loadedSiteId) || CAMPSITES[0];
          const resolved = resolveCampsiteGrid(loadedSite, terrainBySite[loadedSite.id]);
          if (data.plots.length !== resolved.total) {
            setPlots(createInitialPlotsForCampsite(resolved.cols, resolved.rows, resolved.terrain));
          } else {
            setPlots(data.plots);
          }
        }
        if (data.guests) setGuests(data.guests);
        if (data.reviewsList) setReviewsList(data.reviewsList);
        if (data.campaigns) setCampaigns(data.campaigns);
        if (data.milestones) setMilestones(data.milestones);
        if (data.achievements) setAchievements(data.achievements);
        if (data.stats) setStats(data.stats);
        if (data.eventLog) setEventLog(data.eventLog);
      } catch (e) {
        console.error('Failed to load save', e);
      }
    }

    // Handle return from Stripe checkout (?pro=success)
    if (isProSuccess) {
      initialPlus = true;
      setIsPlusUnlocked(true);
      setShowThankYouModal(true);
      setShowPlusModal(false);
      localStorage.setItem('campingchefen_plus_unlocked', 'true');

      // Update save in localStorage immediately
      try {
        const existingSave = localStorage.getItem('campingchefen_save_v6');
        const parsed = existingSave ? JSON.parse(existingSave) : {};
        parsed.isPlusUnlocked = true;
        if ((parsed.day ?? 1) === 1 && (parsed.money ?? 5000) < 10000) {
          parsed.money = Math.round((parsed.money ?? 5000) * 1.15);
          setMoney(parsed.money);
        }
        localStorage.setItem('campingchefen_save_v6', JSON.stringify(parsed));
      } catch (e) {}

      // Save on user's Firebase / account profile if logged in
      setUser(prevUser => {
        if (prevUser) {
          const updatedUser = { ...prevUser, isPlus: true };
          try {
            localStorage.setItem(`firebase_user_${prevUser.email}`, JSON.stringify(updatedUser));
            localStorage.setItem(`user_account_${prevUser.email}`, JSON.stringify(updatedUser));
          } catch (e) {}
          return updatedUser;
        }
        return prevUser;
      });

      addLog('👑 Campingchefen Plus har aktiverats! Tack för ditt köp på Stripe.', 'success');
      soundFX.playCash();

      // Clean ?pro=success from URL without page reload
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('pro');
        const cleanSearch = url.searchParams.toString();
        const cleanUrl = url.pathname + (cleanSearch ? `?${cleanSearch}` : '') + url.hash;
        window.history.replaceState({}, document.title, cleanUrl);
      } catch (e) {}
    } else {
      setIsPlusUnlocked(initialPlus);
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    const data = { day, money, rating, season, currentCampsiteId, isPlusUnlocked, plots, guests, reviewsList, campaigns, milestones, achievements, stats, eventLog };
    localStorage.setItem('campingchefen_save_v6', JSON.stringify(data));
    if (isPlusUnlocked) {
      localStorage.setItem('campingchefen_plus_unlocked', 'true');
      if (user) {
        try {
          const updatedUser = { ...user, isPlus: true };
          localStorage.setItem(`firebase_user_${user.email}`, JSON.stringify(updatedUser));
          localStorage.setItem(`user_account_${user.email}`, JSON.stringify(updatedUser));
        } catch (e) {}
      }
    }
  }, [day, money, rating, season, currentCampsiteId, isPlusUnlocked, plots, guests, reviewsList, campaigns, milestones, achievements, stats, eventLog, user]);

  // Save custom terrain per campsite & stop dragging on pointer up
  useEffect(() => {
    try {
      localStorage.setItem('campingchefen_terrain_by_site_v1', JSON.stringify(terrainBySite));
    } catch (e) {}
  }, [terrainBySite]);

  useEffect(() => {
    if (!isPaintingTerrain) return;
    const stopPainting = () => setIsPaintingTerrain(false);
    window.addEventListener('mouseup', stopPainting);
    window.addEventListener('touchend', stopPainting);
    return () => {
      window.removeEventListener('mouseup', stopPainting);
      window.removeEventListener('touchend', stopPainting);
    };
  }, [isPaintingTerrain]);

  const paintTerrainCell = (plotId: number) => {
    const siteId = currentCampsite.id;
    const baseTerrain = activeGrid.terrain;
    setTerrainBySite(prev => {
      const currentArr = prev[siteId] && prev[siteId].length === activeGrid.total ? prev[siteId] : baseTerrain;
      if (currentArr[plotId] === activeTerrainBrush) return prev;
      const nextArr = [...currentArr];
      nextArr[plotId] = activeTerrainBrush;
      return { ...prev, [siteId]: nextArr };
    });
    setPlots(prev =>
      prev.map(p => {
        if (p.id !== plotId) return p;
        if (activeTerrainBrush !== 'grass' && p.type === 'overgrown') {
          return { ...p, type: 'cleared', grassLevel: 0 };
        }
        return p;
      })
    );
  };

  const handleCopyTerrainArray = () => {
    const { cols, rows, terrain } = activeGrid;
    const lines: string[] = [];
    for (let r = 0; r < rows; r++) {
      const slice = terrain.slice(r * cols, (r + 1) * cols).map(t => `'${t}'`).join(', ');
      lines.push(`  ${slice}`);
    }
    const constName = `DEFAULT_SITE_${currentCampsite.id}_TERRAIN`;
    const formatted = `const ${constName}: TerrainType[] = [\n${lines.join(',\n')}\n];`;
    navigator.clipboard?.writeText(formatted);
    setTerrainCopied(true);
    setTimeout(() => setTerrainCopied(false), 2500);
    addLog(`📋 Kopierade terräng-array för ${currentCampsite.location} (${cols}×${rows}).`, 'success');
  };

  // Activate Plus via code or purchase
  const handleActivatePlus = () => {
    if (plusCodeInput.trim().toUpperCase() === 'PACKAPRO1MAN' || plusCodeInput.trim().toUpperCase() === 'CAMPINGPRO') {
      setIsPlusUnlocked(true);
      localStorage.setItem('campingchefen_plus_unlocked', 'true');
      if (day === 1 && money < 10000) {
        setMoney(m => Math.round(m * 1.15));
      }
      if (user) {
        try {
          const updatedUser = { ...user, isPlus: true };
          localStorage.setItem(`firebase_user_${user.email}`, JSON.stringify(updatedUser));
          localStorage.setItem(`user_account_${user.email}`, JSON.stringify(updatedUser));
          setUser(updatedUser);
        } catch (e) {}
      }
      setShowPlusModal(false);
      setShowThankYouModal(true);
      setPlusCodeInput('');
      addLog('👑 Campingchefen Plus har aktiverats med koden PACKAPRO1MAN!', 'success');
      soundFX.playCash();
    } else {
      alert('Ogiltig kod! Testa koden PACKAPRO1MAN för 1 månad gratis eller köp via Stripe.');
    }
  };

  const handleSimulatePurchase = () => {
    setIsPlusUnlocked(true);
    localStorage.setItem('campingchefen_plus_unlocked', 'true');
    if (day === 1 && money < 10000) {
      setMoney(m => Math.round(m * 1.15));
    }
    if (user) {
      try {
        const updatedUser = { ...user, isPlus: true };
        localStorage.setItem(`firebase_user_${user.email}`, JSON.stringify(updatedUser));
        localStorage.setItem(`user_account_${user.email}`, JSON.stringify(updatedUser));
        setUser(updatedUser);
      } catch (e) {}
    }
    setShowPlusModal(false);
    setShowThankYouModal(true);
    addLog('👑 Tack för ditt köp av Campingchefen Plus! Alla förmåner är aktiverade.', 'success');
    soundFX.playCash();
  };

  // Restart career handler
  const handleRestartCareer = () => {
    if (confirm('Är du säker på att du vill starta om karriären? All sparad progress raderas.')) {
      localStorage.removeItem('campingchefen_save_v6');
      window.location.reload();
    }
  };

  // Start Next Season
  const handleStartNextSeason = () => {
    const nextSeason = season + 1;
    setSeason(nextSeason);
    setDay(1);
    const startCap = isPlusUnlocked ? Math.round(5000 * 1.15) : 5000;
    setMoney(startCap);
    setRating(Math.min(5.0, parseFloat((1.5 + (nextSeason - 1) * 0.2).toFixed(1))));
    setCurrentCampsiteId(1);
    setGuests([]);
    setCampaigns([]);
    setShowVictoryModal(false);
    setMilestones({ m2: false, m3: false, m4: false, m5: false });

    const startingCampsite = CAMPSITES[0];
    const startGrid = resolveCampsiteGrid(startingCampsite, terrainBySite[startingCampsite.id]);
    setPlots(createInitialPlotsForCampsite(startGrid.cols, startGrid.rows, startGrid.terrain));
    addLog(`🏆 Startade Säsong ${nextSeason}! Tuffare ekonomi men högre startbetyg.`, 'success');
    soundFX.playCash();
  };

  // Check milestones and achievements
  useEffect(() => {
    if (!milestones.m2 && rating >= 2.0) {
      setMilestones(m => ({ ...m, m2: true }));
      setMoney(mon => mon + 500);
      addLog('🏆 Milstolpe nådd: 2.0 ⭐ "Bygdens Hemliga Pärla"! +500 kr i kommunalt bidrag.', 'success');
      soundFX.playCash();
    }
    if (!milestones.m3 && rating >= 3.0) {
      setMilestones(m => ({ ...m, m3: true }));
      addLog('🏆 Milstolpe nådd: 3.0 ⭐ "Populär Sommarfavorit"! +20% prisökning på alla platser.', 'success');
      soundFX.playCash();
    }
    if (!milestones.m4 && rating >= 4.0) {
      setMilestones(m => ({ ...m, m4: true }));
      setMoney(mon => mon + 2000);
      addLog('🏆 Milstolpe nådd: 4.0 ⭐ "Sveriges Mysigaste Ställplats"! +2 000 kr i utmärkelsebonus.', 'success');
      soundFX.playCash();
    }
    if (!milestones.m5 && rating >= 5.0 && currentCampsiteId >= 5) {
      setMilestones(m => ({ ...m, m5: true }));
      setShowVictoryModal(true);
      addLog('🏆 Milstolpe nådd: 5.0 ⭐ på Fjällresorten! Säsongen är klar.', 'success');
      soundFX.playCash();
    }

    setAchievements(prev => prev.map(ach => {
      if (ach.unlocked) return ach;
      let shouldUnlock = false;
      if (ach.id === 'first_clear' && stats.plotsCleared >= 1) shouldUnlock = true;
      if (ach.id === 'first_build' && plots.some(p => p.type !== 'overgrown' && p.type !== 'cleared')) shouldUnlock = true;
      if (ach.id === 'service_ready' && plots.some(p => p.type === 'service')) shouldUnlock = true;
      if (ach.id === 'rating_3' && rating >= 3.0) shouldUnlock = true;
      if (ach.id === 'rating_5' && rating >= 5.0) shouldUnlock = true;
      if (ach.id === 'rich_chef' && money >= 1000000) shouldUnlock = true;
      if (ach.id === 'season_master' && season >= 2) shouldUnlock = true;
      if (ach.id === 'expansion' && currentCampsiteId > 1) shouldUnlock = true;
      return shouldUnlock ? { ...ach, unlocked: true } : ach;
    }));
  }, [plots, rating, money, stats, milestones, currentCampsiteId, season]);

  // Toggle sound
  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundFX.enabled = next;
  };

  const addLog = (text: string, type: 'info' | 'success' | 'warning' = 'info') => {
    setEventLog(prev => [
      { id: Date.now().toString() + Math.random(), text, time: `Dag ${day}`, type },
      ...prev.slice(0, 25)
    ]);
  };

  // Switch / Expand Campsite
  const handleSwitchCampsite = (targetId: number) => {
    const target = CAMPSITES.find(c => c.id === targetId);
    if (!target) return;

    if (target.isPlus && !isPlusUnlocked) {
      setShowPlusModal(true);
      return;
    }

    const reqMoney = Math.round(target.unlockMoney * unlockRequirementMultiplier);
    if (money < reqMoney || rating < target.unlockRating) {
      alert(`Du uppfyller inte kraven för ${target.name}! Kräver ${reqMoney.toLocaleString()} kr och ${target.unlockRating} ⭐.`);
      return;
    }

    if (!confirm(`Vill du flytta verksamheten till ${target.name} (${target.location})? En startbit av kassan investeras i den nya anläggningen.`)) {
      return;
    }

    const relocationCost = Math.min(money, Math.max(2000, Math.floor(reqMoney * 0.4)));
    setMoney(m => m - relocationCost);
    setCurrentCampsiteId(target.id);
    setGuests([]);

    const targetGrid = resolveCampsiteGrid(target, terrainBySite[target.id]);
    setPlots(createInitialPlotsForCampsite(targetGrid.cols, targetGrid.rows, targetGrid.terrain));
    setSelectedPlotId(null);
    setStats(s => ({ ...s, campsitesUnlocked: Math.max(s.campsitesUnlocked, target.id) }));
    addLog(`🗺️ Flyttade till ${target.name} i ${target.location}! Nya äventyr väntar.`, 'success');
    setActiveTab('camping');
    soundFX.playCash();
  };

  const triggerPlotAnimation = (id: number) => {
    setAnimatingPlotId(id);
    setTimeout(() => {
      setAnimatingPlotId(null);
    }, 1200);
  };

  // Clear plot
  const handleClearPlot = (id: number) => {
    const terrain = activeTerrain[id] ?? 'grass';
    if (terrain !== 'grass') {
      alert('Här finns ingen sly att röja — detta är inte gräsyta.');
      return;
    }
    // Level 3 Höga Kusten has slightly higher clearing cost (500 kr base)
    const baseClear = currentCampsite.id === 3 ? 500 : currentCampsite.clearCost;
    const cost = Math.round(baseClear * costFactor);
    if (money < cost) {
      alert(`Inte tillräckligt med pengar! Du behöver ${cost} kr för att röja denna mark.`);
      return;
    }
    setMoney(m => m - cost);
    triggerPlotAnimation(id);
    setPlots(plots.map(p => p.id === id ? { ...p, type: 'cleared', grassLevel: 20 } : p));
    setStats(s => ({ ...s, plotsCleared: s.plotsCleared + 1 }));
    addLog(`Röjde sly och mark på ruta #${id + 1} (${currentCampsite.name}).`, 'success');
    soundFX.playBuild();
  };

  const BUILDING_LIMITS: Partial<Record<PlotType, number>> = {
    service: 2,
    kiosk: 2,
    restaurant: 1,
    golf: 1,
    sauna: 1,
    spa: 1,
    shellfish: 1,
    pier: 1,
    canoe: 1,
    beachvolley: 1
  };

  const getBuiltCount = (type: PlotType): number => plots.filter(p => p.type === type).length;
  const getBuildingLimit = (type: PlotType): number | null => BUILDING_LIMITS[type] ?? null;

  // Build structure
  const handleBuild = (id: number, type: PlotType, baseCost: number) => {
    const terrain = activeTerrain[id] ?? 'grass';
    const waterTypes: PlotType[] = ['pier', 'canoe', 'sauna'];
    const beachTypes: PlotType[] = ['beachvolley', 'golf', 'kiosk'];
    const grassTypes: PlotType[] = activeHasWater
      ? ['tent', 'rv', 'vip', 'service', 'kiosk', 'golf', 'restaurant', 'shellfish', 'spa']
      : ['tent', 'rv', 'vip', 'service', 'kiosk', 'sauna', 'golf', 'restaurant', 'shellfish', 'spa'];

    if (terrain === 'road' || terrain === 'forest') {
      alert('Går ej att bygga här — denna ruta är väg eller skogsmark.');
      return;
    }
    if (terrain === 'water' && !waterTypes.includes(type)) {
      alert('På vattenrutor får du endast bygga vattenobjekt (Brygga, Kanotuthyrning eller Bastuflotte).');
      return;
    }
    if (terrain === 'beach' && !beachTypes.includes(type)) {
      alert('På sandstranden får du endast bygga strandaktiviteter (Beachvolley, Äventyrsgolf eller Kiosk).');
      return;
    }
    if (terrain === 'grass' && !grassTypes.includes(type)) {
      alert('Denna byggnad kan inte placeras på gräsytan.');
      return;
    }

    const limit = getBuildingLimit(type);
    const currentCount = getBuiltCount(type);
    if (limit !== null && currentCount >= limit) {
      return;
    }

    // Check if Plus building
    const plusTypes: PlotType[] = ['shellfish', 'spa', 'vip'];
    if (plusTypes.includes(type) && !isPlusUnlocked) {
      setShowPlusModal(true);
      return;
    }

    const cost = Math.round(baseCost * costFactor);
    if (money < cost) {
      alert(`Inte tillräckligt med pengar! Kostar ${cost} kr.`);
      return;
    }
    setMoney(m => m - cost);
    triggerPlotAnimation(id);
    setPlots(plots.map(p => p.id === id ? { ...p, type, builtDay: day } : p));
    soundFX.playBuild();
    setSelectedPlotId(null);

    const typeNames: Record<PlotType, string> = {
      overgrown: 'Igenvuxen',
      cleared: 'Röjd mark',
      tent: 'Enkel tältplats',
      rv: 'Ställplats med elstolpe',
      service: 'Servicehus / Toalett',
      kiosk: 'Glasskiosk',
      sauna: 'Vedeldad Bastuflotte',
      golf: 'Äventyrsgolfbana',
      restaurant: 'Campingrestaurang',
      vip: 'VIP-ställplats',
      shellfish: 'Skaldjursrestaurang',
      spa: 'Fjäll-Spa',
      pier: 'Brygga',
      canoe: 'Kanotuthyrning',
      beachvolley: 'Beachvolleyplan'
    };

    addLog(`Byggde ${typeNames[type]} på ruta #${id + 1}.`, 'success');

    if (type === 'service') setRating(r => Math.min(5.0, parseFloat((r + 0.3).toFixed(1))));
    if (type === 'kiosk') setRating(r => Math.min(5.0, parseFloat((r + 0.15).toFixed(1))));
    if (type === 'sauna') setRating(r => Math.min(5.0, parseFloat((r + 0.4).toFixed(1))));
    if (type === 'golf') setRating(r => Math.min(5.0, parseFloat((r + 0.25).toFixed(1))));
    if (type === 'restaurant') setRating(r => Math.min(5.0, parseFloat((r + 0.5).toFixed(1))));
    if (type === 'shellfish') setRating(r => Math.min(5.0, parseFloat((r + 0.5).toFixed(1))));
    if (type === 'spa') setRating(r => Math.min(5.0, parseFloat((r + 0.6).toFixed(1))));
    if (type === 'pier') setRating(r => Math.min(5.0, parseFloat((r + 0.2).toFixed(1))));
    if (type === 'canoe') setRating(r => Math.min(5.0, parseFloat((r + 0.25).toFixed(1))));
    if (type === 'beachvolley') setRating(r => Math.min(5.0, parseFloat((r + 0.2).toFixed(1))));
  };

  // Demolish structure
  const handleDemolish = (id: number) => {
    if (!confirm('Vill du verkligen riva denna byggnad och återställa till röjd yta?')) return;
    const isNonGrass = (activeTerrain[id] ?? 'grass') !== 'grass';
    setPlots(plots.map(p => p.id === id ? { ...p, type: 'cleared', grassLevel: isNonGrass ? 0 : 10 } : p));
    setGuests(prev => prev.filter(g => g.plotId !== id));
    soundFX.playBuild();
    setSelectedPlotId(null);
    addLog(`Rivit byggnad på ruta #${id + 1}.`, 'warning');
  };

  // Upgrade existing plot/building
  const getUpgradeOption = (type: PlotType, terrain: TerrainType): { targetType: PlotType; label: string; baseCost: number; isPlus?: boolean } | null => {
    if (type === 'tent') return { targetType: 'rv', label: 'Ställplats med el', baseCost: 500 };
    if (type === 'rv') return { targetType: 'vip', label: 'VIP-plats (Plus)', baseCost: 2100, isPlus: true };
    if (type === 'pier') return { targetType: 'canoe', label: 'Kanotuthyrning', baseCost: 600 };
    if (type === 'canoe') return { targetType: 'sauna', label: 'Bastuflotte', baseCost: 2100 };
    if (type === 'kiosk' && terrain === 'grass') return { targetType: 'restaurant', label: 'Campingrestaurang', baseCost: 7300 };
    if (type === 'restaurant') return { targetType: 'shellfish', label: 'Skaldjursrestaurang (Plus)', baseCost: 3500, isPlus: true };
    return null;
  };

  const handleUpgradePlot = (id: number) => {
    const plot = plots.find(p => p.id === id);
    if (!plot) return;
    const terrain = activeTerrain[id] ?? 'grass';
    const upgrade = getUpgradeOption(plot.type, terrain);
    if (!upgrade) return;

    const targetLimit = getBuildingLimit(upgrade.targetType);
    if (targetLimit !== null && getBuiltCount(upgrade.targetType) >= targetLimit) {
      return;
    }

    if (upgrade.isPlus && !isPlusUnlocked) {
      setShowPlusModal(true);
      return;
    }

    const cost = Math.round(upgrade.baseCost * costFactor);
    if (money < cost) {
      alert(`Inte tillräckligt med pengar! Uppgradering kostar ${cost} kr.`);
      return;
    }

    setMoney(m => m - cost);
    triggerPlotAnimation(id);
    setPlots(plots.map(p => p.id === id ? { ...p, type: upgrade.targetType, builtDay: day } : p));
    soundFX.playBuild();
    setSelectedPlotId(null);
    addLog(`⬆️ Uppgraderade ruta #${id + 1} till ${upgrade.label}!`, 'success');
    if (upgrade.targetType === 'sauna') setRating(r => Math.min(5.0, parseFloat((r + 0.25).toFixed(1))));
    if (upgrade.targetType === 'restaurant') setRating(r => Math.min(5.0, parseFloat((r + 0.35).toFixed(1))));
    if (upgrade.targetType === 'shellfish') setRating(r => Math.min(5.0, parseFloat((r + 0.3).toFixed(1))));
    if (upgrade.targetType === 'canoe') setRating(r => Math.min(5.0, parseFloat((r + 0.15).toFixed(1))));
  };

  // Mow grass
  const handleMowGrass = () => {
    const cost = Math.round(50 * costFactor);
    if (money < cost) {
      alert(`Du behöver ${cost} kr för bensin till gräsklipparen!`);
      return;
    }
    setMoney(m => m - cost);
    const mowTargetIds = plots.filter(p => (activeTerrain[p.id] ?? 'grass') === 'grass').map(p => p.id);

    setIsMowingAnimation(true);
    setActiveMowPlotId(mowTargetIds[0] ?? 0);

    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step < mowTargetIds.length) {
        setActiveMowPlotId(mowTargetIds[step]);
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsMowingAnimation(false);
          setActiveMowPlotId(null);
        }, 300);
      }
    }, activeGrid.total > 80 ? 45 : 120);

    setPlots(plots.map(p => ({ ...p, grassLevel: 0 })));
    setRating(r => Math.min(5.0, parseFloat((r + 0.1).toFixed(1))));
    setStats(s => ({ ...s, timesMowed: s.timesMowed + 1 }));
    addLog('🚜 Gräsklipparen körde över alla tomter och klippte gräset! Gästerna jublar.', 'success');
    soundFX.playMow();
  };

  // Buy Marketing Campaign
  const buyCampaign = (campaignType: 'sign' | 'local' | 'magazine' | 'app') => {
    let title = '';
    let baseCost = 0;
    let duration = 3;
    let bonus = 2;
    let reqRating = 0;

    if (campaignType === 'sign') {
      title = 'Hemmagjord träskylt vid riksvägen';
      baseCost = 300;
      duration = 3;
      bonus = 2;
    } else if (campaignType === 'local') {
      title = 'Annons i Lokalbladet';
      baseCost = 600;
      duration = 3;
      bonus = 3;
    } else if (campaignType === 'magazine') {
      title = "Helsidesannons i 'Husbil & Camping'";
      baseCost = 1400;
      duration = 3;
      bonus = 5;
      reqRating = 2.5;
    } else if (campaignType === 'app') {
      title = "Samarbete med appen 'Campsite Swe'";
      baseCost = 2000;
      duration = 5;
      bonus = 8;
    }

    const cost = Math.round(baseCost * costFactor);

    if (rating < reqRating) {
      alert(`Kräver minst ${reqRating} ⭐ i betyg för att denna kampanj ska ge önskat resultat!`);
      return;
    }

    if (money < cost) {
      alert(`Inte tillräckligt med pengar! Kräver ${cost} kr.`);
      return;
    }

    setMoney(m => m - cost);
    setCampaigns(prev => [
      ...prev.filter(c => c.title !== title),
      {
        id: Date.now().toString(),
        title,
        cost,
        durationDays: duration,
        daysRemaining: duration,
        description: title,
        bonusGuests: bonus
      }
    ]);

    addLog(`📣 Startade marknadsföringskampanj: "${title}" (${cost} kr).`, 'success');
    soundFX.playBuild();
  };

  // Guest Problem Generator
  const generateRandomProblem = (): GuestProblem => {
    const problemsList: Omit<GuestProblem, 'id'>[] = [
      {
        sceneKey: 'power',
        icon: '⚡',
        title: 'Säkringen har gått i elstolpe 3!',
        description: 'En husbilsgäst står utan kaffe och ström efter morgonduschen.',
        options: [
          {
            text: 'A: Fixa själv med ficklampa i elskåpet (Gratis)',
            cost: 0,
            effectDescription: '50% chans att det lyckas (+0.1 betyg) eller misslyckas (-0.1 betyg).',
            resolve: () => {
              const success = Math.random() > 0.5;
              if (success) {
                setRating(r => Math.min(5.0, parseFloat((r + 0.1).toFixed(1))));
                setProblemResultMsg('Du hittade rätt säkring med ficklampan! Gästen tackar hjärtligt.');
                addLog('Säkringen lagades galant av Campingchefen.', 'success');
              } else {
                setRating(r => Math.max(1.0, parseFloat((r - 0.1).toFixed(1))));
                setProblemResultMsg('Du drog ut fel sladd i mörkret. Gästen suckar djupt.');
                addLog('Säkringsreparationen misslyckades.', 'warning');
              }
            }
          },
          {
            text: 'B: Ring jour-elektriker (-250 kr)',
            cost: 250,
            effectDescription: '100% garanterat nöjd gäst (+0.2 betyg).',
            resolve: () => {
              setMoney(m => m - 250);
              setRating(r => Math.min(5.0, parseFloat((r + 0.2).toFixed(1))));
              setProblemResultMsg('Jour-elektrikern kom på fem minuter. Gästen är överväldigad av servicen!');
              addLog('Jour-elektriker fixade elen.', 'success');
            }
          }
        ]
      },
      {
        sceneKey: 'mud',
        icon: '🚐',
        title: 'Tysk husbil har kört fast i leran vid sjön!',
        description: 'Familjen Müller kom lite för nära vattenbrynet och hjulen spinner.',
        options: [
          {
            text: 'A: Dra loss med campingens traktor (-50 kr bränsle)',
            cost: 50,
            effectDescription: '+0.3 betyg och +150 kr i dricks från glada tyskar.',
            resolve: () => {
              setMoney(m => m + 100);
              setRating(r => Math.min(5.0, parseFloat((r + 0.3).toFixed(1))));
              setProblemResultMsg('Traktorn drog loss husbilen galant! Familjen Müller gav 150 kr i dricks.');
              addLog('Tysk husbil räddad ur leran med traktor.', 'success');
            }
          },
          {
            text: 'B: Låt dem vänta på bärgare (0 kr)',
            cost: 0,
            effectDescription: '-0.2 i betyg och sur stämning.',
            resolve: () => {
              setRating(r => Math.max(1.0, parseFloat((r - 0.2).toFixed(1))));
              setProblemResultMsg('Bärgaren tog tre timmar. Familjen lämnar en sur recension.');
              addLog('Husbil fick vänta länge på bärgare.', 'warning');
            }
          }
        ]
      },
      {
        sceneKey: 'toilet',
        icon: '🧻',
        title: 'Toalettpapperet i servicehuset är slut mitt i natten!',
        description: 'En panikslagen gäst knackar på receptionen kl 02:00.',
        options: [
          {
            text: 'A: Spring dit med nya rullar direkt (Gratis)',
            cost: 0,
            effectDescription: '+0.2 i betyg för legendarisk serviceinlevelse.',
            resolve: () => {
              setRating(r => Math.min(5.0, parseFloat((r + 0.2).toFixed(1))));
              setProblemResultMsg('Du sprang i morgonrocken med toarullar. Gästen kallar dig en hjälte!');
              addLog('Räddade natten med nya toarullar.', 'success');
            }
          },
          {
            text: 'B: Säg att det fylls på kl 08:00',
            cost: 0,
            effectDescription: '-0.3 i betyg.',
            resolve: () => {
              setRating(r => Math.max(1.0, parseFloat((r - 0.3).toFixed(1))));
              setProblemResultMsg('Gästen fick använda tidningspapper. Inte populärt.');
              addLog('Inget toalettpapper på natten.', 'warning');
            }
          }
        ]
      },
      {
        sceneKey: 'mosquito',
        icon: '🦟',
        title: 'Mygginvasion vid grillplatsen!',
        description: 'Skymningen faller över sjön och hungriga myggsvärmar surrar runt gästernas kvällsgrillning.',
        options: [
          {
            text: 'A: Dela ut gratis myggmedel & tänd myggspiraler (-400 kr)',
            cost: 400,
            effectDescription: 'Gästerna älskar omtanken (+0.3 betyg).',
            resolve: () => {
              setMoney(m => m - 400);
              setRating(r => Math.min(5.0, parseFloat((r + 0.3).toFixed(1))));
              setProblemResultMsg('Myggspiralerna ryker mysigt och gästerna njuter av grillkvällen utan ett enda bett!');
              addLog('Mygginvasionen stoppad med myggmedel & spiraler.', 'success');
            }
          },
          {
            text: 'B: Säg att mygg hör till den svenska sommaren (0 kr)',
            cost: 0,
            effectDescription: 'Några kliande gäster sänker betyget (-0.2 betyg).',
            resolve: () => {
              setRating(r => Math.max(1.0, parseFloat((r - 0.2).toFixed(1))));
              setProblemResultMsg('Gästerna fick äta korven inne i husvagnen och kliar sig surmulet.');
              addLog('Kliande gäster klagade på myggen vid grillplatsen.', 'warning');
            }
          }
        ]
      },
      {
        sceneKey: 'dog',
        icon: '🐕',
        title: 'En lös golden retriever har stulit grillkorven på grannplatsen!',
        description: 'En överlycklig hund svischade förbi förtältet och sprang iväg med familjens hela korvpaket!',
        options: [
          {
            text: 'A: Bjud familjen på ny korv & glass från kiosken (-350 kr)',
            cost: 350,
            effectDescription: 'Alla skrattar åt händelsen (+0.3 betyg).',
            resolve: () => {
              setMoney(m => m - 350);
              setRating(r => Math.min(5.0, parseFloat((r + 0.3).toFixed(1))));
              setProblemResultMsg('Familjen fick nystekt korv och glass till barnen – snart skrattar hela grannskapet åt korvtjuven!');
              addLog('Räddade grillmiddagen med ny korv & glass efter hundbus.', 'success');
            }
          },
          {
            text: 'B: Be hundägaren lösa det själv (0 kr)',
            cost: 0,
            effectDescription: 'Dålig stämning på campingen (-0.2 betyg).',
            resolve: () => {
              setRating(r => Math.max(1.0, parseFloat((r - 0.2).toFixed(1))));
              setProblemResultMsg('Det blev högljutt gnabb mellan grannarna vid tälten resten av kvällen.');
              addLog('Dålig stämning efter stulen grillkorv.', 'warning');
            }
          }
        ]
      },
      {
        sceneKey: 'flood',
        icon: '🌊',
        title: 'Skyfall! Vattenpölar samlas på de låglänta platserna!',
        description: 'Åskmolnen tömmer sig över campingen och vattnet stiger snabbt runt hjulen på en husvagn.',
        options: [
          {
            text: 'A: Lägg ut trätrall och grusa upp direkt (-800 kr)',
            cost: 800,
            effectDescription: 'Gästerna håller sig torra om fötterna (+0.3 betyg).',
            resolve: () => {
              setMoney(m => m - 800);
              setRating(r => Math.min(5.0, parseFloat((r + 0.3).toFixed(1))));
              setProblemResultMsg('Trätrallarna och gruset räddade förtälten! Gästerna berömmer din snabba insats.');
              addLog('Skyfallet hanterades galant med trätrall och grus.', 'success');
            }
          },
          {
            text: 'B: Vänta tills solen torkar upp imorgon (0 kr)',
            cost: 0,
            effectDescription: 'Leriga skor i husbilarna (-0.3 betyg).',
            resolve: () => {
              setRating(r => Math.max(1.0, parseFloat((r - 0.3).toFixed(1))));
              setProblemResultMsg('Gästerna fick vada ut till servicehuset i gummistövlar och drog in lera i husbilarna.');
              addLog('Vattenpölar och lera efter skyfallet drog ner betyget.', 'warning');
            }
          }
        ]
      },
      {
        sceneKey: 'wifi',
        icon: '📡',
        title: 'WiFi-routern har hängt sig mitt under barnens fredagsmys!',
        description: 'Ikonerna snurrar oändligt på surfplattorna i husbilarna medan routern bara blinkar ilsket rött.',
        options: [
          {
            text: 'A: Starta om & uppgradera routern direkt (-500 kr)',
            cost: 500,
            effectDescription: 'Snabbt internet på hela campingen (+0.2 betyg).',
            resolve: () => {
              setMoney(m => m - 500);
              setRating(r => Math.min(5.0, parseFloat((r + 0.2).toFixed(1))));
              setProblemResultMsg('Med den nya routern flyter fredagsmyset i HD-kvalitet ända bort till yttersta udden!');
              addLog('WiFi uppgraderades mitt under fredagsmyset.', 'success');
            }
          },
          {
            text: 'B: Tipsa om att spela brädspel istället (0 kr)',
            cost: 0,
            effectDescription: 'Tonåringarna muttrar (-0.2 betyg).',
            resolve: () => {
              setRating(r => Math.max(1.0, parseFloat((r - 0.2).toFixed(1))));
              setProblemResultMsg('”Fia med knuff” slog inte riktigt lika högt som fredagsfilmen bland tonåringarna.');
              addLog('WiFi låg nere under fredagsmyset.', 'warning');
            }
          }
        ]
      },
      {
        sceneKey: 'sewage',
        icon: '🚛',
        title: 'Tömningsstationen för gråvatten & latrin är full!',
        description: 'Varningslampan blinkar ilsket rött vid tömningsbrunnen precis när morgonens husbilar står redo.',
        options: [
          {
            text: 'A: Ring jour-slambilen akut (-1 200 kr)',
            cost: 1200,
            effectDescription: 'Allt flyter på smidigt (+0.3 betyg).',
            resolve: () => {
              setMoney(m => m - 1200);
              setRating(r => Math.min(5.0, parseFloat((r + 0.3).toFixed(1))));
              setProblemResultMsg('Jour-slambilen tömde tanken blixtsnabbt – husbilsgästerna tackar för proffsig drift!');
              addLog('Jour-slambil tömde stationen akut.', 'success');
            }
          },
          {
            text: 'B: Stäng av stationen till imorgon bitti (0 kr)',
            cost: 0,
            effectDescription: 'Lång kö av frustrerade husbilar (-0.4 betyg).',
            resolve: () => {
              setRating(r => Math.max(1.0, parseFloat((r - 0.4).toFixed(1))));
              setProblemResultMsg('En lång, tutande husbilskö bildades vid utfarten och gästerna fick åka vidare med fulla tankar.');
              addLog('Avstängd tömningsstation skapade husbilskö.', 'warning');
            }
          }
        ]
      },
      {
        sceneKey: 'grill',
        icon: '🔥',
        title: 'En gäst har ställt en engångsgrill direkt på det torra gräset!',
        description: 'Det ryker och sprakar gnistor från en liten foliegrill mitt på en soltorkad gräsplätt.',
        options: [
          {
            text: 'A: Ingrip vänligt med vattenhink & låna ut campingens grill (-250 kr)',
            cost: 250,
            effectDescription: 'Tryggt och uppskattat (+0.3 betyg).',
            resolve: () => {
              setMoney(m => m - 250);
              setRating(r => Math.min(5.0, parseFloat((r + 0.3).toFixed(1))));
              setProblemResultMsg('Gästerna tackade för både säkerhetskollen och den rejäla klotgrillen – inga brännmärken i sikte!');
              addLog('Förebyggde gräsbrand och lånade ut campingens grill.', 'success');
            }
          },
          {
            text: 'B: Ropa åt dem från receptionen (0 kr)',
            cost: 0,
            effectDescription: 'Bränd gräsfläck och sura miner (-0.2 betyg).',
            resolve: () => {
              setRating(r => Math.max(1.0, parseFloat((r - 0.2).toFixed(1))));
              setProblemResultMsg('Gräset fick en svart rund fläck och gästerna tyckte att receptionen lät väl brysk.');
              addLog('Engångsgrill lämnade bränd fläck i gräset.', 'warning');
            }
          }
        ]
      }
    ];

    const candidates = problemsList.filter(p => p.sceneKey !== lastProblemSceneRef.current);
    const pool = candidates.length > 0 ? candidates : problemsList;
    const p = pool[Math.floor(Math.random() * pool.length)];
    lastProblemSceneRef.current = p.sceneKey;
    return {
      id: Date.now().toString(),
      sceneKey: p.sceneKey,
      icon: p.icon,
      title: p.title,
      description: p.description,
      options: p.options.map(opt => ({
        ...opt,
        resolve: () => {
          opt.resolve();
          setStats(s => ({ ...s, problemsSolved: s.problemsSolved + 1 }));
          setCurrentProblem(null);
          soundFX.playCash();
        }
      }))
    };
  };

  // Next day transition
  const handleNextDay = () => {
    const remainingGuests: ActiveGuest[] = [];
    const newlyDeparted: ActiveGuest[] = [];

    guests.forEach(g => {
      if (g.nightsLeft > 1) {
        remainingGuests.push({ ...g, nightsLeft: g.nightsLeft - 1 });
      } else {
        newlyDeparted.push(g);
      }
    });

    const newCheckoutReviews: GuestReviewItem[] = newlyDeparted.map(g => {
      let stars = Math.min(5, Math.max(1, Math.round(rating + (Math.random() * 0.6 - 0.3))));
      const possibleTexts = [
        "Mysig stämning vid sjön! Hit kommer vi garanterat igen.",
        "Fint läge och trevlig personal. Rekommenderas starkt!",
        "Helt okej ställe, men gräset kunde ha varit lite kortare.",
        "Fantastiskt servicehus och underbar morgonfika i kiosken!",
        "Lugnt och skönt i tallarna. Fem stjärnor av fem möjliga!"
      ];
      return {
        id: Date.now().toString() + Math.random(),
        guestName: g.name,
        rating: stars,
        text: possibleTexts[Math.floor(Math.random() * possibleTexts.length)],
        day
      };
    });

    setReviewsList(prev => [...newCheckoutReviews, ...prev].slice(0, 50));

    let tentPlots = 0;
    let rvPlots = 0;
    let serviceCount = 0;
    let kioskCount = 0;
    let saunaCount = 0;
    let golfCount = 0;
    let restaurantCount = 0;
    let shellfishCount = 0;
    let spaCount = 0;
    let vipPlots = 0;
    let pierCount = 0;
    let canoeCount = 0;
    let beachvolleyCount = 0;
    let totalGrass = 0;
    let grassPlotCount = 0;

    plots.forEach(p => {
      if (p.type === 'tent') tentPlots++;
      if (p.type === 'rv') rvPlots++;
      if (p.type === 'service') serviceCount++;
      if (p.type === 'kiosk') kioskCount++;
      if (p.type === 'sauna') saunaCount++;
      if (p.type === 'golf') golfCount++;
      if (p.type === 'restaurant') restaurantCount++;
      if (p.type === 'shellfish') shellfishCount++;
      if (p.type === 'spa') spaCount++;
      if (p.type === 'vip') vipPlots++;
      if (p.type === 'pier') pierCount++;
      if (p.type === 'canoe') canoeCount++;
      if (p.type === 'beachvolley') beachvolleyCount++;

      const isGrass = (activeTerrain[p.id] ?? 'grass') === 'grass';
      if (isGrass) {
        totalGrass += p.grassLevel;
        grassPlotCount++;
      }
    });

    const avgGrass = grassPlotCount > 0 ? totalGrass / grassPlotCount : 0;

    let ratingMod = 0;
    if (avgGrass > 60) ratingMod = -0.2;
    else if (avgGrass < 20) ratingMod = +0.1;
    ratingMod += serviceCount * 0.15;

    const currentRating = Math.max(1.0, Math.min(5.0, parseFloat((rating + ratingMod).toFixed(1))));
    setRating(currentRating);

    const updatedCampaigns = campaigns
      .map(c => ({ ...c, daysRemaining: c.daysRemaining - 1 }))
      .filter(c => c.daysRemaining > 0);
    setCampaigns(updatedCampaigns);

    const totalBonusGuests = updatedCampaigns.reduce((sum, c) => sum + c.bonusGuests, 0);

    const newGuestsList: ActiveGuest[] = [];
    const availableTentPlots = plots.filter(p => p.type === 'tent');
    // Höga Kusten (Level 3) & Plus guests pay more for views
    const viewMultiplier = currentCampsite.id === 3 ? 1.25 : 1.0;
    const availableRvPlots = plots.filter(p => p.type === 'rv' || p.type === 'vip');

    availableTentPlots.forEach((plot, idx) => {
      const occupied = remainingGuests.some(g => g.plotId === plot.id) || newGuestsList.some(g => g.plotId === plot.id);
      if (!occupied && (Math.random() < (currentRating / 5) || newGuestsList.length < totalBonusGuests)) {
        const names = ['Lars & Eva', 'Johan', 'Sara & Måns', 'Karin', 'Viktor', 'Olof', 'Emma'];
        newGuestsList.push({
          id: `tent_${day}_${idx}_${Math.random()}`,
          name: names[Math.floor(Math.random() * names.length)],
          type: 'tent',
          nightsLeft: Math.floor(Math.random() * 2) + 1,
          plotId: plot.id
        });
      }
    });

    availableRvPlots.forEach((plot, idx) => {
      const occupied = remainingGuests.some(g => g.plotId === plot.id) || newGuestsList.some(g => g.plotId === plot.id);
      if (!occupied && (Math.random() < (currentRating / 4.5) || newGuestsList.length < totalBonusGuests)) {
        const rvNames = ['Familjen Andersson', 'Hermann & Grete', 'Familjen Lindqvist', 'Bengt med husbil', 'Familjen Svensson', 'Göran & Barbro'];
        const isFamily = Math.random() > 0.5;
        newGuestsList.push({
          id: `rv_${day}_${idx}_${Math.random()}`,
          name: rvNames[Math.floor(Math.random() * rvNames.length)],
          type: isFamily ? 'family' : 'rv',
          nightsLeft: isFamily ? Math.floor(Math.random() * 2) + 2 : Math.floor(Math.random() * 2) + 1,
          plotId: plot.id
        });
      }
    });

    const allCurrentGuests = [...remainingGuests, ...newGuestsList];
    setGuests(allCurrentGuests);

    const priceMultiplier = (milestones.m3 ? 1.2 : 1.0) * viewMultiplier;

    let tentIncome = 0;
    let rvIncome = 0;
    let vipIncome = 0;
    allCurrentGuests.forEach(g => {
      if (g.type === 'tent') tentIncome += Math.round(120 * priceMultiplier);
      else if (g.type === 'rv') rvIncome += Math.round(250 * priceMultiplier);
      else if (g.type === 'family') rvIncome += Math.round(280 * priceMultiplier);
    });

    plots.forEach(p => {
      if (p.type === 'vip') vipIncome += Math.round(600 * priceMultiplier);
    });

    const kioskBonus = kioskCount * allCurrentGuests.length * 45;
    const saunaBonus = saunaCount * 400;
    const golfBonus = golfCount * 600;
    const restaurantBonus = restaurantCount * 1200;
    const shellfishBonus = shellfishCount * 1400;
    const spaBonus = spaCount * 1800;
    const pierBonus = pierCount * 150;
    const canoeBonus = canoeCount * 300;
    const beachvolleyBonus = beachvolleyCount * 250;

    const rawTotalIncome = tentIncome + rvIncome + vipIncome + kioskBonus + saunaBonus + golfBonus + restaurantBonus + shellfishBonus + spaBonus + pierBonus + canoeBonus + beachvolleyBonus;
    const totalIncome = Math.round(rawTotalIncome * revenueFactor);

    const maintenanceCost = currentCampsite.id >= 3 ? Math.round(300 * costFactor) : 0;
    const netIncome = totalIncome - maintenanceCost;

    setMoney(m => m + netIncome);
    setStats(s => ({
      ...s,
      totalEarned: s.totalEarned + Math.max(0, netIncome),
      guestsHosted: s.guestsHosted + newGuestsList.length
    }));

    soundFX.playCash();

    const grassGrowthRate = currentCampsite.id >= 2 ? 25 : 20;
    setPlots(plots.map(p => {
      const isGrass = (activeTerrain[p.id] ?? 'grass') === 'grass';
      if (!isGrass) return { ...p, grassLevel: 0 };
      return {
        ...p,
        grassLevel: Math.min(100, p.grassLevel + Math.floor(Math.random() * 20) + grassGrowthRate)
      };
    }));

    const sampleReviews = newCheckoutReviews.length > 0 
      ? newCheckoutReviews.map(r => r.text) 
      : ["Lugn och harmonisk natt."];

    setOvernightSummary({
      income: netIncome,
      kioskBonus,
      newGuestsCount: newGuestsList.length,
      departedCount: newlyDeparted.length,
      reviews: sampleReviews.slice(0, 2),
      morningEventTitle: `Soluppgång på ${currentCampsite.name}`,
      morningEventDesc: `Fågelkvitter och frisk luft välkomnar dagen. ${maintenanceCost > 0 ? `(Underhållskostnad: -${maintenanceCost} kr)` : ''}`
    });

    addLog(`Dag ${day + 1} gryr på ${currentCampsite.name}. Nettointäkt: ${netIncome} kr (Säsong ${season}).`, 'success');
    setDay(d => d + 1);

    if (Math.random() < 0.7 && plots.some(p => p.type !== 'overgrown' && p.type !== 'cleared')) {
      setTimeout(() => {
        setCurrentProblem(generateRandomProblem());
        soundFX.playAlert();
        addLog('⚠️ Ett gästproblem har uppstått på campingen!', 'warning');
      }, 1500);
    }
  };

  const selectedPlot = plots.find(p => p.id === selectedPlotId);

  // Keep floating speech-bubble anchor synced to the clicked cell & dismiss on Escape
  useEffect(() => {
    if (selectedPlotId === null || isTerrainEditMode || activeTab !== 'camping') {
      setPopoverRect(null);
      return;
    }
    const updateAnchor = () => {
      const cellEl = mapGridRef.current?.querySelector(`[data-plot-id="${selectedPlotId}"]`) as HTMLElement | null;
      if (!cellEl) {
        setPopoverRect(null);
        return;
      }
      const rect = cellEl.getBoundingClientRect();
      setPopoverRect({
        left: rect.left,
        top: rect.top,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height
      });
    };
    updateAnchor();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPlotId(null);
    };
    window.addEventListener('resize', updateAnchor);
    window.addEventListener('scroll', updateAnchor, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', updateAnchor);
      window.removeEventListener('scroll', updateAnchor, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedPlotId, isTerrainEditMode, activeTab, currentCampsiteId]);

  const navigateTab = (tab: 'camping' | 'reception' | 'map' | 'marketing' | 'reviews' | 'stats' | 'achievements' | 'help') => {
    setActiveTab(tab);
    setSelectedPlotId(null);
    setIsMobileMenuOpen(false);
    setIsMoreMenuOpen(false);
  };

  return (
    <div className="h-[100dvh] overflow-hidden bg-[#f4f1ea] text-[#2b3a32] flex flex-col font-sans selection:bg-[#a3b18a] selection:text-white">
      {/* Lawn Mower Driving Animation Overlay */}
      {isMowingAnimation && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center overflow-hidden">
          <div className="absolute text-5xl animate-drive flex items-center gap-2">
            <span>🚜</span>
            <span className="text-xl">🌱🌿🌾✨</span>
          </div>
        </div>
      )}

      {/* Top Header: Compact Single-Row Navigation & Actions */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-40 px-2.5 sm:px-4 py-1.5 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 whitespace-nowrap">
          {/* Brand */}
          <button
            type="button"
            onClick={() => navigateTab('camping')}
            className="flex items-center gap-1.5 text-left cursor-pointer shrink-0 group"
            title={`${currentCampsite.name} (${currentCampsite.location})`}
          >
            <span className="w-7 h-7 rounded-lg bg-[#1b4332] text-white flex items-center justify-center text-sm shadow-xs group-hover:scale-105 transition-transform">
              {currentCampsite.imageEmoji}
            </span>
            <span className="font-extrabold text-sm sm:text-base tracking-tight text-[#1b4332]">
              Campingchefen
            </span>
            {isPlusUnlocked && (
              <span className="bg-yellow-400 text-stone-950 text-[9px] font-black px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5">
                <Crown className="w-2.5 h-2.5 fill-stone-950" /> PLUS
              </span>
            )}
          </button>

          {/* Desktop Single-Row Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
            <button
              onClick={() => navigateTab('camping')}
              className={`px-2 py-1 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'camping' ? 'bg-[#1b4332] text-white shadow-xs' : 'text-[#2b3a32] hover:bg-stone-100'
              }`}
            >
              <TreePine className="w-3.5 h-3.5" />
              <span>Tomt</span>
            </button>

            <button
              onClick={() => navigateTab('map')}
              className={`px-2 py-1 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'map' ? 'bg-[#1b4332] text-white shadow-xs' : 'text-[#2b3a32] hover:bg-stone-100'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-[#bc6c25]" />
              <span>Byt Camping</span>
            </button>

            <button
              onClick={() => navigateTab('reception')}
              className={`px-2 py-1 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap relative ${
                activeTab === 'reception' ? 'bg-[#1b4332] text-white shadow-xs' : 'text-[#2b3a32] hover:bg-stone-100'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Reception</span>
              {guests.length > 0 && (
                <span className="bg-[#bc6c25] text-white text-[9px] font-bold px-1.5 rounded-full leading-tight">
                  {guests.length}
                </span>
              )}
            </button>

            <button
              onClick={() => navigateTab('marketing')}
              className={`px-2 py-1 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'marketing' ? 'bg-[#1b4332] text-white shadow-xs' : 'text-[#2b3a32] hover:bg-stone-100'
              }`}
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Marknadsföring</span>
              {campaigns.length > 0 && (
                <span className="bg-emerald-600 text-white text-[9px] font-bold px-1.5 rounded-full leading-tight">
                  {campaigns.length}
                </span>
              )}
            </button>

            <button
              onClick={() => navigateTab('stats')}
              className={`px-2 py-1 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'stats' ? 'bg-[#1b4332] text-white shadow-xs' : 'text-[#2b3a32] hover:bg-stone-100'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>Ekonomi</span>
            </button>

            <button
              onClick={() => navigateTab('reviews')}
              className={`px-2 py-1 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'reviews' ? 'bg-[#1b4332] text-white shadow-xs' : 'text-[#2b3a32] hover:bg-stone-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Gästbok ({reviewsList.length})</span>
            </button>

            {/* Desktop "Mer" Dropdown for Utmärkelser, Hjälp, Konto, Admin, Ljud, Omstart */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsMoreMenuOpen(v => !v)}
                className={`px-2 py-1 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'achievements' || activeTab === 'help' || isMoreMenuOpen
                    ? 'bg-stone-200 text-[#1b4332]'
                    : 'text-[#2b3a32] hover:bg-stone-100'
                }`}
              >
                <span>Mer</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {isMoreMenuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsMoreMenuOpen(false)} />
                  <div className="absolute right-0 mt-1.5 w-56 bg-white rounded-xl shadow-xl border border-stone-200 py-1.5 z-40 text-xs flex flex-col">
                    <button
                      onClick={() => navigateTab('achievements')}
                      className="px-3 py-2 text-left hover:bg-stone-50 flex items-center gap-2 font-semibold text-stone-700 cursor-pointer"
                    >
                      <Award className="w-3.5 h-3.5 text-amber-600" />
                      <span>Utmärkelser</span>
                    </button>
                    <button
                      onClick={() => navigateTab('help')}
                      className="px-3 py-2 text-left hover:bg-stone-50 flex items-center gap-2 font-semibold text-stone-700 cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Hjälp & Regler</span>
                    </button>
                    <button
                      onClick={() => {
                        toggleSound();
                        setIsMoreMenuOpen(false);
                      }}
                      className="px-3 py-2 text-left hover:bg-stone-50 flex items-center gap-2 font-semibold text-stone-700 cursor-pointer"
                    >
                      {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-700" /> : <VolumeX className="w-3.5 h-3.5 text-stone-400" />}
                      <span>{soundEnabled ? 'Ljud: På' : 'Ljud: Av'}</span>
                    </button>
                    <div className="my-1 border-t border-stone-100" />
                    {user ? (
                      <div className="px-3 py-1.5 flex items-center justify-between gap-2">
                        <span className="font-semibold text-stone-700 truncate">{user.name}</span>
                        <button
                          onClick={() => {
                            setUser(null);
                            setIsMoreMenuOpen(false);
                          }}
                          className="text-red-600 hover:underline text-[11px] font-bold cursor-pointer shrink-0"
                        >
                          Logga ut
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setShowLoginModal(true);
                          setIsMoreMenuOpen(false);
                        }}
                        className="px-3 py-2 text-left hover:bg-stone-50 flex items-center gap-2 font-semibold text-stone-800 cursor-pointer"
                      >
                        <span>🔐 Logga in med Google</span>
                      </button>
                    )}
                    {user?.email === 'jerker70@gmail.com' && (
                      <button
                        onClick={() => {
                          setShowAdminModal(true);
                          setIsMoreMenuOpen(false);
                        }}
                        className="px-3 py-2 text-left hover:bg-amber-50 flex items-center gap-2 font-bold text-amber-800 cursor-pointer"
                      >
                        <span>🛡️ Admin & Testpanel</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        handleRestartCareer();
                      }}
                      className="px-3 py-2 text-left hover:bg-red-50 flex items-center gap-2 font-semibold text-red-700 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Starta om karriären</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </nav>

          {/* Right Quick Actions + Mobile Hamburger */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setShowEcosystemModal(true);
              }}
              className="hidden sm:inline-flex bg-[#f4f1ea] hover:bg-[#faedcd] text-[#1b4332] border border-[#d4a373]/60 font-bold px-2.5 py-1 rounded-lg transition-colors items-center gap-1 text-xs cursor-pointer"
              title="Upptäck hela Crazy Camper-universumet"
            >
              <span>🎪</span>
              <span className="hidden xl:inline">Fler appar & spel</span>
              <span className="xl:hidden">Fler appar</span>
            </button>

            <button
              onClick={handleMowGrass}
              className="hidden md:inline-flex bg-[#588157] hover:bg-[#3a5a40] text-white font-semibold px-2.5 py-1 rounded-lg items-center gap-1 text-xs cursor-pointer shadow-xs transition-colors"
              title="Klipp gräset på hela campingen"
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>🚜 Klipp</span>
            </button>

            {!isPlusUnlocked && (
              <button
                onClick={() => setShowPlusModal(true)}
                className="hidden sm:inline-flex bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-stone-950 font-bold px-2.5 py-1 rounded-lg shadow-xs items-center gap-1 text-xs cursor-pointer"
                title="Campingchefen Plus (29 kr)"
              >
                <Crown className="w-3.5 h-3.5 fill-stone-950" />
                <span>Plus</span>
              </button>
            )}

            <button
              onClick={handleNextDay}
              className="bg-[#d4a373] hover:bg-[#bc6c25] text-white font-bold px-2.5 sm:px-3 py-1 rounded-lg shadow-xs transition-all flex items-center gap-1 active:scale-95 text-xs cursor-pointer"
              title="Avsluta dagen och låt nya gäster checka in"
            >
              <span>Nästa dag</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(v => !v)}
              className="lg:hidden px-2 py-1 rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 text-[#1b4332] font-bold text-xs flex items-center gap-1 cursor-pointer"
              aria-label="Öppna meny"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>Meny</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Collapsible Menu Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden mt-2 pt-2 border-t border-stone-200 max-w-7xl mx-auto flex flex-col gap-2 pb-1 animate-fade-in">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-xs">
              <button
                onClick={() => navigateTab('camping')}
                className={`px-2.5 py-2 rounded-xl font-semibold flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'camping' ? 'bg-[#1b4332] text-white' : 'bg-stone-100 text-[#2b3a32]'
                }`}
              >
                <TreePine className="w-3.5 h-3.5" />
                <span>Tomt</span>
              </button>
              <button
                onClick={() => navigateTab('map')}
                className={`px-2.5 py-2 rounded-xl font-semibold flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'map' ? 'bg-[#1b4332] text-white' : 'bg-stone-100 text-[#2b3a32]'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#d4a373]" />
                <span>Byt Camping</span>
              </button>
              <button
                onClick={() => navigateTab('reception')}
                className={`px-2.5 py-2 rounded-xl font-semibold flex items-center justify-between cursor-pointer ${
                  activeTab === 'reception' ? 'bg-[#1b4332] text-white' : 'bg-stone-100 text-[#2b3a32]'
                }`}
              >
                <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />Reception</span>
                {guests.length > 0 && <span className="bg-[#bc6c25] text-white text-[10px] px-1.5 rounded-full">{guests.length}</span>}
              </button>
              <button
                onClick={() => navigateTab('marketing')}
                className={`px-2.5 py-2 rounded-xl font-semibold flex items-center justify-between cursor-pointer ${
                  activeTab === 'marketing' ? 'bg-[#1b4332] text-white' : 'bg-stone-100 text-[#2b3a32]'
                }`}
              >
                <span className="flex items-center gap-1.5"><Megaphone className="w-3.5 h-3.5" />Marknad</span>
                {campaigns.length > 0 && <span className="bg-emerald-600 text-white text-[10px] px-1.5 rounded-full">{campaigns.length}</span>}
              </button>
              <button
                onClick={() => navigateTab('stats')}
                className={`px-2.5 py-2 rounded-xl font-semibold flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'stats' ? 'bg-[#1b4332] text-white' : 'bg-stone-100 text-[#2b3a32]'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Ekonomi</span>
              </button>
              <button
                onClick={() => navigateTab('reviews')}
                className={`px-2.5 py-2 rounded-xl font-semibold flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'reviews' ? 'bg-[#1b4332] text-white' : 'bg-stone-100 text-[#2b3a32]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Gästbok ({reviewsList.length})</span>
              </button>
              <button
                onClick={() => navigateTab('achievements')}
                className={`px-2.5 py-2 rounded-xl font-semibold flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'achievements' ? 'bg-[#1b4332] text-white' : 'bg-stone-100 text-[#2b3a32]'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>Utmärkelser</span>
              </button>
              <button
                onClick={() => navigateTab('help')}
                className={`px-2.5 py-2 rounded-xl font-semibold flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'help' ? 'bg-[#1b4332] text-white' : 'bg-stone-100 text-[#2b3a32]'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
                <span>Hjälp</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-stone-100 text-xs">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleMowGrass();
                }}
                className="bg-[#588157] text-white font-semibold px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>🚜 Klipp gräs</span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setShowEcosystemModal(true);
                }}
                className="bg-[#faedcd] text-[#1b4332] border border-[#d4a373]/60 font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <span>🎪 Crazy Camper – Fler appar & spel</span>
              </button>

              {!isPlusUnlocked && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setShowPlusModal(true);
                  }}
                  className="bg-amber-400 text-stone-950 font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5 fill-stone-950" />
                  <span>Plus (29 kr)</span>
                </button>
              )}

              <button
                onClick={toggleSound}
                className="bg-stone-100 text-stone-700 font-semibold px-2.5 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{soundEnabled ? 'Ljud på' : 'Ljud av'}</span>
              </button>

              {user ? (
                <button
                  onClick={() => {
                    setUser(null);
                    setIsMobileMenuOpen(false);
                  }}
                  className="bg-stone-100 text-stone-700 font-semibold px-2.5 py-1.5 rounded-xl cursor-pointer"
                >
                  Logga ut ({user.name})
                </button>
              ) : (
                <button
                  onClick={() => {
                    setShowLoginModal(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="bg-stone-100 text-stone-800 font-semibold px-2.5 py-1.5 rounded-xl cursor-pointer"
                >
                  🔐 Logga in
                </button>
              )}

              {user?.email === 'jerker70@gmail.com' && (
                <button
                  onClick={() => {
                    setShowAdminModal(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="bg-amber-100 text-amber-900 font-bold px-2.5 py-1.5 rounded-xl cursor-pointer"
                >
                  🛡️ Admin
                </button>
              )}

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleRestartCareer();
                }}
                className="bg-red-50 text-red-700 border border-red-200 font-semibold px-2.5 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Omstart</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Slimmed Green Status Bar: Strictly 1 Compact Row (Dag/Säsong, Kassa, Betyg ONLY) */}
      <div className="bg-[#1b4332] text-white px-3 py-1.5 shadow-sm shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between sm:justify-center sm:gap-10 text-xs sm:text-sm font-bold whitespace-nowrap tabular-nums">
          <span>📅 Dag {day} · Säsong {season}</span>
          <span>💰 {money.toLocaleString()} kr</span>
          <span>⭐ {rating.toFixed(1)}</span>
        </div>
      </div>

      {/* Main Content Area */}
      <main className={`max-w-7xl mx-auto w-full p-2 sm:p-3 flex-1 min-h-0 flex flex-col gap-2 ${activeTab === 'camping' ? 'overflow-y-auto lg:overflow-hidden' : 'overflow-y-auto'}`}>
        {activeTab === 'camping' && (
          <div className="w-full flex flex-col">
            {/* Full-Screen Dynamic Camping Map */}
            <div className="w-full bg-white rounded-2xl shadow-sm border border-stone-200 p-2 sm:p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-1.5">
                <div className="min-w-0 flex items-center gap-2">
                  <h2 className="text-sm sm:text-base font-bold text-[#1b4332] truncate">
                    {currentCampsite.name} ({currentCampsite.location})
                  </h2>
                  <span className="hidden md:inline text-[11px] text-stone-400">
                    Klicka på valfri ruta för att röja eller bygga
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="hidden xl:flex items-center gap-2 text-[11px] text-stone-600">
                    <span>🟩 Gräs</span>
                    <span>🏖️ Strand</span>
                    <span>🌊 Vatten</span>
                    <span>🛣️ Väg</span>
                    <span>🌲 Skog</span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedPlotId(null);
                      setIsTerrainEditMode(v => !v);
                    }}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer shadow-xs ${
                      isTerrainEditMode
                        ? 'bg-amber-500 text-stone-950 border-amber-600'
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-300'
                    }`}
                  >
                    🛠 Redigera terräng (Dev)
                  </button>
                </div>
              </div>

              {/* Built-in Dev Terrain Painter Toolbar (All campsites) */}
              {isTerrainEditMode && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl p-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-amber-950 mr-1">Pensel ({activeGrid.cols}×{activeGrid.rows}):</span>
                    {(['grass', 'water', 'beach', 'road', 'forest'] as TerrainType[]).map(tKey => {
                      const meta = TERRAIN_META[tKey];
                      const active = activeTerrainBrush === tKey;
                      return (
                        <button
                          key={tKey}
                          onClick={() => setActiveTerrainBrush(tKey)}
                          className={`px-2 py-0.5 rounded-lg font-bold border text-[11px] cursor-pointer transition-all flex items-center gap-1 ${
                            active
                              ? `${meta.brushBg} ring-2 ring-[#1b4332] scale-105`
                              : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                          }`}
                        >
                          <span>{meta.emoji}</span>
                          <span>{meta.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={handleCopyTerrainArray}
                      className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold px-2.5 py-1 rounded-lg text-[11px] cursor-pointer shadow-xs transition-colors"
                    >
                      {terrainCopied ? '✓ Kopierad!' : '📋 Kopiera terräng-array'}
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Återställa ${currentCampsite.location}s terräng till standardkartan?`)) {
                          const resetTerrain = resolveCampsiteGrid(currentCampsite).terrain;
                          setTerrainBySite(prev => ({
                            ...prev,
                            [currentCampsite.id]: resetTerrain
                          }));
                        }
                      }}
                      className="bg-white hover:bg-stone-100 text-stone-600 border border-stone-300 font-semibold px-2 py-1 rounded-lg text-[11px] cursor-pointer"
                      title="Återställ standardterräng"
                    >
                      ↺
                    </button>
                  </div>
                </div>
              )}

              {/* Unified Map & Grid Area (Single Source of Truth in both Editor & Play Mode) */}
              <div
                ref={mapGridRef}
                className={`relative w-full mx-auto rounded-xl overflow-hidden select-none ${
                  currentCampsite.backgroundImage
                    ? 'shadow-md border border-stone-300 bg-[#1f4959]'
                    : 'shadow-sm border border-stone-200 bg-gradient-to-br from-emerald-950/90 via-[#1b4332] to-emerald-900'
                }`}
                style={{
                  aspectRatio: `${activeGrid.cols} / ${activeGrid.rows}`,
                  maxWidth: `calc((100dvh - ${isTerrainEditMode ? 195 : 140}px) * ${activeGrid.cols / activeGrid.rows})`
                }}
              >
                {currentCampsite.backgroundImage && (
                  <img
                    src={currentCampsite.backgroundImage}
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.dataset.fallback && currentCampsite.backgroundFallbackImage) {
                        target.dataset.fallback = '1';
                        target.src = currentCampsite.backgroundFallbackImage;
                      }
                    }}
                    alt={`Topografisk karta över ${currentCampsite.name}, ${currentCampsite.location}`}
                    className="w-full h-full object-cover pointer-events-none select-none"
                    draggable={false}
                  />
                )}

                <div
                  className="absolute inset-0 grid"
                  style={{
                    gridTemplateColumns: `repeat(${activeGrid.cols}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${activeGrid.rows}, minmax(0, 1fr))`
                  }}
                >
                  {plots.slice(0, activeGrid.total).map(plot => {
                    const terrain = activeTerrain[plot.id] ?? 'grass';
                    const terrainMeta = TERRAIN_META[terrain];
                    const isBlockedTerrain = terrain === 'road' || terrain === 'forest';
                    const isSelected = selectedPlotId === plot.id;
                    const occupant = guests.find(g => g.plotId === plot.id);
                    const rowNum = Math.floor(plot.id / activeGrid.cols) + 1;
                    const colNum = (plot.id % activeGrid.cols) + 1;
                    const coordLabel = `R${rowNum}:K${colNum}`;
                    const hasBgImage = Boolean(currentCampsite.backgroundImage);

                    let builtEmoji: string | null = null;
                    let builtTitle = terrainMeta.label;
                    let builtBadgeBg = 'bg-white/90 text-[#1b4332] border-stone-300';

                    if (plot.type === 'tent') {
                      builtEmoji = '⛺';
                      builtTitle = 'Enkel tältplats';
                      builtBadgeBg = 'bg-[#d8f3dc]/95 text-[#1b4332] border-[#588157]';
                    } else if (plot.type === 'rv') {
                      builtEmoji = '🚐';
                      builtTitle = 'Ställplats med elstolpe';
                      builtBadgeBg = 'bg-blue-50/95 text-blue-900 border-blue-400';
                    } else if (plot.type === 'vip') {
                      builtEmoji = '👑';
                      builtTitle = 'VIP-ställplats';
                      builtBadgeBg = 'bg-cyan-50/95 text-cyan-900 border-yellow-400';
                    } else if (plot.type === 'service') {
                      builtEmoji = '🚿';
                      builtTitle = 'Servicehus & toalett';
                      builtBadgeBg = 'bg-purple-50/95 text-purple-900 border-purple-400';
                    } else if (plot.type === 'kiosk') {
                      builtEmoji = '🍦';
                      builtTitle = 'Glasskiosk';
                      builtBadgeBg = 'bg-pink-50/95 text-pink-900 border-pink-400';
                    } else if (plot.type === 'sauna') {
                      builtEmoji = '🔥';
                      builtTitle = 'Vedeldad Bastuflotte';
                      builtBadgeBg = 'bg-orange-50/95 text-orange-900 border-orange-400';
                    } else if (plot.type === 'golf') {
                      builtEmoji = '⛳';
                      builtTitle = 'Äventyrsgolfbana';
                      builtBadgeBg = 'bg-green-50/95 text-green-900 border-green-400';
                    } else if (plot.type === 'restaurant') {
                      builtEmoji = '🍽️';
                      builtTitle = 'Campingrestaurang';
                      builtBadgeBg = 'bg-red-50/95 text-red-900 border-red-400';
                    } else if (plot.type === 'shellfish') {
                      builtEmoji = '🦞';
                      builtTitle = 'Skaldjursrestaurang (Plus)';
                      builtBadgeBg = 'bg-amber-100/95 text-amber-950 border-yellow-400';
                    } else if (plot.type === 'spa') {
                      builtEmoji = '♨️';
                      builtTitle = 'Fjäll-Spa (Plus)';
                      builtBadgeBg = 'bg-teal-50/95 text-teal-950 border-yellow-400';
                    } else if (plot.type === 'pier') {
                      builtEmoji = '🪵';
                      builtTitle = 'Brygga';
                      builtBadgeBg = 'bg-amber-50/95 text-amber-900 border-amber-500';
                    } else if (plot.type === 'canoe') {
                      builtEmoji = '🛶';
                      builtTitle = 'Kanotuthyrning';
                      builtBadgeBg = 'bg-sky-50/95 text-sky-900 border-sky-400';
                    } else if (plot.type === 'beachvolley') {
                      builtEmoji = '🏐';
                      builtTitle = 'Beachvolleyplan';
                      builtBadgeBg = 'bg-amber-50/95 text-amber-900 border-amber-400';
                    }

                    const isBuildableMode = selectedPlotId !== null;
                    const nonImageBaseTint =
                      terrain === 'water'
                        ? 'bg-sky-600/75 border border-sky-300/40'
                        : terrain === 'beach'
                        ? 'bg-amber-200/85 border border-amber-400/50'
                        : terrain === 'road'
                        ? 'bg-stone-600/85 border border-stone-400/40'
                        : terrain === 'forest'
                        ? 'bg-green-950/75 border border-green-700/40'
                        : 'bg-emerald-700/45 border border-white/20';

                    const cellStateClasses = isTerrainEditMode
                      ? `${terrainMeta.overlayTint} border border-dashed border-white/75 hover:brightness-110`
                      : isBlockedTerrain
                      ? `${hasBgImage ? 'border border-transparent' : nonImageBaseTint} hover:bg-red-500/45 hover:border-2 hover:border-dashed hover:border-red-400 cursor-not-allowed`
                      : isSelected
                      ? `${hasBgImage ? 'bg-white/30' : nonImageBaseTint} border-2 border-yellow-300 ring-2 ring-[#d4a373] z-20`
                      : isBuildableMode
                      ? `${hasBgImage ? 'border border-dashed border-white/25 hover:border-white/90 hover:bg-white/15' : `${nonImageBaseTint} hover:border-white/90 hover:bg-white/15`}`
                      : `${hasBgImage ? 'border border-transparent hover:border hover:border-dashed hover:border-white/85 hover:bg-white/15' : `${nonImageBaseTint} hover:border-white/80 hover:brightness-110`}`;

                    return (
                      <button
                        key={plot.id}
                        data-plot-id={plot.id}
                        type="button"
                        onMouseDown={() => {
                          if (isTerrainEditMode) {
                            setIsPaintingTerrain(true);
                            paintTerrainCell(plot.id);
                          }
                        }}
                        onMouseEnter={() => {
                          if (isTerrainEditMode && isPaintingTerrain) {
                            paintTerrainCell(plot.id);
                          }
                        }}
                        onClick={() => {
                          if (!isTerrainEditMode) {
                            setSelectedPlotId(prev => (prev === plot.id ? null : plot.id));
                          }
                        }}
                        className={`group relative w-full h-full flex items-center justify-center transition-all cursor-pointer ${cellStateClasses}`}
                        title={
                          isBlockedTerrain && !isTerrainEditMode
                            ? `Ruta #${plot.id + 1} (${coordLabel} · ${terrainMeta.label}): Går ej att bygga här`
                            : `Ruta #${plot.id + 1} (${coordLabel} · ${terrainMeta.label}): ${builtTitle}`
                        }
                      >
                        {isTerrainEditMode && (
                          <span className="absolute top-0.5 left-0.5 text-[7px] sm:text-[8px] font-mono leading-none text-white/85 drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)] pointer-events-none">
                            {coordLabel}
                          </span>
                        )}

                        {animatingPlotId === plot.id && (
                          <div className="absolute inset-0 bg-black/35 backdrop-blur-xs flex items-center justify-center z-30 animate-pop">
                            <span className="text-lg sm:text-2xl animate-hammer">🔨</span>
                          </div>
                        )}

                        {isMowingAnimation && activeMowPlotId === plot.id && (
                          <div className="absolute inset-0 bg-emerald-400/90 flex items-center justify-center z-40 border border-white animate-bounce rounded-sm">
                            <span className="text-sm sm:text-lg">🚜</span>
                          </div>
                        )}

                        {!isTerrainEditMode && isBlockedTerrain && (
                          <>
                            {!hasBgImage && (
                              <span className="text-xs sm:text-base opacity-70 group-hover:opacity-0 transition-opacity pointer-events-none">
                                {terrainMeta.emoji}
                              </span>
                            )}
                            <span className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex flex-col items-center justify-center z-20 px-0.5">
                              <span className="text-[10px] sm:text-xs leading-none">🚫</span>
                              <span className="bg-red-700/95 text-white text-[7px] sm:text-[8px] font-bold px-1 py-0.5 rounded shadow leading-tight text-center whitespace-nowrap">
                                Går ej att bygga här
                              </span>
                            </span>
                          </>
                        )}

                        {!isTerrainEditMode && !isBlockedTerrain && !hasBgImage && !builtEmoji && (
                          <span className="text-xs sm:text-base opacity-80 pointer-events-none">
                            {plot.type === 'overgrown' && terrain === 'grass'
                              ? '🌿'
                              : terrain === 'water'
                              ? '🌊'
                              : terrain === 'beach'
                              ? '🏖️'
                              : '🟩'}
                          </span>
                        )}

                        {!isTerrainEditMode && hasBgImage && terrain === 'grass' && plot.type === 'overgrown' && (
                          <span
                            className="text-[10px] sm:text-xs opacity-75 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] pointer-events-none"
                            title="Igenvuxen gräsyta – klicka för att röja"
                          >
                            🌿
                          </span>
                        )}

                        {!isTerrainEditMode && builtEmoji && (
                          <div className={`px-1 py-0.5 rounded-md border shadow-sm flex items-center justify-center text-xs sm:text-sm leading-none ${builtBadgeBg}`}>
                            <span>{builtEmoji}</span>
                          </div>
                        )}

                        {!isTerrainEditMode && !isBlockedTerrain && terrain === 'grass' && plot.type !== 'overgrown' && plot.grassLevel > 25 && (
                          <div
                            className="absolute bottom-0.5 left-1 right-1 h-1 rounded-full overflow-hidden bg-black/30 pointer-events-none"
                            title={`Gräsnivå: ${plot.grassLevel}%`}
                          >
                            <div
                              className={`h-full ${plot.grassLevel > 60 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                              style={{ width: `${plot.grassLevel}%` }}
                            />
                          </div>
                        )}

                        {!isTerrainEditMode && occupant && (
                          <span
                            className="absolute -top-0.5 -right-0.5 bg-amber-500 text-white text-[8px] px-1 rounded-full font-bold shadow leading-tight"
                            title={`Gäst: ${occupant.name}`}
                          >
                            {occupant.type === 'tent' ? '⛺' : occupant.type === 'rv' ? '🚐' : '👨‍👩'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Floating Contextual Speech-Bubble Popover directly beside the clicked cell */}
            {selectedPlot && !isTerrainEditMode && popoverRect && (() => {
              const selectedTerrain: TerrainType = activeTerrain[selectedPlot.id] ?? 'grass';
              const terrainInfo = TERRAIN_META[selectedTerrain];
              const isBuilt = selectedPlot.type !== 'overgrown' && selectedPlot.type !== 'cleared';
              const canBuildOnMap =
                selectedTerrain === 'water' ||
                selectedTerrain === 'beach' ||
                (selectedTerrain === 'grass' && selectedPlot.type === 'cleared');
              const occupant = guests.find(g => g.plotId === selectedPlot.id);
              const upgradeInfo = isBuilt ? getUpgradeOption(selectedPlot.type, selectedTerrain) : null;
              const clearCost = Math.round((currentCampsite.id === 3 ? 500 : currentCampsite.clearCost) * costFactor);

              const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
              const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
              const popW = Math.min(312, vw - 16);
              const cellCenterX = popoverRect.left + popoverRect.width / 2;
              const bubbleLeft = Math.max(8, Math.min(vw - popW - 8, cellCenterX - popW / 2));
              const arrowOffsetX = Math.max(18, Math.min(popW - 18, cellCenterX - bubbleLeft));

              const spaceAbove = popoverRect.top - 12;
              const spaceBelow = vh - popoverRect.bottom - 12;
              const openAbove = spaceAbove >= 230 || spaceAbove > spaceBelow;

              const bubbleStyle: React.CSSProperties = openAbove
                ? {
                    left: `${bubbleLeft}px`,
                    width: `${popW}px`,
                    bottom: `${Math.max(10, vh - popoverRect.top + 10)}px`,
                    maxHeight: `${Math.max(160, spaceAbove)}px`
                  }
                : {
                    left: `${bubbleLeft}px`,
                    width: `${popW}px`,
                    top: `${Math.min(vh - 180, popoverRect.bottom + 10)}px`,
                    maxHeight: `${Math.max(160, spaceBelow)}px`
                  };

              const builtStatusLabels: Record<PlotType, { title: string; emoji: string; isRental: boolean; incomeDesc: string }> = {
                overgrown: { title: 'Igenvuxen mark', emoji: '🌿', isRental: false, incomeDesc: '' },
                cleared: { title: 'Röjd mark', emoji: '🟩', isRental: false, incomeDesc: '' },
                tent: { title: 'Tältplats', emoji: '⛺', isRental: true, incomeDesc: '120 kr/natt' },
                rv: { title: 'Ställplats med el', emoji: '🔌', isRental: true, incomeDesc: '250 kr/natt' },
                vip: { title: 'VIP-plats', emoji: '✨', isRental: true, incomeDesc: '600 kr/natt' },
                service: { title: 'Servicehus', emoji: '🚿', isRental: false, incomeDesc: '+0.3 ⭐ & trivsel' },
                kiosk: { title: 'Glasskiosk', emoji: '🍦', isRental: false, incomeDesc: '+45 kr/gäst/dag' },
                sauna: { title: 'Bastuflotte', emoji: '🔥', isRental: false, incomeDesc: '+400 kr/dag' },
                golf: { title: 'Äventyrsgolf', emoji: '⛳', isRental: false, incomeDesc: '+600 kr/dag' },
                restaurant: { title: 'Restaurang', emoji: '🍽️', isRental: false, incomeDesc: '+1 200 kr/dag' },
                shellfish: { title: 'Skaldjursrestaurang', emoji: '🦞', isRental: false, incomeDesc: '+1 400 kr/dag' },
                spa: { title: 'Fjäll-Spa & Pool', emoji: '♨️', isRental: false, incomeDesc: '+1 800 kr/dag' },
                pier: { title: 'Brygga', emoji: '🪵', isRental: false, incomeDesc: '+150 kr/dag' },
                canoe: { title: 'Kanotuthyrning', emoji: '🛶', isRental: false, incomeDesc: '+300 kr/dag' },
                beachvolley: { title: 'Beachvolley', emoji: '🏐', isRental: false, incomeDesc: '+250 kr/dag' }
              };

              const currentInfo = builtStatusLabels[selectedPlot.type];

              return (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setSelectedPlotId(null)}
                    aria-hidden="true"
                  />
                  <div
                    role="dialog"
                    aria-label={`Ruta #${selectedPlot.id + 1}`}
                    onClick={(e) => e.stopPropagation()}
                    style={bubbleStyle}
                    className="fixed z-50 bg-white rounded-2xl shadow-2xl border-2 border-[#1b4332]/30 p-3 flex flex-col gap-2 animate-fade-in"
                  >
                    {/* Pointing Arrow */}
                    <span
                      style={{ left: `${arrowOffsetX}px`, transform: 'translateX(-50%) rotate(45deg)' }}
                      className={`absolute w-3.5 h-3.5 bg-white pointer-events-none ${
                        openAbove
                          ? '-bottom-[8px] border-r-2 border-b-2 border-[#1b4332]/30'
                          : '-top-[8px] border-l-2 border-t-2 border-[#1b4332]/30'
                      }`}
                    />

                    {/* Bubble Header */}
                    <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-1.5 shrink-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-sm">{terrainInfo.emoji}</span>
                        <span className="font-extrabold text-xs text-[#1b4332] truncate">
                          Ruta #{selectedPlot.id + 1} · {terrainInfo.label}
                        </span>
                        <span className="text-[10px] font-mono text-stone-400">
                          R{Math.floor(selectedPlot.id / activeGrid.cols) + 1}:K{(selectedPlot.id % activeGrid.cols) + 1}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedPlotId(null)}
                        className="w-6 h-6 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-stone-800 flex items-center justify-center text-xs font-bold cursor-pointer shrink-0"
                        aria-label="Stäng pratbubbla"
                      >
                        ✕
                      </button>
                    </div>

                    {/* Bubble Content Body (scrollable if tall on small viewports) */}
                    <div className="overflow-y-auto pr-0.5 flex flex-col gap-2">
                      {/* Blocked Road / Forest */}
                      {(selectedTerrain === 'road' || selectedTerrain === 'forest') && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 text-xs text-red-800 font-medium">
                          {selectedTerrain === 'road'
                            ? '🚫 Går ej att bygga här – campingens infartsväg och vändplan.'
                            : '🚫 Går ej att bygga här – skyddad skogs- och naturmiljö.'}
                        </div>
                      )}

                      {/* Step 1: Overgrown Grass -> Clear first, then immediately stay open for Step 2 */}
                      {selectedPlot.type === 'overgrown' && selectedTerrain === 'grass' && (
                        <div className="flex flex-col gap-2">
                          <div className="bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-2 text-xs text-amber-900">
                            🌿 Marken är igenvuxen med sly och ogräs. Röj först för att kunna bygga!
                          </div>
                          <button
                            type="button"
                            onClick={() => handleClearPlot(selectedPlot.id)}
                            className="w-full bg-[#2d6a4f] hover:bg-[#1b4332] text-white font-bold py-2.5 px-3 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5 text-xs cursor-pointer"
                          >
                            <span>🪓 Röj sly & mark ({clearCost.toLocaleString()} kr)</span>
                          </button>
                        </div>
                      )}

                      {/* Step 2: Cleared / Buildable -> Compact list of buildings with per-site caps */}
                      {!isBuilt && canBuildOnMap && (() => {
                        const renderBuildButton = (cfg: {
                          type: PlotType;
                          emoji: string;
                          label: string;
                          desc: string;
                          baseCost: number;
                          activeStyle: string;
                          isPlus?: boolean;
                        }) => {
                          const limit = getBuildingLimit(cfg.type);
                          const count = getBuiltCount(cfg.type);
                          const isMaxed = limit !== null && count >= limit;
                          const isLockedPlus = Boolean(cfg.isPlus && !isPlusUnlocked);
                          const price = Math.round(cfg.baseCost * costFactor);
                          const countLabel =
                            limit !== null
                              ? `(${count}/${limit} ${limit === 1 ? 'byggd' : 'byggda'})`
                              : `(Obegränsat · ${count} st)`;

                          return (
                            <button
                              key={cfg.type}
                              type="button"
                              disabled={isMaxed}
                              onClick={() => handleBuild(selectedPlot.id, cfg.type, cfg.baseCost)}
                              className={`w-full border font-semibold py-1.5 px-2.5 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors ${
                                isMaxed
                                  ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed opacity-85'
                                  : isLockedPlus
                                  ? 'bg-stone-100 text-stone-500 border-stone-300 cursor-pointer'
                                  : `${cfg.activeStyle} cursor-pointer`
                              }`}
                            >
                              <span className="flex items-center gap-1.5 text-left min-w-0">
                                <span className={isMaxed ? 'grayscale opacity-70' : ''}>{cfg.emoji}</span>
                                <span className="min-w-0">
                                  <span className="font-bold flex items-center gap-1 leading-tight flex-wrap">
                                    <span>{cfg.label}</span>
                                    {isLockedPlus && !isMaxed && <Lock className="w-3 h-3 shrink-0" />}
                                    <span className={`text-[10px] font-semibold ${isMaxed ? 'text-stone-400' : 'text-stone-500'}`}>
                                      {countLabel}
                                    </span>
                                  </span>
                                  <span className={`text-[10px] block ${isMaxed ? 'text-stone-400' : 'text-stone-600'}`}>
                                    {cfg.desc}
                                  </span>
                                </span>
                              </span>
                              {isMaxed ? (
                                <span className="font-bold bg-stone-200 text-stone-600 px-2 py-0.5 rounded-lg text-[10px] shrink-0 whitespace-nowrap">
                                  Max antal byggt ({count}/{limit})
                                </span>
                              ) : (
                                <span className="font-mono font-bold bg-white px-2 py-0.5 rounded-lg text-[11px] shrink-0">
                                  {price} kr
                                </span>
                              )}
                            </button>
                          );
                        };

                        return (
                          <div className="flex flex-col gap-1.5">
                            <div className="text-[11px] font-semibold text-stone-500">
                              {selectedTerrain === 'water'
                                ? 'Välj vattenobjekt att bygga:'
                                : selectedTerrain === 'beach'
                                ? 'Välj strandaktivitet att bygga:'
                                : 'Röjd tomt – välj vad du vill bygga:'}
                            </div>

                            {selectedTerrain === 'grass' && (
                              <>
                                {renderBuildButton({
                                  type: 'tent',
                                  emoji: '⛺',
                                  label: 'Tältplats',
                                  desc: '120 kr/dag',
                                  baseCost: 400,
                                  activeStyle: 'bg-[#d8f3dc] hover:bg-[#b7e4c7] text-[#1b4332] border-[#588157]'
                                })}
                                {renderBuildButton({
                                  type: 'rv',
                                  emoji: '🔌',
                                  label: 'Ställplats med el',
                                  desc: '250 kr/dag',
                                  baseCost: 900,
                                  activeStyle: 'bg-blue-50 hover:bg-blue-100 text-blue-900 border-blue-300'
                                })}
                                {renderBuildButton({
                                  type: 'vip',
                                  emoji: '✨',
                                  label: 'VIP-plats (Plus)',
                                  desc: '600 kr/dag',
                                  baseCost: 3000,
                                  activeStyle: 'bg-cyan-50 hover:bg-cyan-100 text-cyan-900 border-yellow-400',
                                  isPlus: true
                                })}
                                {renderBuildButton({
                                  type: 'service',
                                  emoji: '🚿',
                                  label: 'Servicehus',
                                  desc: '+0.3 ⭐ & trivsel',
                                  baseCost: 1500,
                                  activeStyle: 'bg-purple-50 hover:bg-purple-100 text-purple-900 border-purple-300'
                                })}
                              </>
                            )}

                            {(selectedTerrain === 'grass' || selectedTerrain === 'beach') &&
                              renderBuildButton({
                                type: 'kiosk',
                                emoji: '🍦',
                                label: 'Glasskiosk',
                                desc: '+45 kr/gäst/dag',
                                baseCost: 1200,
                                activeStyle: 'bg-pink-50 hover:bg-pink-100 text-pink-900 border-pink-300'
                              })}

                            {selectedTerrain === 'beach' &&
                              renderBuildButton({
                                type: 'beachvolley',
                                emoji: '🏐',
                                label: 'Beachvolleyplan',
                                desc: '+250 kr/dag',
                                baseCost: 1800,
                                activeStyle: 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
                              })}

                            {selectedTerrain === 'water' && (
                              <>
                                {renderBuildButton({
                                  type: 'pier',
                                  emoji: '🪵',
                                  label: 'Brygga',
                                  desc: '+150 kr/dag',
                                  baseCost: 800,
                                  activeStyle: 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
                                })}
                                {renderBuildButton({
                                  type: 'canoe',
                                  emoji: '🛶',
                                  label: 'Kanotuthyrning',
                                  desc: '+300 kr/dag',
                                  baseCost: 1400,
                                  activeStyle: 'bg-sky-50 hover:bg-sky-100 text-sky-900 border-sky-300'
                                })}
                              </>
                            )}

                            {(selectedTerrain === 'water' || (!activeHasWater && selectedTerrain === 'grass')) &&
                              renderBuildButton({
                                type: 'sauna',
                                emoji: '🔥',
                                label: 'Bastuflotte',
                                desc: '+400 kr/dag',
                                baseCost: 3500,
                                activeStyle: 'bg-orange-50 hover:bg-orange-100 text-orange-900 border-orange-300'
                              })}

                            {(selectedTerrain === 'grass' || selectedTerrain === 'beach') &&
                              renderBuildButton({
                                type: 'golf',
                                emoji: '⛳',
                                label: 'Äventyrsgolf',
                                desc: '+600 kr/dag',
                                baseCost: 5000,
                                activeStyle: 'bg-green-50 hover:bg-green-100 text-green-900 border-green-300'
                              })}

                            {selectedTerrain === 'grass' && (
                              <>
                                {renderBuildButton({
                                  type: 'restaurant',
                                  emoji: '🍽️',
                                  label: 'Campingrestaurang',
                                  desc: '+1 200 kr/dag',
                                  baseCost: 8500,
                                  activeStyle: 'bg-red-50 hover:bg-red-100 text-red-900 border-red-300'
                                })}
                                {renderBuildButton({
                                  type: 'shellfish',
                                  emoji: '🦞',
                                  label: 'Skaldjursrestaurang (Plus)',
                                  desc: '+1 400 kr/dag',
                                  baseCost: 9500,
                                  activeStyle: 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-yellow-400',
                                  isPlus: true
                                })}
                                {renderBuildButton({
                                  type: 'spa',
                                  emoji: '♨️',
                                  label: 'Fjäll-Spa & Pool (Plus)',
                                  desc: '+1 800 kr/dag',
                                  baseCost: 12000,
                                  activeStyle: 'bg-teal-50 hover:bg-teal-100 text-teal-950 border-yellow-400',
                                  isPlus: true
                                })}
                              </>
                            )}
                          </div>
                        );
                      })()}

                      {/* Step 3: Already Built -> Status, Upgrade & Demolish */}
                      {isBuilt && (() => {
                        const upgradeLimit = upgradeInfo ? getBuildingLimit(upgradeInfo.targetType) : null;
                        const upgradeCount = upgradeInfo ? getBuiltCount(upgradeInfo.targetType) : 0;
                        const isUpgradeMaxed = upgradeLimit !== null && upgradeCount >= upgradeLimit;

                        return (
                          <div className="flex flex-col gap-2">
                            <div className="bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-xs flex flex-col gap-1">
                              <div className="flex items-center justify-between font-bold text-[#1b4332]">
                                <span>{currentInfo.emoji} {currentInfo.title}</span>
                                <span className="text-[11px] font-semibold text-emerald-700">{currentInfo.incomeDesc}</span>
                              </div>

                              {currentInfo.isRental && (
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-stone-500">Status:</span>
                                  {occupant ? (
                                    <span className="font-bold text-amber-700">
                                      Uthyrd · {occupant.name} ({occupant.nightsLeft} nätter)
                                    </span>
                                  ) : (
                                    <span className="font-semibold text-emerald-700">Ledig</span>
                                  )}
                                </div>
                              )}

                              {selectedTerrain === 'grass' && (
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-stone-500">Skick (gräs):</span>
                                  <span className={`font-semibold ${selectedPlot.grassLevel > 60 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                    {selectedPlot.grassLevel > 60
                                      ? `Behöver klippas (${selectedPlot.grassLevel}%)`
                                      : `Fint (${100 - selectedPlot.grassLevel}%)`}
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {upgradeInfo && (
                                <button
                                  type="button"
                                  disabled={isUpgradeMaxed}
                                  onClick={() => handleUpgradePlot(selectedPlot.id)}
                                  className={`flex-1 font-bold py-2 px-2.5 rounded-xl text-[11px] transition-colors flex items-center justify-center gap-1 ${
                                    isUpgradeMaxed
                                      ? 'bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed'
                                      : 'bg-[#2d6a4f] hover:bg-[#1b4332] text-white shadow-xs cursor-pointer'
                                  }`}
                                >
                                  {isUpgradeMaxed ? (
                                    <span>Max antal byggt ({upgradeCount}/{upgradeLimit})</span>
                                  ) : (
                                    <span>⬆️ Uppgradera ({Math.round(upgradeInfo.baseCost * costFactor)} kr)</span>
                                  )}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDemolish(selectedPlot.id)}
                                className={`${upgradeInfo ? 'px-3' : 'w-full'} bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold py-2 rounded-xl text-[11px] transition-colors flex items-center justify-center gap-1 cursor-pointer`}
                              >
                                <span>🗑 Riv</span>
                              </button>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {activeTab === 'map' && (
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#d8f3dc] text-[#1b4332] flex items-center justify-center text-xl">
                  🗺️
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#1b4332]">Sverigekarta: Alla {CAMPSITES.length} Campingbanor (Säsong {season})</h2>
                  <p className="text-xs text-stone-500">Köp loss och flytta till större anläggningar när du uppfyller kraven</p>
                </div>
              </div>
              {!isPlusUnlocked && (
                <button
                  onClick={() => setShowPlusModal(true)}
                  className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold px-4 py-2 rounded-xl text-xs shadow flex items-center gap-1.5"
                >
                  <Crown className="w-4 h-4 fill-stone-950" />
                  <span>Lås upp Nivå 4 & 5 (Plus)</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CAMPSITES.map(campsite => {
                const isCurrent = campsite.id === currentCampsiteId;
                const reqMoney = Math.round(campsite.unlockMoney * unlockRequirementMultiplier);
                const isUnlocked = (stats.campsitesUnlocked >= campsite.id || (money >= reqMoney && rating >= campsite.unlockRating)) && (!campsite.isPlus || isPlusUnlocked);

                return (
                  <div 
                    key={campsite.id} 
                    className={`p-5 rounded-2xl border-2 flex flex-col justify-between gap-4 transition-all ${
                      isCurrent 
                        ? 'bg-[#d8f3dc]/40 border-[#588157] shadow-sm' 
                        : isUnlocked 
                          ? 'bg-stone-50 border-stone-200 hover:border-stone-300' 
                          : 'bg-stone-100/60 border-stone-200 opacity-80'
                    }`}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">{campsite.imageEmoji}</span>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-base text-[#1b4332]">{campsite.name}</h3>
                              {campsite.isPlus && (
                                <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <Crown className="w-3 h-3 text-amber-600" /> PLUS
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-stone-500 font-medium">📍 {campsite.location} ({campsite.cols}×{campsite.rows} rutor)</span>
                          </div>
                        </div>
                        {isCurrent && (
                          <span className="bg-[#1b4332] text-white text-xs font-bold px-3 py-1 rounded-full">
                            Aktiv camping
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-600 mt-1">{campsite.description}</p>
                      <a
                        href={campsite.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#2d6a4f] hover:text-[#1b4332] bg-[#d8f3dc]/60 hover:bg-[#d8f3dc] px-3 py-1.5 rounded-xl transition-colors self-start shadow-xs"
                      >
                        <span>📍 Se riktiga campingplatser här på Campsite Swe ↗</span>
                      </a>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-stone-200 text-xs">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-stone-500">Krav för att låsa upp:</span>
                        <span className="font-bold text-[#1b4332]">
                          {campsite.unlockMoney === 0 ? 'Startbana' : `${reqMoney.toLocaleString()} kr & ${campsite.unlockRating} ⭐`}
                        </span>
                      </div>

                      {!isCurrent && (
                        <button
                          onClick={() => handleSwitchCampsite(campsite.id)}
                          className={`font-semibold py-2 px-4 rounded-xl text-xs transition-colors shadow-xs ${
                            campsite.isPlus && !isPlusUnlocked 
                              ? 'bg-amber-500 hover:bg-amber-600 text-stone-950 cursor-pointer flex items-center gap-1' 
                              : isUnlocked 
                                ? 'bg-[#2d6a4f] hover:bg-[#1b4332] text-white cursor-pointer' 
                                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                          }`}
                        >
                          {campsite.isPlus && !isPlusUnlocked ? <><Crown className="w-3.5 h-3.5" /> Lås upp Plus</> : isUnlocked ? 'Flytta hit 🚚' : 'Låst 🔒'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'reception' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col gap-4">
              <h2 className="text-lg font-bold text-[#1b4332] border-b border-stone-100 pb-3 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#d4a373]" />
                <span>Incheckade Gäster ({guests.length} st)</span>
              </h2>

              {guests.length > 0 ? (
                <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1">
                  {guests.map(g => (
                    <div key={g.id} className="bg-stone-50 p-3.5 rounded-xl border border-stone-200 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#d8f3dc] text-[#1b4332] flex items-center justify-center text-xl shadow-inner">
                          {g.type === 'tent' ? '⛺' : g.type === 'rv' ? '🚐' : '👨‍👩‍👧‍👦'}
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-[#1b4332]">{g.name}</h4>
                          <span className="text-xs text-stone-500 capitalize">
                            {g.type === 'tent' && 'Tältare'}
                            {g.type === 'rv' && 'Husbilsgäst'}
                            {g.type === 'family' && 'Barnfamilj'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold bg-white px-2.5 py-1 rounded-lg border border-stone-200">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>{g.nightsLeft} {g.nightsLeft === 1 ? 'natt kvar' : 'nätter kvar'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center text-stone-400 gap-2">
                  <Users className="w-10 h-10 stroke-1" />
                  <p className="text-sm">Inga gäster incheckade. Bygg platser och tryck på "Nästa dag"!</p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col gap-4">
              <h2 className="text-lg font-bold text-[#1b4332] border-b border-stone-100 pb-3 flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-[#d4a373]" />
                <span>Receptionens Händelselogg</span>
              </h2>

              <div className="flex flex-col gap-2.5 max-h-[400px] overflow-y-auto pr-1 font-mono text-xs">
                {eventLog.map(log => (
                  <div 
                    key={log.id} 
                    className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                      log.type === 'success' ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900' :
                      log.type === 'warning' ? 'bg-amber-50/50 border-amber-200 text-amber-900' :
                      'bg-stone-50 border-stone-200 text-stone-700'
                    }`}
                  >
                    <span className="text-stone-400 shrink-0 font-bold">[{log.time}]</span>
                    <span className="flex-1">{log.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'marketing' && (
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#d8f3dc] text-[#1b4332] flex items-center justify-center text-xl">
                  📣
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#1b4332]">Marknadsföringsbyrån</h2>
                  <p className="text-xs text-stone-500">Köp tidningsannonser och skyltar för att locka fler turister</p>
                </div>
              </div>
            </div>

            {campaigns.length > 0 && (
              <div className="bg-[#faedcd]/60 rounded-xl p-4 border border-[#d4a373]/40 flex flex-col gap-3">
                <h3 className="font-bold text-sm text-[#1b4332] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#bc6c25]" /> Aktiva kampanjer just nu:
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {campaigns.map(c => (
                    <div key={c.id} className="bg-white p-3 rounded-xl border border-stone-200 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-[#1b4332]">{c.title}</div>
                        <div className="text-stone-500">Ger +{c.bonusGuests} gäster per dag</div>
                      </div>
                      <div className="bg-[#d8f3dc] text-[#1b4332] font-semibold px-2.5 py-1 rounded-lg">
                        {c.daysRemaining} {c.daysRemaining === 1 ? 'dag kvar' : 'dagar kvar'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-stone-50 p-5 rounded-xl border border-stone-200 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-base text-[#1b4332]">Träskylt vid riksvägen</h4>
                    <span className="font-mono font-bold bg-white px-2.5 py-1 rounded-lg text-sm border">{Math.round(300 * costFactor)} kr</span>
                  </div>
                  <p className="text-xs text-stone-600">Skylt vid stora vägen. Varar i 3 dagar.</p>
                  <div className="text-xs font-semibold text-emerald-700 mt-1">✨ Effekt: +2 spontangäster per dag</div>
                </div>
                <button
                  onClick={() => buyCampaign('sign')}
                  className="w-full bg-[#2d6a4f] hover:bg-[#1b4332] text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
                >
                  Köp skylt ({Math.round(300 * costFactor)} kr)
                </button>
              </div>

              <div className="bg-stone-50 p-5 rounded-xl border border-stone-200 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-base text-[#1b4332]">Annons i Lokalbladet</h4>
                    <span className="font-mono font-bold bg-white px-2.5 py-1 rounded-lg text-sm border">{Math.round(600 * costFactor)} kr</span>
                  </div>
                  <p className="text-xs text-stone-600">Notis i lokalbladet. Varar i 3 dagar.</p>
                  <div className="text-xs font-semibold text-emerald-700 mt-1">✨ Effekt: +3 gäster/dag</div>
                </div>
                <button
                  onClick={() => buyCampaign('local')}
                  className="w-full bg-[#2d6a4f] hover:bg-[#1b4332] text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
                >
                  Köp tidningsannons ({Math.round(600 * costFactor)} kr)
                </button>
              </div>

              <div className="bg-stone-50 p-5 rounded-xl border border-stone-200 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-base text-[#1b4332]">Helsidesannons i 'Husbil & Camping'</h4>
                    <span className="font-mono font-bold bg-white px-2.5 py-1 rounded-lg text-sm border">{Math.round(1400 * costFactor)} kr</span>
                  </div>
                  <p className="text-xs text-stone-600">Kräver minst 2.5 ⭐. Varar i 3 dagar.</p>
                  <div className="text-xs font-semibold text-emerald-700 mt-1">✨ Effekt: +5 husbilsgäster/dag</div>
                </div>
                <button
                  onClick={() => buyCampaign('magazine')}
                  className="w-full bg-[#2d6a4f] hover:bg-[#1b4332] text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
                >
                  Köp helsidesannons ({Math.round(1400 * costFactor)} kr)
                </button>
              </div>

              <div className="bg-stone-50 p-5 rounded-xl border border-stone-200 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-base text-[#1b4332]">Appen 'Campsite Swe'</h4>
                    <span className="font-mono font-bold bg-white px-2.5 py-1 rounded-lg text-sm border">{Math.round(2000 * costFactor)} kr</span>
                  </div>
                  <p className="text-xs text-stone-600">Topplacering i campingapp. Varar i 5 dagar.</p>
                  <div className="text-xs font-semibold text-emerald-700 mt-1">✨ Effekt: Full beläggning</div>
                </div>
                <button
                  onClick={() => buyCampaign('app')}
                  className="w-full bg-[#2d6a4f] hover:bg-[#1b4332] text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
                >
                  Starta app-samarbete ({Math.round(2000 * costFactor)} kr)
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#d8f3dc] text-[#1b4332] flex items-center justify-center text-xl">
                  📖
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#1b4332]">Gästbok & Recensioner</h2>
                  <p className="text-xs text-stone-500">Vad gästerna tyckte om sin vistelse</p>
                </div>
              </div>
            </div>

            {reviewsList.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
                {reviewsList.map(rev => (
                  <div key={rev.id} className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#1b4332]">{rev.guestName}</span>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                        ))}
                        <span className="text-xs font-bold text-stone-600 ml-1">({rev.rating}/5)</span>
                      </div>
                    </div>
                    <p className="text-xs italic text-stone-700">"{rev.text}"</p>
                    <span className="text-[10px] text-stone-400 self-end">Utcheckad Dag {rev.day}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center text-stone-400 gap-2">
                <BookOpen className="w-10 h-10 stroke-1" />
                <p className="text-sm">Inga gäster har checkat ut ännu.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col gap-6">
            <h2 className="text-lg font-bold text-[#1b4332] border-b border-stone-100 pb-3 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-[#d4a373]" />
              <span>Statistik & Företagsbokslut (Säsong {season})</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex flex-col gap-1">
                <span className="text-xs text-stone-500 font-medium">Totala intäkter</span>
                <span className="text-xl font-bold text-[#1b4332] tabular-nums">{stats.totalEarned.toLocaleString()} kr</span>
              </div>

              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex flex-col gap-1">
                <span className="text-xs text-stone-500 font-medium">Gäster välkomnade</span>
                <span className="text-xl font-bold text-[#1b4332] tabular-nums">{stats.guestsHosted} st</span>
              </div>

              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex flex-col gap-1">
                <span className="text-xs text-stone-500 font-medium">Tomter röjda</span>
                <span className="text-xl font-bold text-[#1b4332] tabular-nums">{stats.plotsCleared} st</span>
              </div>

              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex flex-col gap-1">
                <span className="text-xs text-stone-500 font-medium">Gräsklippningar</span>
                <span className="text-xl font-bold text-[#1b4332] tabular-nums">{stats.timesMowed} st</span>
              </div>

              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex flex-col gap-1">
                <span className="text-xs text-stone-500 font-medium">Problem lösta</span>
                <span className="text-xl font-bold text-[#1b4332] tabular-nums">{stats.problemsSolved} st</span>
              </div>
            </div>

            <div className="bg-[#faedcd]/40 p-5 rounded-xl border border-[#d4a373]/30 flex flex-col gap-3">
              <h4 className="font-semibold text-sm text-[#1b4332] flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#bc6c25]" /> Stjärnstatus & Milstolpar
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className={`p-3 rounded-xl border flex items-center justify-between ${milestones.m2 ? 'bg-[#d8f3dc]/60 border-[#588157]' : 'bg-white opacity-60'}`}>
                  <span>2.0 ⭐ Bygdens Hemliga Pärla (+500 kr bidrag)</span>
                  <span>{milestones.m2 ? '✅ Klar' : '🔒 Låst'}</span>
                </div>
                <div className={`p-3 rounded-xl border flex items-center justify-between ${milestones.m3 ? 'bg-[#d8f3dc]/60 border-[#588157]' : 'bg-white opacity-60'}`}>
                  <span>3.0 ⭐ Populär Sommarfavorit (+20% pris)</span>
                  <span>{milestones.m3 ? '✅ Klar' : '🔒 Låst'}</span>
                </div>
                <div className={`p-3 rounded-xl border flex items-center justify-between ${milestones.m4 ? 'bg-[#d8f3dc]/60 border-[#588157]' : 'bg-white opacity-60'}`}>
                  <span>4.0 ⭐ Sveriges Mysigaste Ställplats (+2 000 kr bonus)</span>
                  <span>{milestones.m4 ? '✅ Klar' : '🔒 Låst'}</span>
                </div>
                <div className={`p-3 rounded-xl border flex items-center justify-between ${milestones.m5 ? 'bg-[#d8f3dc]/60 border-[#588157]' : 'bg-white opacity-60'}`}>
                  <span>5.0 ⭐ på Fjällresorten (Säsongsklarering)</span>
                  <span>{milestones.m5 ? '✅ Klar' : '🔒 Låst'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'achievements' && (
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col gap-6">
            <h2 className="text-lg font-bold text-[#1b4332] border-b border-stone-100 pb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#d4a373]" />
              <span>Utmärkelser & Priser</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {achievements.map(ach => (
                <div 
                  key={ach.id} 
                  className={`p-4 rounded-xl border flex items-start gap-3 transition-all ${
                    ach.unlocked 
                      ? 'bg-[#d8f3dc]/40 border-[#588157]/50 shadow-sm' 
                      : 'bg-stone-50 border-stone-200 opacity-60'
                  }`}
                >
                  <div className="text-3xl p-2 rounded-lg bg-white shadow-inner flex items-center justify-center shrink-0">
                    {ach.icon}
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-[#1b4332]">{ach.title}</h4>
                      {ach.unlocked && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    </div>
                    <p className="text-xs text-stone-600">{ach.description}</p>
                    <span className="text-[10px] font-semibold mt-1">
                      {ach.unlocked ? '✅ Uppnådd' : '🔒 Låst'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'help' && (
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col gap-6">
            <h2 className="text-lg font-bold text-[#1b4332] border-b border-stone-100 pb-3 flex items-center gap-2">
              <Info className="w-5 h-5 text-[#d4a373]" />
              <span>Hjälp & Spelregler</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-stone-700">
              <div className="flex flex-col gap-3">
                <h3 className="font-bold text-[#1b4332] flex items-center gap-2">
                  <span>👑</span> Campingchefen Plus
                </h3>
                <p>
                  Lås upp exklusiva nivåer (Bohuslän & Lappland), lyxbyggnader (Skaldjursrestaurang & Fjäll-Spa) samt +15% extra startkapital på varje ny bana!
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="font-bold text-[#1b4332] flex items-center gap-2">
                  <span>🗺️</span> Karriärläge & {CAMPSITES.length} Banor
                </h3>
                <p>
                  Utforska Sveriges vackraste campingplatser från Dalsland till Piteå och Bohuslän.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Guest Problem Modal */}
      {currentProblem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-stone-200 flex flex-col gap-4 sm:gap-5">
            {/* Header + Custom Animated Mini-Scene */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="text-2xl sm:text-3xl w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0 shadow-xs">
                  {currentProblem.icon}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-amber-700">Gästhändelse på campingen</span>
                  <h3 className="text-base sm:text-lg font-bold text-[#1b4332] leading-snug">{currentProblem.title}</h3>
                </div>
              </div>

              {/* Animated Mini-Scene Stage */}
              {currentProblem.sceneKey === 'mosquito' && (
                <div className="relative h-32 rounded-2xl overflow-hidden border border-indigo-950/30 bg-gradient-to-b from-[#1e1b4b] via-[#4338ca]/85 to-[#b45309] shadow-inner select-none">
                  {/* Twilight sun glow & pine silhouettes */}
                  <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-28 h-14 rounded-t-full bg-amber-400/25 blur-md" />
                  <div className="absolute bottom-4 left-3 text-3xl opacity-45">🌲🌲</div>
                  <div className="absolute bottom-4 right-3 text-3xl opacity-45">🌲</div>
                  {/* Grass ground */}
                  <div className="absolute inset-x-0 bottom-0 h-5 bg-emerald-950 border-t border-emerald-800/60" />
                  {/* Smoking charcoal grill */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center">
                    <div className="relative w-12 h-8">
                      <span className="animate-smoke absolute left-2 bottom-0 text-sm text-stone-200/80">💨</span>
                      <span className="animate-smoke absolute left-5 bottom-1 text-base text-stone-100/75" style={{ animationDelay: '0.8s' }}>☁️</span>
                    </div>
                    <div className="w-12 h-6 rounded-b-full bg-stone-900 border-t-2 border-orange-500 shadow-md flex items-center justify-center relative">
                      <div className="w-8 h-1 bg-orange-400/80 rounded-full animate-pulse" />
                    </div>
                    <div className="flex gap-3">
                      <div className="w-1 h-3 bg-stone-400" />
                      <div className="w-1 h-3 bg-stone-400" />
                    </div>
                  </div>
                  {/* Buzzing mosquitoes */}
                  <span className="animate-mosquito-a absolute top-6 left-[34%] text-lg drop-shadow">🦟</span>
                  <span className="animate-mosquito-b absolute top-9 right-[32%] text-base drop-shadow" style={{ animationDelay: '0.4s' }}>🦟</span>
                  <span className="animate-mosquito-a absolute top-14 left-[26%] text-sm drop-shadow" style={{ animationDelay: '0.9s' }}>🦟</span>
                  <span className="animate-mosquito-b absolute top-5 left-[54%] text-base drop-shadow" style={{ animationDelay: '0.2s' }}>🦟</span>
                </div>
              )}

              {currentProblem.sceneKey === 'dog' && (
                <div className="relative h-32 rounded-2xl overflow-hidden border border-emerald-200 bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-200 shadow-inner select-none">
                  {/* Sun & clouds */}
                  <div className="absolute top-2.5 right-5 w-7 h-7 rounded-full bg-amber-300 shadow-[0_0_16px_rgba(252,211,77,0.9)]" />
                  <div className="absolute top-3 left-6 text-lg opacity-80">☁️</div>
                  {/* Grass lawn */}
                  <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-emerald-600 to-emerald-500 border-t border-emerald-700/30" />
                  {/* Pitched tent & surprised camper */}
                  <div className="absolute bottom-3 left-4 flex items-end gap-1.5">
                    <span className="text-4xl drop-shadow">⛺</span>
                    <span className="text-xl mb-1 animate-bounce">😱</span>
                  </div>
                  {/* Running golden retriever carrying sausages */}
                  <div className="animate-dog-dash absolute bottom-3 left-16 flex items-center gap-0.5">
                    <span className="text-xs text-stone-600/80 font-bold tracking-tighter mr-0.5">💨</span>
                    <span className="text-3xl drop-shadow scale-x-[-1] inline-block">🐕</span>
                    <span className="text-lg -ml-2 -mt-2 drop-shadow">🌭</span>
                  </div>
                </div>
              )}

              {currentProblem.sceneKey === 'flood' && (
                <div className="relative h-32 rounded-2xl overflow-hidden border border-slate-700 bg-gradient-to-b from-slate-800 via-slate-700 to-slate-600 shadow-inner select-none">
                  {/* Lightning flash overlay */}
                  <div className="animate-lightning absolute inset-0 bg-amber-100/35 pointer-events-none" />
                  {/* Storm clouds & bolt */}
                  <div className="absolute top-1.5 left-4 text-2xl opacity-90">⛈️</div>
                  <div className="absolute top-1.5 right-6 text-2xl opacity-90">🌧️</div>
                  <span className="animate-lightning absolute top-5 left-1/2 -translate-x-1/2 text-2xl text-yellow-300">⚡</span>
                  {/* Rain streaks */}
                  {[12, 24, 36, 48, 60, 72, 84].map((pct, i) => (
                    <div
                      key={pct}
                      className="animate-rain absolute top-2 w-0.5 h-4 bg-sky-200/75 rounded-full"
                      style={{ left: `${pct}%`, animationDelay: `${(i % 4) * 0.22}s` }}
                    />
                  ))}
                  {/* Caravan on rising water */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center z-10">
                    <div className="flex items-end gap-1">
                      <span className="text-4xl drop-shadow-md">🚐</span>
                    </div>
                  </div>
                  {/* Rising wavy puddles around tires */}
                  <div className="animate-water-rise absolute -bottom-1 -left-4 -right-4 h-7 bg-gradient-to-t from-sky-600 to-sky-400/85 border-t-2 border-sky-200/80 rounded-t-[40%] flex items-center justify-around text-xs text-sky-100/80">
                    <span>〰️</span><span>〰️</span><span>〰️</span><span>〰️</span>
                  </div>
                </div>
              )}

              {currentProblem.sceneKey === 'wifi' && (
                <div className="relative h-32 rounded-2xl overflow-hidden border border-slate-800 bg-gradient-to-b from-[#0f172a] via-[#1e293b] to-[#1e3a2f] shadow-inner select-none">
                  {/* Evening stars */}
                  <div className="absolute top-2.5 left-6 text-xs text-amber-200/75">✦</div>
                  <div className="absolute top-4 right-10 text-xs text-amber-200/60">✦</div>
                  {/* Ground */}
                  <div className="absolute inset-x-0 bottom-0 h-6 bg-emerald-950 border-t border-emerald-800/50" />
                  {/* Campervan with cozy warm window glow */}
                  <div className="absolute bottom-3 left-8 flex items-end gap-2">
                    <span className="text-4xl drop-shadow">🚐</span>
                    <span className="text-base mb-1 animate-spin text-amber-300" style={{ animationDuration: '2.5s' }}>⏳</span>
                  </div>
                  {/* Red blinking WiFi router & icon */}
                  <div className="absolute bottom-3 right-10 flex flex-col items-center">
                    <div className="animate-beacon flex flex-col items-center mb-1">
                      <span className="text-2xl text-red-500">📡</span>
                      <span className="text-[10px] font-extrabold text-red-400 bg-red-950/90 border border-red-500/60 px-1.5 py-0.2 rounded-md uppercase tracking-wider">
                        No WiFi!
                      </span>
                    </div>
                    <div className="w-12 h-3 bg-stone-800 border border-stone-600 rounded-sm flex items-center justify-end px-1.5 gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                    </div>
                  </div>
                </div>
              )}

              {currentProblem.sceneKey === 'sewage' && (
                <div className="relative h-32 rounded-2xl overflow-hidden border border-stone-300 bg-gradient-to-b from-sky-100 via-stone-100 to-stone-300 shadow-inner select-none">
                  {/* Concrete pad */}
                  <div className="absolute inset-x-0 bottom-0 h-8 bg-stone-400 border-t-2 border-stone-500/50" />
                  {/* Queued campervans */}
                  <div className="absolute bottom-4 left-4 flex items-end gap-1">
                    <span className="text-3xl drop-shadow">🚐</span>
                    <span className="text-3xl drop-shadow opacity-90">🚐</span>
                  </div>
                  {/* Drain hatch & pulsing red warning beacon */}
                  <div className="absolute bottom-3 right-10 flex flex-col items-center">
                    <div className="animate-beacon mb-0.5 text-2xl">🚨</div>
                    <div className="px-2 py-0.5 rounded bg-red-600 text-white text-[9px] font-extrabold tracking-wider uppercase shadow">
                      FULL!
                    </div>
                    <div className="w-14 h-2.5 mt-1 rounded-full bg-stone-700 border border-stone-800 shadow-inner" />
                  </div>
                  <div className="absolute bottom-3 right-28 text-xl">🚧</div>
                </div>
              )}

              {currentProblem.sceneKey === 'grill' && (
                <div className="relative h-32 rounded-2xl overflow-hidden border border-amber-300 bg-gradient-to-b from-amber-100 via-yellow-50 to-amber-200 shadow-inner select-none">
                  {/* Sun */}
                  <div className="absolute top-2 left-5 w-7 h-7 rounded-full bg-amber-400/80 shadow-[0_0_14px_rgba(251,191,36,0.85)]" />
                  {/* Dry yellow grass */}
                  <div className="absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-amber-500/90 to-yellow-400/85 border-t border-amber-600/40" />
                  {/* Small foil grill with smoke & flying sparks */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center">
                    <div className="relative w-16 h-12 flex items-end justify-center">
                      <span className="animate-smoke absolute left-5 bottom-3 text-base text-stone-500/80">💨</span>
                      <span className="animate-spark-r absolute left-8 bottom-2 w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_6px_#f97316]" />
                      <span className="animate-spark-l absolute left-6 bottom-2 w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_#fbbf24]" style={{ animationDelay: '0.45s' }} />
                      <span className="animate-spark-r absolute left-7 bottom-3 w-1.5 h-1.5 rounded-full bg-red-500" style={{ animationDelay: '0.7s' }} />
                      <span className="text-xl animate-pulse">🔥</span>
                    </div>
                    <div className="w-12 h-3 bg-stone-300 border border-stone-500 rounded-b-md shadow" />
                    <div className="w-16 h-1.5 -mt-0.5 rounded-full bg-amber-900/45 blur-[1px]" />
                  </div>
                  <div className="absolute bottom-3 left-5 text-3xl opacity-85">⛺</div>
                  <div className="absolute bottom-3 right-6 text-xl animate-bounce">⚠️</div>
                </div>
              )}

              {currentProblem.sceneKey === 'power' && (
                <div className="relative h-32 rounded-2xl overflow-hidden border border-slate-700 bg-gradient-to-b from-slate-800 via-slate-700 to-emerald-950 shadow-inner select-none">
                  <div className="absolute inset-x-0 bottom-0 h-6 bg-emerald-950 border-t border-emerald-800/50" />
                  <div className="absolute bottom-3 left-8 flex items-end gap-2">
                    <span className="text-4xl">🚐</span>
                    <span className="text-xl mb-2 opacity-75">☕❓</span>
                  </div>
                  <div className="absolute bottom-3 right-12 flex flex-col items-center">
                    <span className="animate-beacon text-2xl mb-1">⚡</span>
                    <div className="w-5 h-10 bg-stone-300 border border-stone-500 rounded-t-md flex items-start justify-center pt-1">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                    </div>
                  </div>
                </div>
              )}

              {currentProblem.sceneKey === 'mud' && (
                <div className="relative h-32 rounded-2xl overflow-hidden border border-amber-900/30 bg-gradient-to-b from-sky-200 via-sky-100 to-amber-800/60 shadow-inner select-none">
                  <div className="absolute inset-x-0 bottom-0 h-7 bg-gradient-to-r from-amber-900 via-amber-800 to-sky-600" />
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-end gap-1">
                    <span className="text-sm animate-ping text-amber-950">💦</span>
                    <span className="text-4xl inline-block -rotate-6 drop-shadow">🚐</span>
                  </div>
                  <div className="absolute bottom-2 right-5 text-2xl opacity-80">🌊</div>
                </div>
              )}

              {currentProblem.sceneKey === 'toilet' && (
                <div className="relative h-32 rounded-2xl overflow-hidden border border-indigo-900/40 bg-gradient-to-b from-[#0f172a] via-[#1e1b4b] to-[#1b4332] shadow-inner select-none">
                  <div className="absolute top-2.5 right-6 text-xl">🌙</div>
                  <div className="absolute top-3 left-6 text-xs font-mono font-bold text-amber-300 bg-black/40 px-2 py-0.5 rounded-md border border-amber-400/30">
                    🕒 02:00
                  </div>
                  <div className="absolute inset-x-0 bottom-0 h-6 bg-emerald-950 border-t border-emerald-800/50" />
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-3">
                    <span className="text-3xl">🚿</span>
                    <span className="text-3xl animate-bounce">🧻</span>
                    <span className="text-xl text-red-400 font-bold">❗</span>
                  </div>
                </div>
              )}
            </div>

            <p className="text-sm text-stone-700 bg-stone-50 p-3.5 rounded-xl border border-stone-200 leading-relaxed">
              "{currentProblem.description}"
            </p>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Välj hur du vill lösa situationen:</span>
              {currentProblem.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={opt.resolve}
                  className="w-full text-left bg-white hover:bg-[#d8f3dc]/35 border-2 border-stone-200 hover:border-[#2d6a4f] p-3.5 rounded-xl transition-all flex flex-col gap-1 cursor-pointer shadow-xs"
                >
                  <div className="font-bold text-sm text-[#1b4332]">{opt.text}</div>
                  <div className="text-xs text-stone-600 font-medium">{opt.effectDescription}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Problem Result Toast / Modal */}
      {problemResultMsg && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 flex flex-col gap-4 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl mx-auto">
              ✨
            </div>
            <h3 className="text-lg font-bold text-[#1b4332]">Beslut & Utfall</h3>
            <p className="text-sm text-stone-700">{problemResultMsg}</p>
            <button
              onClick={() => setProblemResultMsg(null)}
              className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold py-2.5 rounded-xl transition-colors text-sm"
            >
              Förstått! 👍
            </button>
          </div>
        </div>
      )}

      {/* Campingchefen Plus Modal */}
      {showPlusModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl border-4 border-yellow-400 flex flex-col gap-6 text-left relative">
            <button
              onClick={() => setShowPlusModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 font-bold text-xl p-1"
            >
              ✕
            </button>

            <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-400 text-stone-950 flex items-center justify-center text-2xl shadow-inner">
                <Crown className="w-7 h-7 fill-stone-950" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#1b4332]">Campingchefen Plus</h3>
                <p className="text-xs text-stone-500">Lås upp hela campingupplevelsen för endast 29 kr</p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 text-xs text-stone-700">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span><strong>Nivå 4 (Bohuslän) & Nivå 5 (Lappland/Åre)</strong> i karriärläget.</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span><strong>Exklusiva lyxbyggnader:</strong> Skaldjursrestaurang, Fjäll-Spa & VIP-ställplatser.</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span><strong>+15 % extra startkapital</strong> på varje ny camping och säsong!</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span><strong>New Game+ / Prestige-läge</strong> med oändliga säsonger.</span>
              </div>
              <div className="flex items-center gap-2 bg-[#faedcd] p-2.5 rounded-xl border border-[#d4a373]">
                <Gift className="w-4 h-4 text-[#bc6c25] shrink-0" />
                <span><strong>Bonus:</strong> 1 månad gratis på appen Crazy Camper (<a href="https://app.crazycamper.org" target="_blank" rel="noopener noreferrer" className="underline font-bold">app.crazycamper.org</a>) med rabattkod <code className="bg-white px-1 py-0.5 rounded font-mono font-bold">PACKAPRO1MAN</code>.</span>
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <a
                href="https://buy.stripe.com/9B65kFggNci0bfJ3JVasg02"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-stone-950 font-bold py-3.5 rounded-xl shadow-md transition-all text-sm flex items-center justify-center gap-2 text-center"
              >
                <Crown className="w-4 h-4 fill-stone-950" />
                <span>Köp Campingchefen Plus (29 kr) med Stripe ↗</span>
              </a>

              <div className="flex items-center justify-center gap-3 text-[11px] text-stone-500">
                <a
                  href="https://buy.stripe.com/9B65kFggNci0bfJ3JVasg02"
                  className="underline hover:text-stone-800"
                >
                  Öppna i samma flik istället
                </a>
                <span>·</span>
                <span>Säker krypterad betalning</span>
              </div>

              <div className="flex items-center gap-2 mt-1">
                <input
                  type="text"
                  placeholder="Ange rabattkod (t.ex. PACKAPRO1MAN)..."
                  value={plusCodeInput}
                  onChange={e => setPlusCodeInput(e.target.value)}
                  className="flex-1 bg-stone-100 border border-stone-300 rounded-xl px-3 py-2 text-xs uppercase font-mono"
                />
                <button
                  onClick={handleActivatePlus}
                  className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
                >
                  Aktivera kod
                </button>
              </div>

              {user?.email === 'jerker70@gmail.com' && (
                <button
                  onClick={handleSimulatePurchase}
                  className="text-[11px] text-amber-700 hover:underline text-center pt-0.5 cursor-pointer"
                >
                  🛠️ Testa köpflöde direkt som Admin (Simulera Stripe)
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Campingchefen Plus Thank You Modal (Stripe return ?pro=success) */}
      {showThankYouModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border-4 border-yellow-400 flex flex-col gap-5 text-center relative overflow-hidden">
            {/* Background decorative glow */}
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-yellow-200/50 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-emerald-200/50 rounded-full blur-2xl pointer-events-none" />

            <button
              onClick={() => setShowThankYouModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 font-bold text-xl p-1 cursor-pointer z-10"
            >
              ✕
            </button>

            {/* Hero Badge */}
            <div className="relative mx-auto">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 via-yellow-300 to-amber-200 text-stone-950 flex items-center justify-center text-4xl shadow-lg ring-4 ring-yellow-100 animate-bounce">
                👑
              </div>
              <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1 rounded-full text-xs shadow">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="inline-flex items-center justify-center gap-1.5 text-xs font-black tracking-wider uppercase text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full mx-auto">
                <span>Stripe-köp bekräftat</span>
                <span>✓</span>
              </div>
              <h2 className="text-2xl font-black text-[#1b4332]">
                Tack för ditt köp av Campingchefen Plus! 🎉
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                Ditt konto är nu permanent uppgraderat med alla 5 svenska campingar, VIP-anläggningar och +15% extra startkapital.
              </p>
            </div>

            {/* Bonus Box: 1 månad gratis på app.crazycamper.org med PACKAPRO1MAN */}
            <div className="bg-gradient-to-br from-[#fefae0] to-[#faedcd] p-4 sm:p-5 rounded-2xl border-2 border-[#d4a373] text-left flex flex-col gap-3 shadow-xs">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#bc6c25] text-white flex items-center justify-center text-base shrink-0 shadow-xs">
                  🎁
                </div>
                <div>
                  <h4 className="font-black text-sm text-[#bc6c25]">Din exklusiva bonusgåva!</h4>
                  <p className="text-[11px] text-[#7f4f24]">1 månad helt gratis på appen Crazy Camper</p>
                </div>
              </div>

              <p className="text-xs text-stone-700 leading-relaxed">
                Använd din personliga rabattkod nedan när du skapar ett konto eller uppgraderar på <strong className="text-stone-900">app.crazycamper.org</strong> för att få 1 månads fri tillgång till hela camping- & ställplatskartan i Sverige och Europa!
              </p>

              <div className="bg-white/90 backdrop-blur-xs p-3 rounded-xl border border-[#d4a373]/50 flex items-center justify-between gap-2">
                <div className="flex flex-col">
                  <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider">Rabattkod</span>
                  <span className="font-mono font-black text-base sm:text-lg text-[#1b4332] tracking-wider selection:bg-amber-200">
                    PACKAPRO1MAN
                  </span>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText('PACKAPRO1MAN');
                    setCodeCopied(true);
                    soundFX.playCash();
                    setTimeout(() => setCodeCopied(false), 2500);
                  }}
                  className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0"
                >
                  {codeCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Kopierad!</span>
                    </>
                  ) : (
                    <>
                      <span>Kopiera kod</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href="https://app.crazycamper.org"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#bc6c25] hover:bg-[#9c551b] text-white font-bold py-2.5 rounded-xl text-center text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span>Öppna app.crazycamper.org</span>
                <span>↗</span>
              </a>
            </div>

            {/* Perks summary */}
            <div className="grid grid-cols-2 gap-2 text-[11px] text-stone-700 text-left bg-stone-50 p-3 rounded-xl border border-stone-200">
              <div className="flex items-center gap-1.5">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>Nivå 4 Kosterhavet</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>Nivå 5 Bottenviken</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>+15% startkapital</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>Lyx- & VIP-byggnader</span>
              </div>
            </div>

            <button
              onClick={() => {
                setShowThankYouModal(false);
                soundFX.playCash();
              }}
              className="w-full bg-gradient-to-r from-emerald-600 to-[#1b4332] hover:from-emerald-700 hover:to-[#143326] text-white font-bold py-3.5 rounded-xl shadow-md transition-all text-sm cursor-pointer"
            >
              Börja bygga som Campingchef Plus! 🏕️
            </button>
          </div>
        </div>
      )}

      {/* Victory Modal */}
      {(showVictoryModal || milestones.m5) && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl border-4 border-yellow-400 flex flex-col gap-6 text-center">
            <div className="w-20 h-20 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center text-4xl mx-auto shadow-inner">
              🏆
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-bold text-[#1b4332]">Grattis! Du har byggt upp Sveriges främsta campingkedja!</h2>
              <p className="text-sm text-stone-600">
                Fjällresorten har nått 5.0 ⭐ och du har erövrat alla svenska campingpärlor under Säsong {season}.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <a
                href="https://crazycamper.org"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#d8f3dc] hover:bg-[#b7e4c7] text-[#1b4332] font-bold py-3 rounded-xl shadow-xs transition-colors text-xs flex items-center justify-center gap-2"
              >
                <span>📍 Se riktiga campingplatser här på Campsite Swe ↗</span>
              </a>
              <button
                onClick={handleStartNextSeason}
                className="w-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold py-3.5 rounded-xl shadow transition-colors text-sm flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span>Starta nästa säsong (Tuffare ekonomi & högre sparmål)</span>
              </button>
              <button
                onClick={() => setShowVictoryModal(false)}
                className="text-stone-500 hover:text-stone-700 text-xs font-semibold py-2"
              >
                Fortsätt spela i nuvarande säsong
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overnight Summary Modal */}
      {overnightSummary && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#d8f3dc] flex items-center justify-center text-xl">
                  🌅
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#1b4332]">Morgonrapport & Nattens intäkter</h3>
                  <p className="text-xs text-stone-500">Dag {day - 1} har blivit till dag {day}</p>
                </div>
              </div>
              <button
                onClick={() => setOvernightSummary(null)}
                className="text-stone-400 hover:text-stone-700 text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="bg-[#faedcd]/60 rounded-xl p-4 border border-[#d4a373]/40 flex flex-col gap-1.5">
              <div className="font-bold text-sm text-[#1b4332] flex items-center gap-2">
                <span>☀️</span> {overnightSummary.morningEventTitle}
              </div>
              <p className="text-xs text-stone-700">{overnightSummary.morningEventDesc}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 flex flex-col gap-1">
                <span className="text-xs text-stone-500">Nettovinst i natt</span>
                <span className="text-lg font-bold text-emerald-700 tabular-nums">+{overnightSummary.income.toLocaleString()} kr</span>
              </div>
              <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 flex flex-col gap-1">
                <span className="text-xs text-stone-500">Nya gäster / Avresor</span>
                <span className="text-lg font-bold text-[#1b4332] tabular-nums">+{overnightSummary.newGuestsCount} / -{overnightSummary.departedCount}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider">Nattens recensioner</h4>
              <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
                {overnightSummary.reviews.map((review, idx) => (
                  <div key={idx} className="bg-stone-50 p-3 rounded-xl border border-stone-200 text-xs italic text-stone-700">
                    "{review}"
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setOvernightSummary(null)}
              className="w-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold py-3 rounded-xl shadow transition-colors text-sm"
            >
              Börja dagen ☕
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-stone-200 py-4 px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-500">
        <div>Campingchefen Plus (Säsong {season}) · Byggd med kärlek för svenskt sommarliv 🌲</div>
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => setShowPrivacyModal(true)}
            className="hover:text-stone-800 underline transition-colors cursor-pointer"
          >
            Integritetspolicy
          </button>
          <span>·</span>
          <button
            onClick={() => setShowTermsModal(true)}
            className="hover:text-stone-800 underline transition-colors cursor-pointer"
          >
            Användarvillkor
          </button>
          <span>·</span>
          <button
            onClick={() => setShowEcosystemModal(true)}
            className="text-[#1b4332] hover:text-[#2d6a4f] font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>🎪 Crazy Camper – Fler appar & spel</span>
          </button>
          <span>·</span>
          {!isPlusUnlocked && (
            <button
              onClick={() => setShowPlusModal(true)}
              className="text-amber-600 hover:text-amber-700 font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5 fill-amber-600" />
              <span>Campingchefen Plus (29 kr)</span>
            </button>
          )}
          <button
            onClick={handleRestartCareer}
            className="text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>🔄 Starta om karriär</span>
          </button>
        </div>
      </footer>

      {/* Privacy Policy Modal */}
      {showPrivacyModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-8 shadow-2xl border border-stone-200 flex flex-col gap-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <h2 className="text-xl font-bold text-[#1b4332]">Integritetspolicy</h2>
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="text-stone-400 hover:text-stone-700 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="flex flex-col gap-4 text-xs text-stone-700 leading-relaxed">
              <p>
                Välkommen till Campingchefen. Vi värnar om din personliga integritet och är fast beslutna att skydda dina personuppgifter. Denna integritetspolicy beskriver hur vi samlar in, använder och skyddar information när du spelar vårt spel.
              </p>
              <h3 className="font-bold text-sm text-[#1b4332] mt-2">1. Insamling av data</h3>
              <p>
                Campingchefen sparar din spelstatus, dina framsteg, pengar, betyg och byggnader lokalt i din webbläsare med hjälp av <code>localStorage</code>. Vi samlar inte in några känsliga personuppgifter på våra servrar.
              </p>
              <h3 className="font-bold text-sm text-[#1b4332] mt-2">2. Kakor (Cookies) och Lokal Lagring</h3>
              <p>
                Vi använder enbart lokal lagring (localStorage) för att säkerställa att ditt spel och dina sparade säsonger inte går förlorade mellan besöken. Inga spårningskakor eller tredjepartscookies för marknadsföring används.
              </p>
              <h3 className="font-bold text-sm text-[#1b4332] mt-2">3. Externa länkar</h3>
              <p>
                Spelet innehåller länkar till externa webbplatser som Campsite Swe (crazycamper.org). Vi ansvarar inte för integritetspraxis eller innehåll på dessa externa sidor.
              </p>
              <h3 className="font-bold text-sm text-[#1b4332] mt-2">4. Kontakt</h3>
              <p>
                Vid frågor om vår integritetspolicy är du välkommen att kontakta oss via supportkanalen i appen.
              </p>
            </div>
            <button
              onClick={() => setShowPrivacyModal(false)}
              className="w-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold py-3 rounded-xl shadow transition-colors text-sm cursor-pointer"
            >
              Stäng
            </button>
          </div>
        </div>
      )}

      {/* Terms of Service Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-8 shadow-2xl border border-stone-200 flex flex-col gap-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <h2 className="text-xl font-bold text-[#1b4332]">Användarvillkor</h2>
              <button
                onClick={() => setShowTermsModal(false)}
                className="text-stone-400 hover:text-stone-700 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="flex flex-col gap-4 text-xs text-stone-700 leading-relaxed">
              <p>
                Genom att använda och spela Campingchefen godkänner du följande användarvillkor. Läs igenom dem noggrant.
              </p>
              <h3 className="font-bold text-sm text-[#1b4332] mt-2">1. Allmänna villkor</h3>
              <p>
                Campingchefen är ett simuleringsspel som tillhandahålls i underhållningssyfte. Alla summor, intäkter och händelser i spelet är fiktiva.
              </p>
              <h3 className="font-bold text-sm text-[#1b4332] mt-2">2. Innehav av speldata</h3>
              <p>
                Speldata lagras lokalt på din enhet (localStorage). Vi ansvarar inte för förlorad speldata om du rensar webbläsarens cache eller byter enhet.
              </p>
              <h3 className="font-bold text-sm text-[#1b4332] mt-2">3. Campingchefen Plus & Koder</h3>
              <p>
                Uppgraderingar och kampanjkoder (såsom <code>PACKAPRO1MAN</code> för Campsite Swe) gäller enligt angivna villkor och tillhandahålls i befintligt skick.
              </p>
              <h3 className="font-bold text-sm text-[#1b4332] mt-2">4. Upphovsrätt</h3>
              <p>
                All grafik, kod och design i Campingchefen skyddas av upphovsrätt och får inte kopieras eller användas i kommersiellt syfte utan tillstånd.
              </p>
            </div>
            <button
              onClick={() => setShowTermsModal(false)}
              className="w-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold py-3 rounded-xl shadow transition-colors text-sm cursor-pointer"
            >
              Stäng
            </button>
          </div>
        </div>
      )}

      {/* Google Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-stone-200 flex flex-col gap-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-3xl mx-auto shadow-inner">
              🔐
            </div>
            <div className="flex flex-col gap-1.5">
              <h2 className="text-xl font-bold text-[#1b4332]">Logga in med Google</h2>
              <p className="text-xs text-stone-500">
                Logga in för att synka sparad progress och få tillgång till adminfunktioner.
              </p>
            </div>
            <div className="flex flex-col gap-3 text-left">
              <label className="text-xs font-semibold text-stone-600">E-postadress:</label>
              <input
                type="email"
                value={loginEmailInput}
                onChange={e => setLoginEmailInput(e.target.value)}
                className="bg-stone-100 border border-stone-300 rounded-xl px-3 py-2.5 text-xs font-mono"
                placeholder="namn@gmail.com"
              />
              <p className="text-[11px] text-stone-400">
                Tips: Ange <code className="bg-stone-100 px-1 py-0.5 rounded font-bold text-stone-600">jerker70@gmail.com</code> för att aktivera Admin- & Testpanelen.
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => {
                  const email = loginEmailInput.trim() || 'jerker70@gmail.com';
                  const name = email === 'jerker70@gmail.com' ? 'Jerker (Admin)' : email.split('@')[0];
                  
                  let userPlus = isPlusUnlocked;
                  const savedAcc = localStorage.getItem(`firebase_user_${email}`) || localStorage.getItem(`user_account_${email}`);
                  if (savedAcc) {
                    try {
                      const parsed = JSON.parse(savedAcc);
                      if (parsed.isPlus) {
                        userPlus = true;
                        setIsPlusUnlocked(true);
                        localStorage.setItem('campingchefen_plus_unlocked', 'true');
                      }
                    } catch (e) {}
                  }

                  const updatedUser = { 
                    email, 
                    name, 
                    picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
                    isPlus: userPlus
                  };
                  setUser(updatedUser);
                  try {
                    localStorage.setItem(`firebase_user_${email}`, JSON.stringify(updatedUser));
                    localStorage.setItem(`user_account_${email}`, JSON.stringify(updatedUser));
                  } catch (e) {}

                  setShowLoginModal(false);
                  addLog(`✅ Inloggad som ${name} (${email})${userPlus ? ' 👑 [Plus-konto]' : ''}`, 'success');
                }}
                className="w-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold py-3 rounded-xl shadow transition-colors text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Fortsätt med Google</span>
              </button>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-stone-500 hover:text-stone-700 text-xs font-semibold py-2 cursor-pointer"
              >
                Avbryt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin & Testpanel Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-8 shadow-2xl border-4 border-amber-400 flex flex-col gap-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-xl shadow-inner">
                  🛡️
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#1b4332]">Admin & Testpanel</h2>
                  <p className="text-xs text-stone-500">Exklusiva utvecklar- och testverktyg för {user?.email}</p>
                </div>
              </div>
              <button
                onClick={() => setShowAdminModal(false)}
                className="text-stone-400 hover:text-stone-700 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-6 text-xs text-stone-700">
              {/* Section 1: Quick Jump Campsites */}
              <div className="flex flex-col gap-2.5 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <h3 className="font-bold text-sm text-[#1b4332] flex items-center gap-1.5">
                  <span>🗺️</span> Hoppa till valfri camping (Nivå 1–{CAMPSITES.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CAMPSITES.map(c => {
                    const siteGrid = resolveCampsiteGrid(c, terrainBySite[c.id]);
                    return (
                      <button
                        key={c.id}
                        onClick={() => {
                          setCurrentCampsiteId(c.id);
                          setPlots(createInitialPlotsForCampsite(siteGrid.cols, siteGrid.rows, siteGrid.terrain));
                          setSelectedPlotId(null);
                          addLog(`🛡️ [Admin] Hoppade direkt till ${c.name} (${c.location})`, 'success');
                          setShowAdminModal(false);
                        }}
                        className={`p-2.5 rounded-xl border text-left font-semibold transition-all cursor-pointer flex items-center justify-between ${
                          currentCampsiteId === c.id ? 'bg-[#d8f3dc] border-[#588157] text-[#1b4332]' : 'bg-white border-stone-200 hover:border-stone-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span>{c.imageEmoji}</span>
                          <div>
                            <div className="font-bold">{c.name}</div>
                            <div className="text-[10px] text-stone-500">Nivå {c.id} · {siteGrid.cols}×{siteGrid.rows} rutor</div>
                          </div>
                        </div>
                        {currentCampsiteId === c.id && <span className="text-[10px] font-bold text-emerald-700">Aktiv</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Season & Prestige Difficulty Scaling */}
              <div className="flex flex-col gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <h3 className="font-bold text-sm text-[#1b4332] flex items-center gap-1.5">
                  <span>📈</span> Säsong & Prestige-nivå (Testa svårighetsgrad)
                </h3>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">Välj säsong:</span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[1, 2, 4, 6, 8, 10].map(s => (
                      <button
                        key={s}
                        onClick={() => setSeason(s)}
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer transition-colors ${
                          season === s ? 'bg-[#1b4332] text-white' : 'bg-white border border-stone-300 hover:bg-stone-100'
                        }`}
                      >
                        Säsong {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="bg-white p-2.5 rounded-xl border border-stone-200 flex flex-col">
                    <span className="text-stone-400 text-[10px]">Intäktsfaktor</span>
                    <span className="font-mono font-bold text-emerald-700 text-sm">{(Math.max(0.55, Math.pow(0.92, season - 1))).toFixed(2)}x</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-stone-200 flex flex-col">
                    <span className="text-stone-400 text-[10px]">Kostnadsfaktor</span>
                    <span className="font-mono font-bold text-red-600 text-sm">{(Math.min(1.8, Math.pow(1.10, season - 1))).toFixed(2)}x</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-stone-200 flex flex-col">
                    <span className="text-stone-400 text-[10px]">Kapitalkrav</span>
                    <span className="font-mono font-bold text-amber-700 text-sm">{(1 + (season - 1) * 0.25).toFixed(2)}x</span>
                  </div>
                </div>
              </div>

              {/* Section 3: Plus & Test Cheats */}
              <div className="flex flex-col gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <h3 className="font-bold text-sm text-[#1b4332] flex items-center gap-1.5">
                  <span>⚡</span> Resurser & Plus-status
                </h3>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => {
                      setIsPlusUnlocked(!isPlusUnlocked);
                      addLog(`🛡️ [Admin] Campingchefen Plus är nu ${!isPlusUnlocked ? 'AKTIVERAD' : 'AVAKTIVERAD'}`, 'success');
                    }}
                    className={`px-4 py-2 rounded-xl font-bold text-xs cursor-pointer transition-colors flex items-center gap-1.5 ${
                      isPlusUnlocked ? 'bg-amber-500 text-stone-950' : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <Crown className="w-4 h-4 fill-current" />
                    <span>Campingchefen Plus: {isPlusUnlocked ? 'PÅ (Test)' : 'AV'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setMoney(m => m + 10000);
                      addLog('🛡️ [Admin] Lade till +10 000 kr testkapital', 'success');
                      soundFX.playCash();
                    }}
                    className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold px-3.5 py-2 rounded-xl text-xs cursor-pointer shadow-xs"
                  >
                    +10 000 kr testkapital 💰
                  </button>

                  <button
                    onClick={() => {
                      setRating(r => Math.min(5.0, r + 0.5));
                      addLog('🛡️ [Admin] Höjde betyget med +0.5 ⭐', 'success');
                      soundFX.playCash();
                    }}
                    className="bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold px-3.5 py-2 rounded-xl text-xs cursor-pointer shadow-xs"
                  >
                    +0.5 ⭐ betyg ✨
                  </button>

                  <button
                    onClick={() => {
                      setShowAdminModal(false);
                      setShowThankYouModal(true);
                      soundFX.playCash();
                    }}
                    className="bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-bold px-3.5 py-2 rounded-xl text-xs cursor-pointer shadow-xs flex items-center gap-1.5"
                  >
                    <span>🎁 Visa Tackruta (Stripe-retur)</span>
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowAdminModal(false)}
              className="w-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold py-3 rounded-xl shadow transition-colors text-sm cursor-pointer"
            >
              Klar & Stäng panel
            </button>
          </div>
        </div>
      )}

      {/* Crazy Camper Universe / Ecosystem Modal */}
      {showEcosystemModal && (
        <div
          onClick={() => setShowEcosystemModal(false)}
          className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#fefae0] rounded-3xl max-w-4xl w-full p-5 sm:p-8 shadow-2xl border-4 border-[#588157] flex flex-col gap-5 max-h-[90vh] overflow-y-auto relative"
          >
            <button
              onClick={() => setShowEcosystemModal(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-stone-500 hover:text-stone-800 font-bold text-lg flex items-center justify-center shadow-xs border border-stone-200 cursor-pointer transition-colors"
              aria-label="Stäng"
            >
              ✕
            </button>

            <div className="flex flex-col gap-1.5 pr-10 border-b border-[#d4a373]/40 pb-4">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2d6a4f] bg-[#d8f3dc] px-3 py-1 rounded-full w-fit">
                <span>Crazy Camper-universumet</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#1b4332] leading-snug">
                🎪 Upptäck hela Crazy Camper-familjen – Spel & verktyg för livet på vägarna
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                Alla appar öppnas i en ny flik så att du aldrig tappar din pågående campingdag.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CRAZY_CAMPER_APPS.map((appItem, idx) => {
                const isHere = isCurrentCrazyCamperApp(appItem.id);
                const isLastOdd = idx === CRAZY_CAMPER_APPS.length - 1 && CRAZY_CAMPER_APPS.length % 2 === 1;
                return (
                  <a
                    key={appItem.id}
                    href={appItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group bg-white rounded-2xl p-4 sm:p-5 border-2 transition-all duration-200 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 ${
                      isHere
                        ? 'border-emerald-500 ring-2 ring-emerald-200/70 bg-gradient-to-br from-white to-emerald-50/40'
                        : 'border-stone-200 hover:border-[#588157]'
                    } ${isLastOdd ? 'md:col-span-2' : ''}`}
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-[#faedcd] border border-[#d4a373]/40 flex items-center justify-center text-2xl shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                            {appItem.emoji}
                          </div>
                          <div>
                            <h3 className="font-extrabold text-sm sm:text-base text-[#1b4332] group-hover:text-[#2d6a4f] transition-colors">
                              {appItem.name}
                            </h3>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${appItem.badgeColor}`}>
                                {appItem.badge}
                              </span>
                              {isHere && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-xs">
                                  ✓ Du är här
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed">
                        {appItem.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                      <span className="text-[11px] font-medium text-stone-400">
                        {appItem.url.replace('https://', '')}
                      </span>
                      <span className="bg-[#1b4332] group-hover:bg-[#2d6a4f] text-white font-bold text-xs px-3.5 py-1.5 rounded-xl shadow-xs transition-colors inline-flex items-center gap-1">
                        <span>Öppna ↗</span>
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setShowEcosystemModal(false)}
                className="w-full sm:w-auto bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold px-6 py-2.5 rounded-xl shadow-xs transition-colors text-sm cursor-pointer"
              >
                Tillbaka till campingen 🏕️
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
