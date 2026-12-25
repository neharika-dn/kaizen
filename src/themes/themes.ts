import type { MotivationalStyle, ThemeCategory, ThemeId } from '../types/kaizen';

export type ThemeCardTreatment =
  | 'minimal'
  | 'royal'
  | 'noir-gold'
  | 'editorial-bold'
  | 'scrapbook'
  | 'bakery'
  | 'botanical'
  | 'celestial'
  | 'heritage'
  | 'chrome'
  | 'oceanic'
  | 'picnic'
  | 'academia'
  | 'sunny'
  | 'neon'
  | 'architectural'
  | 'magazine'
  | 'telemetry'
  | 'zen'
  | 'dream'
  | 'coquette';

export interface ThemeDefinition {
  id: ThemeId;
  number: string;
  category: ThemeCategory;
  name: string;
  tagline: string;
  description: string;
  isDark: boolean;
  palette: [string, string, string, string, string];
  fontDisplay: string;
  fontBody: string;
  fontAccent?: string;
  cardTreatment: ThemeCardTreatment;
  completionGlyphs: string[];
  completionEffectLabel: string;
  loaderLabel: string;
  badgeStyleLabel: string;
  ambiences: Array<{ id: string; name: string; description: string }>;
  completionMessages: Record<MotivationalStyle, string[]>;
}

