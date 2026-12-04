export type PageKey = 'home' | 'about' | 'programs' | 'planet' | 'donate' | 'admin';

export interface DriveItem {
  id: number;
  slug: string;
  dayNum: string;
  monthLabel: string;
  title: string;
  programType: string;
  timeAndNote: string;
  location: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  description: string;
  capacity: number;
  reservedSpots: number;
  distanceKm?: number;
}

export interface CommunityStats {
  treesPlanted: number;
  beachCleanups: number;
  plasticTonnes: number;
  volunteers: number;
  totalPledgedInr: number;
  pledgeCount: number;
}

export interface TreeSpecies {
  id: 'banyan' | 'peepal' | 'neem' | 'mango' | 'ashoka' | 'mangrove';
  name: string;
  scientificName: string;
  description: string;
  ecologicalNote: string;
}

export const IMAGES = const BASE = import.meta.env.BASE_URL || '/';

export const IMAGES = {
  communityPark: `${BASE}src/assets/images/community_park_planting_1796372798854.jpg`,
  schoolEco: `${BASE}src/assets/images/school_eco_planting_1796372799512.jpg`,
  whiteShirts: `${BASE}src/assets/images/volunteers_white_shirts_1796372798393.jpg`,
  fieldMass: `${BASE}src/assets/images/field_mass_plantation_1796372798652.jpg`,
  womenCare: `${BASE}src/assets/images/women_caring_tree_1796372799126.jpg`,
  spadesDigging: `${BASE}src/assets/images/volunteers_spades_digging_1796372799854.jpg`,
  shorelineBeach: `${BASE}assets/aistudio/images__11__238080ed.jpg`,
};
export const NATIVE_TREES: TreeSpecies[] = [
  {
    id: 'banyan',
    name: 'Banyan',
    scientificName: 'Ficus benghalensis',
    description:
      "India's national tree. Aerial roots grow into new trunks and shelter birds and bats.",
    ecologicalNote: 'Supports over 60 urban bird and pollinator species with year-round figs.',
  },
  {
    id: 'peepal',
    name: 'Peepal',
    scientificName: 'Ficus religiosa',
    description:
      'The sacred fig, with heart-shaped leaves. Its figs feed birds, bats and monkeys.',
    ecologicalNote: 'Releases oxygen through the night and cools surrounding streets by up to 3°C.',
  },
  {
    id: 'neem',
    name: 'Neem',
    scientificName: 'Azadirachta indica',
    description:
      'Fast-growing and drought-hardy, a cool and cheerful shade tree for village and city alike.',
    ecologicalNote: 'Thrives in rocky urban soils and naturally purifies air around roadsides.',
  },
  {
    id: 'mango',
    name: 'Mango',
    scientificName: 'Mangifera indica',
    description:
      'Deep-rooted orchard icon offering dense shade, seasonal fruit and fragrant spring blossoms.',
    ecologicalNote: 'Long-lived canopy anchors neighbourhood parks and campus courtyards.',
  },
  {
    id: 'ashoka',
    name: 'Ashoka',
    scientificName: 'Saraca asoca',
    description:
      'Rain-loving native evergreen celebrated for vibrant orange-red flower clusters and lush foliage.',
    ecologicalNote: 'Draws sunbirds and butterflies while stabilizing moist urban soil.',
  },
  {
    id: 'mangrove',
    name: 'Mangrove',
    scientificName: 'Rhizophora',
    description:
      'Coastal guardian with arched stilt roots that anchor mudflats and shelter juvenile marine life.',
    ecologicalNote: 'Absorbs up to 4x more carbon per hectare than inland tropical forests.',
  },
];

export const PROGRAMS = [
  {
    kicker: 'PLANT',
    title: 'Urban Canopy',
    description:
      'Dense native mini-forests in vacant city plots, planted with residents and cared for for three years.',
    driveSlug: 'urban-tree-plantation-dec-13',
  },
  {
    kicker: 'CLEAN',
    title: 'Shoreline Guardians',
    description:
      'Weekend beach clean-ups with waste audits, so we find the source of the plastic, not just the symptom.',
    driveSlug: 'beach-clean-up-dec-12',
  },
  {
    kicker: 'TEACH',
    title: 'Green Schools',
    description:
      'Eco-clubs, school plantations and hands-on lessons that turn children into lifelong caretakers of their city.',
    driveSlug: 'school-eco-club-day-dec-19',
  },
] as const;

export const HOW_WE_WORK = [
  {
    step: '1 · LISTEN',
    title: 'Start with the neighbourhood',
    description:
      'We ask residents, schools and fishing communities what their place needs before we pick up a spade.',
  },
  {
    step: '2 · ACT',
    title: 'Volunteers do the work',
    description:
      'Planting, clearing and teaching happen side by side, with all equipment provided.',
  },
  {
    step: '3 · STAY',
    title: 'Care and report back',
    description:
      'We tend each sapling, weigh each haul of waste and share what we learn.',
  },
] as const;

export const PLANET_FACTS = [
  "Forests cover roughly 31% of the world's land.",
  'Street trees cool neighbourhoods with shade and moisture.',
  'Mangroves and coastal plants shield shorelines from storms and erosion.',
  'Trees store carbon, clean the air and shelter wildlife.',
] as const;
