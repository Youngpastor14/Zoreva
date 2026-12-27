export type FlavourId = 'classic' | 'ginger' | 'pineapple';

export interface FlavourConfig {
  id: FlavourId;
  name: string;
  shortLabel: string;
  tagline: string;
  description: string;
  notes: string[];
  serveNote: string;
  fizzLevel: string;
  heatLevel: string;
  sweetness: string;
  theme: {
    deep: string;
    surface: string;
    accent: string;
    gold: string;
    onAccent: string;
    canGlow: string;
    labelBg: string;
    labelBand: string;
    labelText: string;
    labelSub: string;
    metalTint: string;
  };
}

export const FLAVOURS: FlavourConfig[] = [
  {
    id: 'classic',
    name: 'Classic',
    shortLabel: '01',
    tagline: 'Deep ruby calyx. Proper peppery kiss.',
    description:
      'The house original. Sun-dried hibiscus steeped slow until it turns wine-dark, warmed with bruised ginger and whole cloves, then hit with fine, sharp bubbles.',
    notes: ['Sun-dried hibiscus', 'Fresh ginger root', 'Whole cloves', 'Sharp fizz'],
    serveNote: 'Crack ice-cold straight from the can or over a tall glass of cubed ice.',
    fizzLevel: 'Crisp & lively',
    heatLevel: 'Gentle warmth',
    sweetness: 'Balanced tart',
    theme: {
      deep: '#7A0E2E',
      surface: '#580921',
      accent: '#D7193F',
      gold: '#F2A93B',
      onAccent: '#FFF4E6',
      canGlow: '#D7193F',
      labelBg: '#7A0E2E',
      labelBand: '#D7193F',
      labelText: '#FFF4E6',
      labelSub: '#F2A93B',
      metalTint: '#EAE3DC',
    },
  },
  {
    id: 'ginger',
    name: 'Ginger Heat',
    shortLabel: '02',
    tagline: 'Bold root forward. Lingers at the back.',
    description:
      'Turned up for people who always ask for extra ata-ile. Pressed ginger leads every sip before tart hibiscus and toasted clove calm it down on a dry, fizzy finish.',
    notes: ['Double-pressed ginger', 'Dark hibiscus', 'Cracked clove', 'Dry sparkle'],
    serveNote: 'Built for late nights, cold tumblers, and loud playlists.',
    fizzLevel: 'High & prickly',
    heatLevel: 'Unmistakable kick',
    sweetness: 'Light & snappy',
    theme: {
      deep: '#6E280B',
      surface: '#4D1B06',
      accent: '#B8440E',
      gold: '#F2A93B',
      onAccent: '#FFF4E6',
      canGlow: '#F2A93B',
      labelBg: '#F2A93B',
      labelBand: '#7A0E2E',
      labelText: '#1A0A0F',
      labelSub: '#7A0E2E',
      metalTint: '#F2E7D8',
    },
  },
  {
    id: 'pineapple',
    name: 'Pineapple Rush',
    shortLabel: '03',
    tagline: 'Ripe golden juice. Bright hibiscus snap.',
    description:
      'Sweet market pineapple folded straight into chilled hibiscus tea. Juicy right off the lip, tart in the middle, and lifted with a clean citrus sparkle.',
    notes: ['Ripe pineapple', 'Red hibiscus', 'Touch of clove', 'Bright fizz'],
    serveNote: 'Pour beside smoky jollof, suya wraps, or Sunday afternoons outside.',
    fizzLevel: 'Bright & silky',
    heatLevel: 'Soft whisper',
    sweetness: 'Lush & sunny',
    theme: {
      deep: '#204533',
      surface: '#163124',
      accent: '#D7193F',
      gold: '#F2A93B',
      onAccent: '#FFF4E6',
      canGlow: '#F2A93B',
      labelBg: '#204533',
      labelBand: '#F2A93B',
      labelText: '#FFF4E6',
      labelSub: '#F2A93B',
      metalTint: '#EDEAE0',
    },
  },
];