export const THEME_CATEGORIES: Array<{
  id: ThemeCategory;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'lifestyle',
    title: 'Category A · Lifestyle & Personality',
    subtitle: 'Expressive worlds shaped around mood, glamour, luxury, and charm.',
  },
  {
    id: 'aesthetic',
    title: 'Category B · Distinctive Aesthetics',
    subtitle: 'Iconic cultural aesthetics from Old Money and Dark Academia to Y2K & Cyberpunk.',
  },
  {
    id: 'original',
    title: 'Category C · Original KaiZen Collection',
    subtitle: 'Our signature editorial, tech, zen, dreamy, and scrapbook sanctuaries.',
  },
];

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  // =========================================================================
  // CATEGORY A: LIFESTYLE AND PERSONALITY THEMES (01-08)
  // =========================================================================
  'beige-luxury': {
    id: 'beige-luxury',
    number: '01',
    category: 'lifestyle',
    name: 'Beige Luxury',
    tagline: 'Minimalist Pinterest-inspired quiet luxury',
    description:
      'Warm beige, ivory, taupe, champagne and chocolate tones with refined borders and tranquil whitespace.',
    isDark: false,
    palette: ['#F5EFE6', '#FBF8F3', '#8F8174', '#D8C3A5', '#3D2E27'],
    fontDisplay: '"Cormorant Garamond", Georgia, serif',
    fontBody: '"Inter", system-ui, sans-serif',
    cardTreatment: 'minimal',
    completionGlyphs: ['✦', '•', '✧'],
    completionEffectLabel: 'Champagne sparkle',
    loaderLabel: 'Arranging your quiet-luxury workspace...',
    badgeStyleLabel: 'Champagne Crest',
    ambiences: [
      { id: 'linen-suite', name: 'Linen Morning Suite', description: 'Warm cashmere & soft ivory stillness' },
      { id: 'travertine-calm', name: 'Travertine Lounge', description: 'Muted taupe focus with clean borders' },
    ],
    completionMessages: {
      gentle: ['Effortlessly refined — one more detail complete.', 'Calm progress in champagne poise.'],
      energetic: ['Graceful momentum! Keep that quiet-luxury streak going!', 'So polished — another task done!'],
      poetic: ['Soft ivory light on a well-ordered afternoon.', 'Simplicity is the highest luxury.'],
      minimal: ['Complete.', 'Refined.'],
    },
  },
  'princess-diaries': {
    id: 'princess-diaries',
    number: '02',
    category: 'lifestyle',
    name: 'Princess Diaries',
    tagline: 'Romantic royal elegance, tiaras & pearls',
    description:
      'Blush pink, pearl white, rose gold, champagne and soft lavender adorned with crowns, ribbons and royal sparkle.',
    isDark: false,
    palette: ['#FBE8EE', '#FFFDFD', '#C98B8E', '#EED7C5', '#DCCEF6'],
    fontDisplay: '"Playfair Display", Georgia, serif',
    fontBody: '"Quicksand", system-ui, sans-serif',
    fontAccent: '"Caveat", cursive',
    cardTreatment: 'royal',
    completionGlyphs: ['♛', '✦', '♡'],
    completionEffectLabel: 'Pink & gold royal sparkle',
    loaderLabel: 'Polishing your royal planner...',
    badgeStyleLabel: 'Royal Tiara Seal',
    ambiences: [
      { id: 'palace-conservatory', name: 'Palace Conservatory', description: 'Pearl light & soft blush ribbons' },
      { id: 'starlight-balcony', name: 'Starlit Balcony', description: 'Champagne & lavender twilight calm' },
    ],
    completionMessages: {
      gentle: ['Royally handled, Your Highness.', 'A delicate pearl added to your crown today.'],
      energetic: ['Crown status! Look at you ruling your schedule!', 'Royal win unlocked — sparkle on!'],
      poetic: ['Signed in rose gold under palace chandeliers.', 'Graceful steps make a sovereign day.'],
      minimal: ['Crowned.', 'Completed.'],
    },
  },
  'dark-mafia': {
    id: 'dark-mafia',
    number: '03',
    category: 'lifestyle',
    name: 'Dark Mafia',
    tagline: 'Mysterious, cinematic dark luxury',
    description:
      'Obsidian black, deep burgundy, espresso, antique gold and charcoal with dramatic serif poise and gold filigree.',
    isDark: true,
    palette: ['#0A0809', '#5C1624', '#1B1214', '#D4AF37', '#242022'],
    fontDisplay: '"Cinzel", Georgia, serif',
    fontBody: '"Plus Jakarta Sans", system-ui, sans-serif',
    cardTreatment: 'noir-gold',
    completionGlyphs: ['◆', '✦', '❖'],
    completionEffectLabel: 'Antique gold flash',
    loaderLabel: 'Unlocking the obsidian vault...',
    badgeStyleLabel: 'Gold Signet',
    ambiences: [
      { id: 'velvet-study', name: 'Velvet Study', description: 'Midnight espresso & antique gold candlelight' },
      { id: 'burgundy-parlor', name: 'Burgundy Parlor', description: 'Sharp focus in deep noir contrast' },
    ],
    completionMessages: {
      gentle: ['Handled quietly. Precision speaks.', 'Another move executed cleanly.'],
      energetic: ['Unstoppable power play — objective cleared!', 'Masterclass execution. Next target ready.'],
      poetic: ['Gold etched on obsidian — silence and certainty.', 'Every empire is built one deliberate hour at a time.'],
      minimal: ['Executed.', 'Settled.'],
    },
  },
  'diva-mode': {
    id: 'diva-mode',
    number: '04',
    category: 'lifestyle',
    name: 'Diva Mode',
    tagline: 'Bold, glamorous & unapologetically iconic',
    description:
      'Hot pink, cherry red, jet black, metallic silver and champagne in high-fashion editorial statement cards.',
    isDark: true,
    palette: ['#FF2E8B', '#C81E4A', '#110A10', '#E2E8F0', '#F3DFC1'],
    fontDisplay: '"Bodoni Moda", Georgia, serif',
    fontBody: '"Space Grotesk", system-ui, sans-serif',
    cardTreatment: 'editorial-bold',
    completionGlyphs: ['★', '✦', '♦'],
    completionEffectLabel: 'Glamorous spotlight flash',
    loaderLabel: 'Cueing runway lights...',
    badgeStyleLabel: 'Runway Star',
    ambiences: [
      { id: 'backstage-glam', name: 'Backstage Vanity', description: 'Jet black contrast & electric magenta glow' },
      { id: 'front-row', name: 'Front Row Spotlight', description: 'Metallic silver focus for star sprints' },
    ],
    completionMessages: {
      gentle: ['Icon behaviour — smoothly checked off.', 'Effortless glamour in every step.'],
      energetic: ['SERVED AND DELIVERED! Main character energy!', 'That was iconic — keep slaying your list!'],
      poetic: ['Spotlight sharp, heels click, another goal claimed.', 'Bold lines on midnight satin.'],
      minimal: ['Iconic.', 'Slayed.'],
    },
  },
  'sassy-unbothered': {
    id: 'sassy-unbothered',
    number: '05',
    category: 'lifestyle',
    name: 'Sassy & Unbothered',
    tagline: 'Playful, cheeky & sticker-packed confidence',
    description:
      'Bubblegum pink, crisp white, cherry red and soft lilac with scrapbook sticker badges and witty energy.',
    isDark: false,
    palette: ['#FF85B3', '#E11D48', '#FFFFFF', '#EAD8FF', '#9F1239'],
    fontDisplay: '"Syne", system-ui, sans-serif',
    fontBody: '"Quicksand", system-ui, sans-serif',
    fontAccent: '"Caveat", cursive',
    cardTreatment: 'scrapbook',
    completionGlyphs: ['★', '♥', '⚡'],
    completionEffectLabel: 'Playful sticker pop',
    loaderLabel: 'Sticking cute reminders everywhere...',
    badgeStyleLabel: 'Cheeky Sticker',
    ambiences: [
      { id: 'iced-latte-desk', name: 'Iced Coffee Desk', description: 'Bubblegum bright & zero stress' },
      { id: 'lilac-mood', name: 'Unbothered Lilac', description: 'Playful pastel energy for easy flow' },
    ],
    completionMessages: {
      gentle: ['Look at you being effortlessly on top of things.', 'Consider it handled. Obviously.'],
      energetic: ['Boom! Too cool to procrastinate!', 'Zero stress, 100% progress — iconic!'],
      poetic: ['Checked off with a wink and a cherry sticker.', 'Busy? Yes. Bothered? Never.'],
      minimal: ['Handled.', 'Next!'],
    },
  },
  'sweet-treats': {
    id: 'sweet-treats',
    number: '06',
    category: 'lifestyle',
    name: 'Sweet Treats',
    tagline: 'Charming patisserie, matcha & pastel café',
    description:
      'Strawberry pink, butter yellow, matcha green, warm cream and soft peach inspired by cozy artisan bakeries.',
    isDark: false,
    palette: ['#F9A8B8', '#FDE68A', '#8FB996', '#FFFBEB', '#FDBA74'],
    fontDisplay: '"Fraunces", Georgia, serif',
    fontBody: '"Nunito Sans", system-ui, sans-serif',
    fontAccent: '"Caveat", cursive',
    cardTreatment: 'bakery',
    completionGlyphs: ['🍓', '✿', '★'],
    completionEffectLabel: 'Sweet patisserie confetti',
    loaderLabel: 'Whisking matcha & warming croissants...',
    badgeStyleLabel: 'Bakery Stamp',
    ambiences: [
      { id: 'matcha-corner', name: 'Matcha Corner', description: 'Creamy vanilla & sage-matcha calm' },
      { id: 'morning-patisserie', name: 'Morning Patisserie', description: 'Warm butter-yellow bakery glow' },
    ],
    completionMessages: {
      gentle: ['Sweet little victory — treat yourself to a breath.', 'Freshly baked progress!'],
      energetic: ['Chef’s kiss! Another task frosted to perfection!', 'So sweet — you’re on a roll!'],
      poetic: ['Warm cream, matcha steam, and a task ticked clean.', 'Small wins taste the sweetest.'],
      minimal: ['Sweet!', 'Baked & done.'],
    },
  },
  'secret-garden': {
    id: 'secret-garden',
    number: '07',
    category: 'lifestyle',
    name: 'Secret Garden',
    tagline: 'Botanical, romantic & vintage',
    description:
      'Pressed-paper cream, sage green, olive foliage, dusty pink blooms and heritage serif typography.',
    isDark: false,
    palette: ['#FAF6EE', '#6B8E6E', '#4A5D46', '#D99B9B', '#5C4B43'],
    fontDisplay: '"Cormorant Garamond", Georgia, serif',
    fontBody: '"Nunito Sans", system-ui, sans-serif',
    cardTreatment: 'botanical',
    completionGlyphs: ['✿', '❀', '❦'],
    completionEffectLabel: 'Delicate floral bloom',
    loaderLabel: 'Tending your morning greenhouse...',
    badgeStyleLabel: 'Botanical Seal',
    ambiences: [
      { id: 'morning-conservatory', name: 'Morning Conservatory', description: 'Soft sunlit cream & sage ivy stillness' },
      { id: 'rose-arbor', name: 'Rose Arbor Dusk', description: 'Warm dusty-rose calm for gentle focus' },
    ],
    completionMessages: {
      gentle: ['One more seed tended in your garden.', 'A quiet bloom for your afternoon.'],
      energetic: ['Look at your garden thriving today!', 'Another leaf unfurled — you are flourishing!'],
      poetic: ['Pressed between pages of sage and sun, a task blooms.', 'Ivy climbs steadily; so does your craft.'],
      minimal: ['Tended.', 'Completed.'],
    },
  },
  'enchanted-realm': {
    id: 'enchanted-realm',
    number: '08',
    category: 'lifestyle',
    name: 'Enchanted Realm',
    tagline: 'Magical, celestial & arcane fantasy',
    description:
      'Midnight violet skies, deep purple, silver, lavender and celestial blue with starlight and moon motifs.',
    isDark: true,
    palette: ['#120B24', '#1E1338', '#E2E8F0', '#C4B5FD', '#7DD3FC'],
    fontDisplay: '"Cinzel", Georgia, serif',
    fontBody: '"Plus Jakarta Sans", system-ui, sans-serif',
    cardTreatment: 'celestial',
    completionGlyphs: ['✦', '✧', '☾'],
    completionEffectLabel: 'Magical arcane sparkle',
    loaderLabel: 'Aligning celestial constellations...',
    badgeStyleLabel: 'Arcane Crest',
    ambiences: [
      { id: 'starlight-observatory', name: 'Starlight Observatory', description: 'Midnight violet aura with drifting constellations' },
      { id: 'moonlit-library', name: 'Moonlit Archive', description: 'Quiet celestial blue hush for deep study' },
    ],
    completionMessages: {
      gentle: ['Starlight settles gently on your progress.', 'Another constellation traced in your sky.'],
      energetic: ['Magic in motion — another quest conquered!', 'Sparkles unlocked! Keep that momentum glowing!'],
      poetic: ['By moon and silver thread, one more vow fulfilled.', 'A quiet lantern lit in the midnight realm.'],
      minimal: ['Quest complete.', 'Progress recorded.'],
    },
  },

  // =========================================================================
  // CATEGORY B: DISTINCTIVE AESTHETIC THEMES (09-16)
  // =========================================================================
  'old-money': {
    id: 'old-money',
    number: '09',
    category: 'aesthetic',
    name: 'Old Money',
    tagline: 'Heritage stationery & understated sophistication',
    description:
      'Espresso, warm ivory, Oxford navy, dark chocolate and antique gold with classic double-rule borders.',
    isDark: false,
    palette: ['#261C17', '#F8F4EC', '#1D2D44', '#3B2820', '#BFA065'],
    fontDisplay: '"Cormorant Garamond", Georgia, serif',
    fontBody: '"DM Sans", system-ui, sans-serif',
    cardTreatment: 'heritage',
    completionGlyphs: ['❖', '✓', '✦'],
    completionEffectLabel: 'Classic heritage stamp',
    loaderLabel: 'Preparing your leather-bound ledger...',
    badgeStyleLabel: 'Heritage Crest',
    ambiences: [
      { id: 'oak-library', name: 'Oak Library', description: 'Cream stationery & deep Oxford navy poise' },
      { id: 'coastal-estate', name: 'Coastal Estate', description: 'Crisp linen & antique brass stillness' },
    ],
    completionMessages: {
      gentle: ['Inscribed neatly in today’s ledger.', 'Quiet competence, timeless results.'],
      energetic: ['Splendid discipline — another milestone secured!', 'Exemplary pace today.'],
      poetic: ['Fountain ink dries steady on heavy ivory stock.', 'Heritage is built in ordinary hours.'],
      minimal: ['Noted.', 'Accomplished.'],
    },
  },
  'y2k-pop': {
    id: 'y2k-pop',
    number: '10',
    category: 'aesthetic',
    name: 'Y2K Pop',
    tagline: 'Retro-futuristic 2000s chrome & glossy pop',
    description:
      'Metallic silver, baby pink, electric blue, lavender and glossy chrome with retro digital bevels.',
    isDark: false,
    palette: ['#D8DEE9', '#FFB6D9', '#2563EB', '#C084FC', '#F8FAFC'],
    fontDisplay: '"Space Grotesk", system-ui, sans-serif',
    fontBody: '"DM Sans", system-ui, sans-serif',
    fontAccent: '"JetBrains Mono", monospace',
    cardTreatment: 'chrome',
    completionGlyphs: ['★', '✧', '◈'],
    completionEffectLabel: 'Chrome digital burst',
    loaderLabel: 'Booting KaizenOS // 2000...',
    badgeStyleLabel: 'Chrome Disc',
    ambiences: [
      { id: 'cyber-bubble', name: 'Cyber Bubblegum', description: 'Glossy silver & baby-pink nostalgia' },
      { id: 'electric-cd', name: 'Iridescent CD-ROM', description: 'Electric blue & lavender chrome sheen' },
    ],
    completionMessages: {
      gentle: ['File saved! Looking super glossy.', 'Smooth upload — onto the next track.'],
      energetic: ['TOTAL Y2K WIN! Level up complete!!', '2000s icon energy — you crushed it!'],
      poetic: ['Iridescent pixels shimmer across your desktop.', 'Starlight trapped in silver chrome.'],
      minimal: ['SAVED // OK', 'DONE!'],
    },
  },
  'mermaidcore': {
    id: 'mermaidcore',
    number: '11',
    category: 'aesthetic',
    name: 'Mermaidcore',
    tagline: 'Dreamy iridescent ocean, pearls & seafoam',
    description:
      'Aquamarine, pearl white, seafoam, deep ocean blue and iridescent lavender with fluid shell contours.',
    isDark: false,
    palette: ['#5EEAD4', '#F4FBFC', '#A7F3D0', '#0E7490', '#D8B4FE'],
    fontDisplay: '"Quicksand", system-ui, sans-serif',
    fontBody: '"DM Sans", system-ui, sans-serif',
    cardTreatment: 'oceanic',
    completionGlyphs: ['🐚', '✦', '◌'],
    completionEffectLabel: 'Pearl & tide ripple',
    loaderLabel: 'Gathering pearls from the tide...',
    badgeStyleLabel: 'Pearl Shell',
    ambiences: [
      { id: 'pearl-lagoon', name: 'Pearl Lagoon', description: 'Translucent seafoam & soft lavender shimmer' },
      { id: 'coral-cove', name: 'Coral Tidepool', description: 'Deep ocean teal clarity for long focus' },
    ],
    completionMessages: {
      gentle: ['Another pearl nestled in your shell.', 'Gentle tides carry you forward.'],
      energetic: ['Making waves! Look at that ocean flow!', 'Iridescent win — keep swimming!'],
      poetic: ['Seafoam whispers across sunlit mother-of-pearl.', 'Like tides, steady rhythm moves mountains.'],
      minimal: ['Flowing.', 'Complete.'],
    },
  },
  'strawberry-girl': {
    id: 'strawberry-girl',
    number: '12',
    category: 'aesthetic',
    name: 'Strawberry Girl',
    tagline: 'Fresh picnic aesthetic, berries & sweet blossoms',
    description:
      'Strawberry red, soft pink, warm cream and leafy green with charming handwritten accents.',
    isDark: false,
    palette: ['#E63946', '#FFD6DF', '#FFF8F0', '#84A98C', '#FFFFFF'],
    fontDisplay: '"Instrument Serif", Georgia, serif',
    fontBody: '"Nunito Sans", system-ui, sans-serif',
    fontAccent: '"Caveat", cursive',
    cardTreatment: 'picnic',
    completionGlyphs: ['🍓', '✿', '♡'],
    completionEffectLabel: 'Strawberry blossom pop',
    loaderLabel: 'Spreading the picnic blanket...',
    badgeStyleLabel: 'Berry Patch',
    ambiences: [
      { id: 'summer-orchard', name: 'Summer Orchard', description: 'Warm cream & strawberry-red freshness' },
      { id: 'garden-picnic', name: 'Meadow Picnic', description: 'Soft pink gingham & leafy sage calm' },
    ],
    completionMessages: {
      gentle: ['Fresh as summer morning — well done!', 'One sweet berry picked for today.'],
      energetic: ['Berry unstoppable! Look at you go!', 'So fresh, so productive!'],
      poetic: ['Sun-warmed strawberries on a cream linen cloth.', 'Every small task ripens the day.'],
      minimal: ['Picked!', 'Done.'],
    },
  },
  'dark-academia': {
    id: 'dark-academia',
    number: '13',
    category: 'aesthetic',
    name: 'Dark Academia',
    tagline: 'Scholarly vintage libraries, ink & parchment',
    description:
      'Chocolate brown, deep burgundy, aged parchment, forest green and antique gold for timeless deep study.',
    isDark: true,
    palette: ['#231915', '#6E2535', '#EADBC8', '#2F4F3E', '#C5A059'],
    fontDisplay: '"Playfair Display", Georgia, serif',
    fontBody: '"Inter", system-ui, sans-serif',
    fontAccent: '"Cormorant Garamond", Georgia, serif',
    cardTreatment: 'academia',
    completionGlyphs: ['✒', '❖', '✦'],
    completionEffectLabel: 'Vintage ink-stamp',
    loaderLabel: 'Turning parchment folios...',
    badgeStyleLabel: 'Wax Folio Seal',
    ambiences: [
      { id: 'rainy-reading-room', name: 'Rainy Reading Room', description: 'Espresso mahogany & antique brass lamp' },
      { id: 'botanical-archive', name: 'Archive Annex', description: 'Deep forest green & parchment stillness' },
    ],
    completionMessages: {
      gentle: ['Another chapter studied and sealed.', 'Thoughtful diligence leaves a lasting mark.'],
      energetic: ['Scholar’s triumph! Brilliant focus today!', 'Dean’s list energy — keep turning pages!'],
      poetic: ['Candlelight flickers over ink-annotated margins.', 'Knowledge compounds in quiet libraries.'],
      minimal: ['Inscribed.', 'Archived.'],
    },
  },
  'sunshine-club': {
    id: 'sunshine-club',
    number: '14',
    category: 'aesthetic',
    name: 'Sunshine Club',
    tagline: 'Bright coastal mornings, citrus & golden rays',
    description:
      'Butter yellow, warm tangerine orange, sky blue, warm white and coral for uplifting daily energy.',
    isDark: false,
    palette: ['#FDE047', '#FB923C', '#38BDF8', '#FFFDF7', '#FB7185'],
    fontDisplay: '"Quicksand", system-ui, sans-serif',
    fontBody: '"Plus Jakarta Sans", system-ui, sans-serif',
    cardTreatment: 'sunny',
    completionGlyphs: ['☀', '✦', '★'],
    completionEffectLabel: 'Sunny golden burst',
    loaderLabel: 'Catching morning sunbeams...',
    badgeStyleLabel: 'Sunbeam Badge',
    ambiences: [
      { id: 'coastal-morning', name: 'Coastal Morning', description: 'Sky blue breeze & warm golden sand' },
      { id: 'citrus-terrace', name: 'Citrus Terrace', description: 'Cheerful butter-yellow daylight' },
    ],
    completionMessages: {
      gentle: ['A little ray of sunshine checked off!', 'Brighter afternoon ahead.'],
      energetic: ['Pure sunshine energy! You’re glowing today!', 'Golden streak! Keep shining!'],
      poetic: ['Salt air, citrus light, and an open horizon.', 'Every finished step warms the day.'],
      minimal: ['Sunny!', 'Done.'],
    },
  },
  'cyberpunk': {
    id: 'cyberpunk',
    number: '15',
    category: 'aesthetic',
    name: 'Cyberpunk',
    tagline: 'High-voltage neon, magenta & midnight sci-fi',
    description:
      'Neon purple, electric cyan, pitch black, vivid magenta and dark graphite with luminous sci-fi HUD framing.',
    isDark: true,
    palette: ['#A855F7', '#00F0FF', '#05050A', '#EC4899', '#161622'],
    fontDisplay: '"Orbitron", system-ui, sans-serif',
    fontBody: '"Space Grotesk", system-ui, sans-serif',
    fontAccent: '"JetBrains Mono", monospace',
    cardTreatment: 'neon',
    completionGlyphs: ['⚡', '◈', '✦'],
    completionEffectLabel: 'Neon voltage surge',
    loaderLabel: 'Charging neural neon deck...',
    badgeStyleLabel: 'Neon Core',
    ambiences: [
      { id: 'night-city-rain', name: 'Night District', description: 'Magenta & cyan neon reflections on dark glass' },
      { id: 'synth-deck', name: 'Synth Overdrive', description: 'High-contrast ultraviolet telemetry' },
    ],
    completionMessages: {
      gentle: ['Signal locked. Neon deck steady.', 'Mission objective synced.'],
      energetic: ['OVERDRIVE! Neon streak engaged!', 'Cyber-sprint cleared at lightspeed!'],
      poetic: ['Electric rain flashes against midnight chrome.', 'One pulse closer to tomorrow.'],
      minimal: ['LINKED.', 'CLEARED.'],
    },
  },
  'minimalist-monochrome': {
    id: 'minimalist-monochrome',
    number: '16',
    category: 'aesthetic',
    name: 'Minimalist Monochrome',
    tagline: 'Architectural Swiss grid & sharp high contrast',
    description:
      'Pure black, crisp white, slate grey, charcoal and silver with geometric discipline and zero visual noise.',
    isDark: false,
    palette: ['#0A0A0A', '#FFFFFF', '#737373', '#262626', '#E5E5E5'],
    fontDisplay: '"Syne", system-ui, sans-serif',
    fontBody: '"Inter", system-ui, sans-serif',
    fontAccent: '"JetBrains Mono", monospace',
    cardTreatment: 'architectural',
    completionGlyphs: ['■', '✓', '—'],
    completionEffectLabel: 'Minimal crisp checkmark',
    loaderLabel: 'Aligning architectural grid...',
    badgeStyleLabel: 'Monolith Mark',
    ambiences: [
      { id: 'gallery-white', name: 'Gallery White', description: 'Stark contrast & razor-clean lines' },
      { id: 'concrete-studio', name: 'Concrete Studio', description: 'Restrained silver-grey clarity' },
    ],
    completionMessages: {
      gentle: ['Cleanly completed.', 'One less item in motion.'],
      energetic: ['Sharp execution. Zero friction.', 'High velocity — clean slate ahead!'],
      poetic: ['Form follows intention.', 'Black ink on open white space.'],
      minimal: ['Done.', '01 // Complete.'],
    },
  },

  // =========================================================================
  // CATEGORY C: ORIGINAL KAIZEN COLLECTION (17-21)
  // =========================================================================
  'editorial-studio': {
    id: 'editorial-studio',
    number: '17',
    category: 'original',
    name: 'Editorial Studio',
    tagline: 'Magazine spreads, mood boards & literary craft',
    description:
      'Warm ivory spreads, champagne accents and chocolate ink mastheads styled like an independent print magazine.',
    isDark: false,
    palette: ['#FAF8F5', '#EFEAE2', '#8C7F70', '#D6C29F', '#2C221E'],
    fontDisplay: '"Playfair Display", Georgia, serif',
    fontBody: '"Inter", system-ui, sans-serif',
    cardTreatment: 'magazine',
    completionGlyphs: ['¶', '✦', '✓'],
    completionEffectLabel: 'Editorial ink flourish',
    loaderLabel: 'Typesetting your daily edition...',
    badgeStyleLabel: 'Atelier Monogram',
    ambiences: [
      { id: 'atelier-desk', name: 'Atelier Desk', description: 'Warm ivory paper and sharp editorial focus' },
      { id: 'gallery-quiet', name: 'Gallery Quiet', description: 'Champagne-lit calm with zero distractions' },
    ],
    completionMessages: {
      gentle: ['One more detail refined in today’s edition.', 'Thoughtfully checked off your spread.'],
      energetic: ['Pure clarity — another headline item shipped!', 'Look at you curating an unstoppable day.'],
      poetic: ['Ink dries clean on a page well lived.', 'Quiet mastery, line by deliberate line.'],
      minimal: ['Done.', 'Archived for today.'],
    },
  },
  'cyber-grid': {
    id: 'cyber-grid',
    number: '18',
    category: 'original',
    name: 'Cyber Grid',
    tagline: 'Modern precision telemetry & holographic interface',
    description:
      'Graphite panels, cool silver, electric cyan hairlines and subtle violet accents built for modern technical clarity.',
    isDark: true,
    palette: ['#0B0E14', '#06080C', '#00E5FF', '#8B5CF6', '#CBD5E1'],
    fontDisplay: '"Space Grotesk", system-ui, sans-serif',
    fontBody: '"Inter", system-ui, sans-serif',
    fontAccent: '"JetBrains Mono", monospace',
    cardTreatment: 'telemetry',
    completionGlyphs: ['◈', '✦', '▸'],
    completionEffectLabel: 'Digital telemetry ping',
    loaderLabel: 'Synchronising telemetry workspace...',
    badgeStyleLabel: 'Hologram Token',
    ambiences: [
      { id: 'orbital-console', name: 'Orbital Console', description: 'Electric cyan gridlock & deep-space graphite' },
      { id: 'violet-uplink', name: 'Violet Uplink', description: 'Low-glare telemetry mode for late sprints' },
    ],
    completionMessages: {
      gentle: ['Node verified. Clean execution.', 'System state updated smoothly.'],
      energetic: ['Throughput spike! Task module cleared!', 'Precision hit — next vector ready!'],
      poetic: ['Signal crisp across the midnight matrix.', 'Another pulse locked into clean orbit.'],
      minimal: ['ACK // Complete.', 'Executed.'],
    },
  },
  'zen-sanctuary': {
    id: 'zen-sanctuary',
    number: '19',
    category: 'original',
    name: 'Zen Sanctuary',
    tagline: 'Peaceful Japanese-inspired minimalism',
    description:
      'Stone ivory, moss green, warm tatami beige and unhurried whitespace designed for calm presence.',
    isDark: false,
    palette: ['#F7F5F0', '#EAE5DA', '#5B6E58', '#7A7D78', '#4A4238'],
    fontDisplay: '"Shippori Mincho", Georgia, serif',
    fontBody: '"Plus Jakarta Sans", system-ui, sans-serif',
    cardTreatment: 'zen',
    completionGlyphs: ['◯', '•', '〰'],
    completionEffectLabel: 'Calm water ripple',
    loaderLabel: 'Preparing a calm space...',
    badgeStyleLabel: 'Stone Stamp',
    ambiences: [
      { id: 'moss-courtyard', name: 'Moss Courtyard', description: 'Still stone & soft rain-washed moss' },
      { id: 'tea-pavilion', name: 'Tea Pavilion', description: 'Warm tatami hush for steady breathing' },
    ],
    completionMessages: {
      gentle: ['One more thing off your mind.', 'A pebble placed gently in the garden.'],
      energetic: ['Steady rhythm, effortless flow!', 'Calm strength in every finished step.'],
      poetic: ['Ripples fade; stillness remains.', 'Small steps, unhurried, shape the mountain.'],
      minimal: ['Complete.', 'At rest.'],
    },
  },
  'dreamscape': {
    id: 'dreamscape',
    number: '20',
    category: 'original',
    name: 'Dreamscape',
    tagline: 'Dreamy, pastel & weightless cloudscape',
    description:
      'Pearl clouds, lavender mist, powder blue skies and blush highlights with gentle floating motion.',
    isDark: false,
    palette: ['#FCF9FF', '#E9D8FD', '#CBE7FF', '#FFD6E8', '#B794F4'],
    fontDisplay: '"Quicksand", system-ui, sans-serif',
    fontBody: '"DM Sans", system-ui, sans-serif',
    cardTreatment: 'dream',
    completionGlyphs: ['★', '☁', '✦'],
    completionEffectLabel: 'Floating starlight',
    loaderLabel: 'Drifting through pastel clouds...',
    badgeStyleLabel: 'Starlight Charm',
    ambiences: [
      { id: 'cloud-horizon', name: 'Cloud Horizon', description: 'Powder blue & lavender cloudscape' },
      { id: 'aurora-mist', name: 'Aurora Mist', description: 'Blush starlight haze for creative flow' },
    ],
    completionMessages: {
      gentle: ['Another little win floating into place.', 'Lighter skies ahead — well done.'],
      energetic: ['Starlight burst! You’re gliding through today!', 'Dream big, check off bigger!'],
      poetic: ['A soft star tucked inside a pastel cloud.', 'Weightless progress across morning mist.'],
      minimal: ['Cleared.', 'Floating ahead.'],
    },
  },
  'coquette-diary': {
    id: 'coquette-diary',
    number: '21',
    category: 'original',
    name: 'Coquette Diary',
    tagline: 'Romantic, ribbon-tied & scrapbook sweet',
    description:
      'Pearl stationery, blush bows, rose-gold ink, handwritten diary accents and keepsake sticker cards.',
    isDark: false,
    palette: ['#FFFDFB', '#FDE2E8', '#F9C5D1', '#FDF4F5', '#C98A8B'],
    fontDisplay: '"Instrument Serif", Georgia, serif',
    fontBody: '"Quicksand", system-ui, sans-serif',
    fontAccent: '"Caveat", cursive',
    cardTreatment: 'coquette',
    completionGlyphs: ['୨ৎ', '♡', '✦'],
    completionEffectLabel: 'Silk ribbon & bow sparkle',
    loaderLabel: 'Tying silk ribbons on your diary...',
    badgeStyleLabel: 'Keepsake Sticker',
    ambiences: [
      { id: 'vanity-desk', name: 'Pearl Stationery Desk', description: 'Blush silk ribbons & handwritten calm' },
      { id: 'rose-tea', name: 'Rose Tea Afternoon', description: 'Powder-pink warmth for gentle focus' },
    ],
    completionMessages: {
      gentle: ['That deserves a little celebration.', 'Tied up neatly with a blush bow.'],
      energetic: ['Look at you getting things done, angel!', 'So cute, so productive — another sticker earned!'],
      poetic: ['Pressed like a love note in your favourite diary.', 'Pearl by pearl, your day shines softly.'],
      minimal: ['Ticked.', 'Keepsake saved.'],
    },
  },
};

export const THEME_LIST: ThemeDefinition[] = Object.values(THEMES);

export function pickMotivationalMessage(
  themeId: ThemeId,
  style: MotivationalStyle,
  seed = 0
): string {
  const theme = THEMES[themeId] ?? THEMES['editorial-studio'];
  const list = theme.completionMessages[style] ?? theme.completionMessages.gentle;
  return list[Math.abs(seed) % list.length];
}
