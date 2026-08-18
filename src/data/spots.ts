export type Spot = {
  name: string
  slug: string
  area: string
  vibe: string
  price: string
  wait: string
  tags: string[]
  highlights: string[]
  hours: string
  bestOrder: string
  mapNote: string
}

export const spots: Spot[] = [
  {
    name: 'Midnight Noodles',
    slug: 'midnight-noodles',
    area: 'East Market',
    vibe: 'Lantern street cart',
    price: '$',
    wait: '10-15 min',
    tags: ['Broth', 'Late night', 'Cash only'],
    highlights: [
      'Hand-pulled noodles with chili oil.',
      'Steam rising off the broth line.',
      'Open until the last train.',
    ],
    hours: 'Tue-Sun, 6 PM - 1 AM',
    bestOrder: 'Spicy pork ramen + soft egg',
    mapNote: 'Across from the night market gate',
  },
  {
    name: 'Brick Oven Slice',
    slug: 'brick-oven-slice',
    area: 'Depot Row',
    vibe: 'Coal-fired slices',
    price: '$$',
    wait: '5-10 min',
    tags: ['Quick', 'Family', 'Sourdough'],
    highlights: [
      'Coal-fired crust with a smoky finish.',
      'Local basil, sharp mozzarella.',
      'Walk-up window for the rush.',
    ],
    hours: 'Daily, 11 AM - 11 PM',
    bestOrder: 'Hot honey pepperoni slice',
    mapNote: 'Next to the vinyl shop',
  },
  {
    name: 'Smoke Signal BBQ',
    slug: 'smoke-signal-bbq',
    area: 'Riverside',
    vibe: 'Backyard smoker',
    price: '$$',
    wait: '20-25 min',
    tags: ['Brisket', 'Live music', 'Patio'],
    highlights: [
      'Brisket carved to order.',
      'Fire pit seating with live sets.',
      'Pickled sides to cut the smoke.',
    ],
    hours: 'Thu-Sun, 4 PM - 12 AM',
    bestOrder: 'Brisket plate + jalapeno slaw',
    mapNote: 'Riverside dock, near the stage',
  },
  {
    name: 'Neon Tacos',
    slug: 'neon-tacos',
    area: 'Old District',
    vibe: 'Taqueria with neon',
    price: '$',
    wait: '5-8 min',
    tags: ['Street', 'Spicy', 'Open late'],
    highlights: [
      'Hand-pressed tortillas on a hot plancha.',
      'House salsa bar with three heat levels.',
      'Open until 2 AM on weekends.',
    ],
    hours: 'Mon-Sun, 5 PM - 2 AM',
    bestOrder: 'Al pastor + grilled pineapple',
    mapNote: '3 blocks from the night market',
  },
  {
    name: 'Market Bento',
    slug: 'market-bento',
    area: 'Central Arcade',
    vibe: 'Grab-and-go',
    price: '$$',
    wait: 'No wait',
    tags: ['Fresh', 'Healthy', 'Fast'],
    highlights: [
      'Seasonal bento boxes on ice.',
      'Fresh pickles and miso soup.',
      'Quick checkout line.',
    ],
    hours: 'Mon-Fri, 11 AM - 8 PM',
    bestOrder: 'Miso salmon bento',
    mapNote: 'Inside the central arcade hall',
  },
  {
    name: 'Griddle House',
    slug: 'griddle-house',
    area: 'Warehouse Park',
    vibe: 'All-day breakfast',
    price: '$$',
    wait: '15-20 min',
    tags: ['Pancakes', 'Classic', 'Brunch'],
    highlights: [
      'Flat-top pancakes with brown butter.',
      'Pour-over coffee bar.',
      'Split seating for groups.',
    ],
    hours: 'Daily, 7 AM - 3 PM',
    bestOrder: 'Stacked pancakes + maple butter',
    mapNote: 'Warehouse Park, north entrance',
  },
]

export const neighborhoods = [
  { name: 'East Market', count: '14 spots' },
  { name: 'Old District', count: '9 spots' },
  { name: 'Depot Row', count: '11 spots' },
  { name: 'Riverside', count: '7 spots' },
]

export const routeStops = [
  {
    time: '8:10 PM',
    name: 'Neon Tacos',
    note: 'Old District - Open late',
  },
  {
    time: '9:05 PM',
    name: 'Midnight Noodles',
    note: 'East Market - Hot broth',
  },
  {
    time: '10:00 PM',
    name: 'Smoke Signal BBQ',
    note: 'Riverside - Live set',
  },
]