export interface StoryChapter {
  index: string;
  label: string;
  title: string;
  body: string;
  detail: string;
  bg: string;
  ink: string;
  accent: string;
  imageUrl?: string;
  imageAlt?: string;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    index: '01',
    label: 'The calyx',
    title: 'Starts in the sun, deep in the north.',
    body: 'Every can begins with dried red hibiscus calyces, the leathery crimson petals you already know from market sacks and kitchen cupboards.',
    detail: 'Picked dry. Sorted by hand. Deep colour before water ever touches it.',
    bg: '#7A0E2E',
    ink: '#FFF4E6',
    accent: '#F2A93B',
    imageUrl: '/src/assets/images/ingredient_hibiscus_1798360282534.jpg',
    imageAlt: 'Sun-dried crimson hibiscus calyces piled on warm cream linen',
  },
  {
    index: '02',
    label: 'The steep',
    title: 'Slow-brewed until it turns ruby-black.',
    body: 'No shortcut powder, no painted syrup. We steep whole petals in hot water so the tart, floral bite stays front and centre.',
    detail: 'Deep hibiscus colour straight from the pot.',
    bg: '#D7193F',
    ink: '#FFF4E6',
    accent: '#FFF4E6',
    imageUrl: '/src/assets/images/moment_owambe_pour_1798360284987.jpg',
    imageAlt: 'Deep ruby steeped hibiscus drink glowing in warm sunlight inside a crystal glass over ice',
  },
  {
    index: '03',
    label: 'The spice',
    title: 'Bruised ginger, pineapple peel, whole cloves.',
    body: 'We balance the tang the Nigerian way: warm root heat, a lift of ripe pineapple, and just enough clove aroma to stop you mid-sentence.',
    detail: 'Familiar enough for your mum. Sharp enough for your fridge.',
    bg: '#F2A93B',
    ink: '#1A0A0F',
    accent: '#7A0E2E',
    imageUrl: '/src/assets/images/ingredient_ginger_1798360282941.jpg',
    imageAlt: 'Fresh organic ginger root and glistening sliced ginger coins against a deep crimson backdrop',
  },
  {
    index: '04',
    label: 'The fizz',
    title: 'Chilled hard. Locked into a crisp 330ml can.',
    body: 'We drop the temperature, carbonate tight, and seal it fast so the aroma jumps out the second the tab snaps open.',
    detail: 'Old favourite. New fizz.',
    bg: '#1A0A0F',
    ink: '#FFF4E6',
    accent: '#F2A93B',
  },
];

export interface IngredientItem {
  id: 'hibiscus' | 'ginger' | 'pineapple' | 'cloves';
  index: string;
  name: string;
  localName: string;
  role: string;
  description: string;
  accentColor: string;
  imageUrl: string;
  imageAlt: string;
}

export const INGREDIENTS: IngredientItem[] = [
  {
    id: 'hibiscus',
    index: '01',
    name: 'Hibiscus',
    localName: 'Zobo petals',
    role: 'Colour & tartness',
    description:
      'Sun-dried crimson calyces bring that unmistakable jewel-red pour and a sharp, berry-like bite that keeps every sip lively.',
    accentColor: '#D7193F',
    imageUrl: '/src/assets/images/ingredient_hibiscus_1798360282534.jpg',
    imageAlt: 'Sun-dried deep crimson hibiscus calyces piled on warm cream linen in directional sunlight',
  },
  {
    id: 'ginger',
    index: '02',
    name: 'Ginger',
    localName: 'Ata-ile · Citta',
    role: 'Warmth & kick',
    description:
      'Fresh ginger root gives ZOREVA its backbone. A clean peppery tingle that wakes up the hibiscus without taking over the whole glass.',
    accentColor: '#9E5808',
    imageUrl: '/src/assets/images/ingredient_ginger_1798360282941.jpg',
    imageAlt: 'Fresh organic ginger root and glistening sliced ginger coins on dark stone with deep crimson backdrop',
  },
  {
    id: 'pineapple',
    index: '03',
    name: 'Pineapple',
    localName: 'Sweet & golden',
    role: 'Lift & roundness',
    description:
      'Ripe pineapple softens the sharp edge of the petals with natural tropical aroma, turning a deep brew into an effortless cold drink.',
    accentColor: '#204533',
    imageUrl: '/src/assets/images/ingredient_pineapple_1798360283672.jpg',
    imageAlt: 'Ripe golden pineapple wedges with green crown leaves on warm cream stone in sunlight',
  },
  {
    id: 'cloves',
    index: '04',
    name: 'Cloves',
    localName: 'Kanafuru',
    role: 'Aroma & finish',
    description:
      'Whole flower buds steeped lightly for that unmistakable warm spice on the nose, the tiny detail that makes it taste like home.',
    accentColor: '#7A0E2E',
    imageUrl: '/src/assets/images/ingredient_cloves_1798360284479.jpg',
    imageAlt: 'Whole dried dark mahogany cloves scattered on handmade cream ceramic plate',
  },
];

export interface MomentItem {
  id: 'owambe' | 'study' | 'traffic' | 'sunday';
  title: string;
  kicker: string;
  line: string;
  bg: string;
  ink: string;
  accent: string;
  imageUrl?: string;
  imageAlt?: string;
}

export const MOMENTS: MomentItem[] = [
  {
    id: 'owambe',
    title: 'Owambe',
    kicker: 'Saturday · After the spray',
    line: 'Cold can in the left hand, lace intact, bass already rattling your chest. Zero spill, full fizz.',
    bg: '#7A0E2E',
    ink: '#FFF4E6',
    accent: '#F2A93B',
    imageUrl: '/src/assets/images/moment_owambe_pour_1798360284987.jpg',
    imageAlt: 'Crystal glass overflowing with sparkling deep ruby hibiscus zobo over ice with condensation droplets',
  },
  {
    id: 'study',
    title: 'Study night',
    kicker: '2:14 am · Desk lamp on',
    line: 'Past questions everywhere and one more chapter to go. Crack something crisp and sharp beside the laptop.',
    bg: '#1A0A0F',
    ink: '#FFF4E6',
    accent: '#D7193F',
  },
  {
    id: 'traffic',
    title: 'Lagos traffic',
    kicker: 'Third Mainland · Barely moving',
    line: 'AC humming, playlist on repeat, tail lights glowing red ahead. Turn a standstill into a proper pause.',
    bg: '#F2A93B',
    ink: '#1A0A0F',
    accent: '#7A0E2E',
  },
  {
    id: 'sunday',
    title: 'Sunday rice',
    kicker: 'Afternoon · Foil off the tray',
    line: 'Smoky jollof, golden dodo, fried plantain still crackling. The tart hibiscus sparkle cuts right through.',
    bg: '#D7193F',
    ink: '#FFF4E6',
    accent: '#FFF4E6',
    imageUrl: '/src/assets/images/moment_sunday_rice_1798360285054.jpg',
    imageAlt: 'Nigerian smoky jollof rice and caramelized fried plantain beside a chilled glass of sparkling hibiscus drink',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    id: 'what-is-it',
    question: 'So is ZOREVA just bottled zobo?',
    answer:
      'Think of it as zobo grown up and chilled down. Same hibiscus petals, ginger, pineapple, and cloves you know. Brewed properly, dialled in for balance, lightly carbonated, and sealed in a sleek 330ml can so the fizz stays sharp until you crack it.',
  },
  {
    id: 'when-launch',
    question: 'When can I actually buy a can?',
    answer:
      'We are getting our first production run ready in Nigeria right now. People on the launch list hear the exact date, city drop locations, and early tasting invites first before we hit shelves.',
  },
  {
    id: 'where-first',
    question: 'Which cities are getting it first?',
    answer:
      'Lagos leads the first drop, followed closely by Abuja, Port Harcourt, and Ibadan. Add your city in the form below. It helps us plan where to roll the cold vans next.',
  },
  {
    id: 'alcohol',
    question: 'Is there any alcohol in ZOREVA?',
    answer:
      'None at all. ZOREVA is completely non-alcoholic, built so everyone at the table, from Sunday lunch to the dance floor, can crack one cold.',
  },
  {
    id: 'how-to-serve',
    question: 'How should I drink it?',
    answer:
      'Ice-cold is non-negotiable. Give it a couple of hours in the fridge, skip shaking it (it is sparkling), and sip straight from the can or pour gently over plenty of ice with a thin slice of ginger or pineapple.',
  },
  {
    id: 'waitlist-data',
    question: 'What happens when I join this launch list?',
    answer:
      'Right now, this preview form is purely a front-end experience. It validates your details and celebrates your spot without sending or storing your personal information anywhere.',
  },
];

export const NIGERIAN_CITIES = [
  'Lagos',
  'Abuja',
  'Port Harcourt',
  'Ibadan',
  'Kano',
  'Enugu',
  'Benin City',
  'Kaduna',
  'Abeokuta',
  'Uyo',
  'Warri',
  'Owerri',
  'Jos',
  'Calabar',
];
