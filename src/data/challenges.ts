import type { Round1Challenge, Round2Challenge, Round3Challenge } from '../shared/gameTypes.ts';

/**
 * QUESTION & CARD CONTENT BANK
 * ----------------------------
 * Easily add, edit, or remove challenges below!
 * Each game randomly picks 1 unseen challenge per round without repeating
 * challenges within the same session.
 */

export const ROUND_1_CHALLENGES: Round1Challenge[] = [
  {
    id: 'r1_vacation',
    round: 1,
    prompt: 'Pick the ultimate weekend getaway:',
    cards: [
      { id: 'beach', label: 'Beach', emoji: '🏖️', accent: '#FEF3C7' },
      { id: 'mountains', label: 'Mountains', emoji: '⛰️', accent: '#DCFCE7' },
      { id: 'city', label: 'City', emoji: '🏙️', accent: '#DBEAFE' },
    ],
  },
  {
    id: 'r1_superpower',
    round: 1,
    prompt: 'Choose one superpower to have forever:',
    cards: [
      { id: 'fly', label: 'Flight', emoji: '🦅', accent: '#E0F2FE' },
      { id: 'invisible', label: 'Invisibility', emoji: '👻', accent: '#F3E8FF' },
      { id: 'teleport', label: 'Teleportation', emoji: '⚡', accent: '#FEF9C3' },
    ],
  },
  {
    id: 'r1_pet',
    round: 1,
    prompt: 'Which unusual pet would you adopt?',
    cards: [
      { id: 'otter', label: 'Sea Otter', emoji: '🦦', accent: '#CCFBF1' },
      { id: 'owl', label: 'Barn Owl', emoji: '🦉', accent: '#FEF3C7' },
      { id: 'capybara', label: 'Capybara', emoji: '🍊', accent: '#FFEDD5' },
    ],
  },
  {
    id: 'r1_breakfast',
    round: 1,
    prompt: 'Pick one breakfast to eat every Sunday:',
    cards: [
      { id: 'pancakes', label: 'Pancakes', emoji: '🥞', accent: '#FEF3C7' },
      { id: 'eggs_toast', label: 'Eggs & Toast', emoji: '🍳', accent: '#FEE2E2' },
      { id: 'waffles', label: 'Waffles', emoji: '🧇', accent: '#FFEDD5' },
    ],
  },
  {
    id: 'r1_season',
    round: 1,
    prompt: 'Which season wins hands down?',
    cards: [
      { id: 'summer', label: 'Summer', emoji: '☀️', accent: '#FEF9C3' },
      { id: 'autumn', label: 'Autumn', emoji: '🍂', accent: '#FFEDD5' },
      { id: 'winter', label: 'Winter', emoji: '❄️', accent: '#E0F2FE' },
    ],
  },
  {
    id: 'r1_drink',
    round: 1,
    prompt: 'Pick your go-to road trip drink:',
    cards: [
      { id: 'iced_coffee', label: 'Iced Coffee', emoji: '🧋', accent: '#FDE68A' },
      { id: 'lemonade', label: 'Lemonade', emoji: '🍋', accent: '#FEF9C3' },
      { id: 'soda', label: 'Fizzy Soda', emoji: '🥤', accent: '#FFE4E6' },
    ],
  },
  {
    id: 'r1_time_travel',
    round: 1,
    prompt: 'One free trip in a time machine — where to?',
    cards: [
      { id: 'dinosaurs', label: 'Dinosaurs', emoji: '🦕', accent: '#DCFCE7' },
      { id: 'medieval', label: 'Knights Era', emoji: '🏰', accent: '#F3E8FF' },
      { id: 'future', label: 'Year 3000', emoji: '🚀', accent: '#DBEAFE' },
    ],
  },
  {
    id: 'r1_movie_night',
    round: 1,
    prompt: 'Pick the Friday night movie genre:',
    cards: [
      { id: 'comedy', label: 'Comedy', emoji: '😂', accent: '#FEF9C3' },
      { id: 'scifi', label: 'Sci-Fi', emoji: '👽', accent: '#CCFBF1' },
      { id: 'thriller', label: 'Mystery', emoji: '🕵️', accent: '#E2E8F0' },
    ],
  },
  {
    id: 'r1_dessert',
    round: 1,
    prompt: 'One dessert appears right now. Which one?',
    cards: [
      { id: 'ice_cream', label: 'Ice Cream', emoji: '🍦', accent: '#FCE7F3' },
      { id: 'brownie', label: 'Brownie', emoji: '🍫', accent: '#FDE68A' },
      { id: 'cheesecake', label: 'Cheesecake', emoji: '🍰', accent: '#FFE4E6' },
    ],
  },
  {
    id: 'r1_music',
    round: 1,
    prompt: 'Pick the background soundtrack for today:',
    cards: [
      { id: 'pop', label: 'Pop Hits', emoji: '🎤', accent: '#FCE7F3' },
      { id: 'rock', label: 'Classic Rock', emoji: '🎸', accent: '#FEE2E2' },
      { id: 'lofi', label: 'Lo-Fi Beats', emoji: '🎧', accent: '#E0E7FF' },
    ],
  },
  {
    id: 'r1_home',
    round: 1,
    prompt: 'Where would you build your dream hideout?',
    cards: [
      { id: 'treehouse', label: 'Treehouse', emoji: '🌳', accent: '#DCFCE7' },
      { id: 'houseboat', label: 'Houseboat', emoji: '⛵', accent: '#DBEAFE' },
      { id: 'cabin', label: 'Log Cabin', emoji: '🪵', accent: '#FFEDD5' },
    ],
  },
  {
    id: 'r1_pizza',
    round: 1,
    prompt: 'Only one pizza topping survives. Pick it:',
    cards: [
      { id: 'pepperoni', label: 'Pepperoni', emoji: '🍕', accent: '#FEE2E2' },
      { id: 'mushrooms', label: 'Mushrooms', emoji: '🍄', accent: '#FEF3C7' },
      { id: 'pineapple', label: 'Pineapple', emoji: '🍍', accent: '#FEF9C3' },
    ],
  },
  {
    id: 'r1_transport',
    round: 1,
    prompt: 'Pick your wacky commute vehicle:',
    cards: [
      { id: 'jetpack', label: 'Jetpack', emoji: '🎒', accent: '#FFEDD5' },
      { id: 'submarine', label: 'Mini Sub', emoji: '🤿', accent: '#CCFBF1' },
      { id: 'balloon', label: 'Hot Air Balloon', emoji: '🎈', accent: '#FFE4E6' },
    ],
  },
  {
    id: 'r1_game_night',
    round: 1,
    prompt: 'What hits the table on game night?',
    cards: [
      { id: 'cards', label: 'Card Games', emoji: '🃏', accent: '#FEE2E2' },
      { id: 'board', label: 'Board Games', emoji: '🎲', accent: '#FEF3C7' },
      { id: 'video', label: 'Co-op Video', emoji: '🎮', accent: '#E0E7FF' },
    ],
  },
  {
    id: 'r1_element',
    round: 1,
    prompt: 'Which element fits your vibe?',
    cards: [
      { id: 'fire', label: 'Fire', emoji: '🔥', accent: '#FFEDD5' },
      { id: 'water', label: 'Water', emoji: '🌊', accent: '#DBEAFE' },
      { id: 'wind', label: 'Wind', emoji: '💨', accent: '#DCFCE7' },
    ],
  },
  {
    id: 'r1_snack',
    round: 1,
    prompt: 'Pick the ultimate cinema snack:',
    cards: [
      { id: 'popcorn', label: 'Popcorn', emoji: '🍿', accent: '#FEF9C3' },
      { id: 'nachos', label: 'Nachos', emoji: '🧀', accent: '#FFEDD5' },
      { id: 'candy', label: 'Gummies', emoji: '🍬', accent: '#FCE7F3' },
    ],
  },
  {
    id: 'r1_instrument',
    round: 1,
    prompt: 'Instantly master one instrument:',
    cards: [
      { id: 'piano', label: 'Piano', emoji: '🎹', accent: '#F1F5F9' },
      { id: 'drums', label: 'Drums', emoji: '🥁', accent: '#FEE2E2' },
      { id: 'sax', label: 'Saxophone', emoji: '🎷', accent: '#FEF3C7' },
    ],
  },
  {
    id: 'r1_arcade',
    round: 1,
    prompt: 'Pick your boardwalk arcade machine:',
    cards: [
      { id: 'claw', label: 'Claw Machine', emoji: '🧸', accent: '#FCE7F3' },
      { id: 'airhockey', label: 'Air Hockey', emoji: '🏒', accent: '#E0F2FE' },
      { id: 'skeeball', label: 'Skee-Ball', emoji: '🎯', accent: '#FEF3C7' },
    ],
  },
];

export const ROUND_2_CHALLENGES: Round2Challenge[] = [
  {
    id: 'r2_travel',
    round: 2,
    promptPrefix: 'If I could travel anywhere right now, I would go to',
    promptSuffix: '.',
    placeholder: 'Type a city or country...',
  },
  {
    id: 'r2_zombie',
    round: 2,
    promptPrefix: 'The first thing I would save in a zombie apocalypse is',
    promptSuffix: '.',
    placeholder: 'One item or person...',
  },
  {
    id: 'r2_fruit',
    round: 2,
    promptPrefix: 'The undisputed best fruit on the planet is',
    promptSuffix: '.',
    placeholder: 'Name a fruit...',
  },
  {
    id: 'r2_color',
    round: 2,
    promptPrefix: 'If we had to paint our shared submarine one colour, it would be',
    promptSuffix: '.',
    placeholder: 'Pick a colour...',
  },
  {
    id: 'r2_animal',
    round: 2,
    promptPrefix: 'The animal most likely to secretly run the government is a',
    promptSuffix: '.',
    placeholder: 'Name an animal...',
  },
  {
    id: 'r2_pizza',
    round: 2,
    promptPrefix: 'When ordering pizza together, the must-have topping is',
    promptSuffix: '.',
    placeholder: 'One topping...',
  },
  {
    id: 'r2_midnight',
    round: 2,
    promptPrefix: 'Our ultimate midnight snack when nothing is open is',
    promptSuffix: '.',
    placeholder: 'Name a snack...',
  },
  {
    id: 'r2_weather',
    round: 2,
    promptPrefix: 'The absolute worst kind of weather is',
    promptSuffix: '.',
    placeholder: 'e.g. rain, snow, hail...',
  },
  {
    id: 'r2_superhero',
    round: 2,
    promptPrefix: 'The coolest superhero of all time is',
    promptSuffix: '.',
    placeholder: 'Hero name...',
  },
  {
    id: 'r2_island',
    round: 2,
    promptPrefix: 'Stranded on a desert island, the one luxury item I bring is',
    promptSuffix: '.',
    placeholder: 'One object...',
  },
  {
    id: 'r2_karaoke',
    round: 2,
    promptPrefix: 'A classic crowd-pleasing animal sound to imitate is',
    promptSuffix: '.',
    placeholder: 'e.g. meow, moo, woof...',
  },
  {
    id: 'r2_icecream',
    round: 2,
    promptPrefix: 'The single best ice cream flavour ever invented is',
    promptSuffix: '.',
    placeholder: 'Name a flavour...',
  },
  {
    id: 'r2_holiday',
    round: 2,
    promptPrefix: 'The most exciting holiday of the whole year is',
    promptSuffix: '.',
    placeholder: 'Name a holiday...',
  },
  {
    id: 'r2_chore',
    round: 2,
    promptPrefix: 'The household chore everyone hates doing most is',
    promptSuffix: '.',
    placeholder: 'e.g. dishes, laundry...',
  },
  {
    id: 'r2_beverage',
    round: 2,
    promptPrefix: 'Before noon, the most important drink in the world is',
    promptSuffix: '.',
    placeholder: 'Name a drink...',
  },
  {
    id: 'r2_sport',
    round: 2,
    promptPrefix: 'The most entertaining sport to watch in the Olympics is',
    promptSuffix: '.',
    placeholder: 'Name a sport...',
  },
  {
    id: 'r2_monster',
    round: 2,
    promptPrefix: 'If we met a friendly mythical creature, I hope it is a',
    promptSuffix: '.',
    placeholder: 'e.g. dragon, unicorn...',
  },
  {
    id: 'r2_school',
    round: 2,
    promptPrefix: 'The most fun subject at school was always',
    promptSuffix: '.',
    placeholder: 'Name a subject...',
  },
];

export const ROUND_3_CHALLENGES: Round3Challenge[] = [
  {
    id: 'r3_activities',
    round: 3,
    prompt: 'Arrange these activities from FAVOURITE (top) to LEAST favourite (bottom):',
    cards: [
      { id: 'sleeping', label: 'Sleeping', emoji: '😴', accent: '#E0E7FF' },
      { id: 'eating', label: 'Eating', emoji: '🍜', accent: '#FFEDD5' },
      { id: 'travelling', label: 'Travelling', emoji: '✈️', accent: '#CCFBF1' },
    ],
  },
  {
    id: 'r3_meals',
    round: 3,
    prompt: 'Rank these meals from BEST (top) to WORST (bottom):',
    cards: [
      { id: 'breakfast', label: 'Breakfast', emoji: '🥞', accent: '#FEF3C7' },
      { id: 'lunch', label: 'Lunch', emoji: '🥪', accent: '#DCFCE7' },
      { id: 'dinner', label: 'Dinner', emoji: '🍝', accent: '#FEE2E2' },
    ],
  },
  {
    id: 'r3_fastfood',
    round: 3,
    prompt: 'Order these party foods from MOST craveable (top) to LEAST (bottom):',
    cards: [
      { id: 'pizza', label: 'Pizza', emoji: '🍕', accent: '#FEE2E2' },
      { id: 'tacos', label: 'Tacos', emoji: '🌮', accent: '#FEF3C7' },
      { id: 'burgers', label: 'Burgers', emoji: '🍔', accent: '#FFEDD5' },
    ],
  },
  {
    id: 'r3_social',
    round: 3,
    prompt: 'Rank these weekend plans from TOP PICK (top) to LAST RESORT (bottom):',
    cards: [
      { id: 'couch', label: 'Couch & Movies', emoji: '🛋️', accent: '#E0E7FF' },
      { id: 'party', label: 'House Party', emoji: '🪩', accent: '#FCE7F3' },
      { id: 'hike', label: 'Nature Hike', emoji: '🥾', accent: '#DCFCE7' },
    ],
  },
  {
    id: 'r3_drinks',
    round: 3,
    prompt: 'Order these cosy drinks from #1 FAVOURITE to #3:',
    cards: [
      { id: 'hot_choc', label: 'Hot Chocolate', emoji: '☕', accent: '#FFEDD5' },
      { id: 'tea', label: 'Herbal Tea', emoji: '🍵', accent: '#DCFCE7' },
      { id: 'apple_cider', label: 'Warm Cider', emoji: '🍎', accent: '#FEE2E2' },
    ],
  },
  {
    id: 'r3_potato',
    round: 3,
    prompt: 'Rank potato forms from SUPREME (top) to THIRD PLACE (bottom):',
    cards: [
      { id: 'fries', label: 'French Fries', emoji: '🍟', accent: '#FEF9C3' },
      { id: 'mashed', label: 'Mashed', emoji: '🥣', accent: '#F1F5F9' },
      { id: 'baked', label: 'Baked Potato', emoji: '🥔', accent: '#FFEDD5' },
    ],
  },
  {
    id: 'r3_timeofday',
    round: 3,
    prompt: 'Order these times of day from BEST (top) to WORST (bottom):',
    cards: [
      { id: 'morning', label: 'Morning', emoji: '🌅', accent: '#FEF3C7' },
      { id: 'afternoon', label: 'Afternoon', emoji: '🌤️', accent: '#E0F2FE' },
      { id: 'night', label: 'Late Night', emoji: '🌙', accent: '#E0E7FF' },
    ],
  },
  {
    id: 'r3_chocolate',
    round: 3,
    prompt: 'Rank these chocolate types from YUMMIEST (top) to LAST (bottom):',
    cards: [
      { id: 'milk', label: 'Milk Chocolate', emoji: '🍫', accent: '#FFEDD5' },
      { id: 'dark', label: 'Dark Chocolate', emoji: '🖤', accent: '#E2E8F0' },
      { id: 'white', label: 'White Chocolate', emoji: '🤍', accent: '#FEF9C3' },
    ],
  },
  {
    id: 'r3_animals',
    round: 3,
    prompt: 'Rank these critters from CUTEST (top) to LEAST cute (bottom):',
    cards: [
      { id: 'puppy', label: 'Puppy', emoji: '🐶', accent: '#FEF3C7' },
      { id: 'kitten', label: 'Kitten', emoji: '🐱', accent: '#FCE7F3' },
      { id: 'duckling', label: 'Duckling', emoji: '🐥', accent: '#FEF9C3' },
    ],
  },
  {
    id: 'r3_chores',
    round: 3,
    prompt: 'Order these chores from EASIEST to tolerate (top) to WORST (bottom):',
    cards: [
      { id: 'vacuum', label: 'Vacuuming', emoji: '🧹', accent: '#E0F2FE' },
      { id: 'dishes', label: 'Washing Dishes', emoji: '🍽️', accent: '#CCFBF1' },
      { id: 'folding', label: 'Folding Laundry', emoji: '👕', accent: '#F3E8FF' },
    ],
  },
  {
    id: 'r3_travel_mode',
    round: 3,
    prompt: 'Rank ways to travel from MOST FUN (top) to LEAST FUN (bottom):',
    cards: [
      { id: 'train', label: 'Scenic Train', emoji: '🚆', accent: '#DCFCE7' },
      { id: 'roadtrip', label: 'Car Road Trip', emoji: '🚗', accent: '#FEF3C7' },
      { id: 'plane', label: 'Airplane', emoji: '🛫', accent: '#DBEAFE' },
    ],
  },
  {
    id: 'r3_tech',
    round: 3,
    prompt: 'Order these from HARDEST to live without (top) to EASIEST (bottom):',
    cards: [
      { id: 'phone', label: 'Smartphone', emoji: '📱', accent: '#E0E7FF' },
      { id: 'headphones', label: 'Headphones', emoji: '🎧', accent: '#FCE7F3' },
      { id: 'tv', label: 'Television', emoji: '📺', accent: '#E2E8F0' },
    ],
  },
  {
    id: 'r3_pasta',
    round: 3,
    prompt: 'Rank these pasta styles from BEST (top) to THIRD (bottom):',
    cards: [
      { id: 'mac', label: 'Mac & Cheese', emoji: '🧀', accent: '#FEF9C3' },
      { id: 'spaghetti', label: 'Spaghetti', emoji: '🍝', accent: '#FEE2E2' },
      { id: 'lasagna', label: 'Lasagna', emoji: '🥘', accent: '#FFEDD5' },
    ],
  },
  {
    id: 'r3_weather',
    round: 3,
    prompt: 'Rank these skies from COZIEST (top) to LEAST cosy (bottom):',
    cards: [
      { id: 'sunny', label: 'Sunny & Warm', emoji: '☀️', accent: '#FEF9C3' },
      { id: 'rainy', label: 'Rainy Day', emoji: '🌧️', accent: '#DBEAFE' },
      { id: 'snowy', label: 'Snowy Flurry', emoji: '❄️', accent: '#F1F5F9' },
    ],
  },
  {
    id: 'r3_scary',
    round: 3,
    prompt: 'Order these from SCARIEST (top) to LEAST scary (bottom):',
    cards: [
      { id: 'spiders', label: 'Giant Spiders', emoji: '🕷️', accent: '#E2E8F0' },
      { id: 'heights', label: 'High Cliffs', emoji: '🧗', accent: '#FFEDD5' },
      { id: 'deep_ocean', label: 'Deep Ocean', emoji: '🐙', accent: '#CCFBF1' },
    ],
  },
  {
    id: 'r3_gifts',
    round: 3,
    prompt: 'Rank these birthday gifts from BEST (top) to LAST (bottom):',
    cards: [
      { id: 'cash', label: 'Envelope of Cash', emoji: '💵', accent: '#DCFCE7' },
      { id: 'experience', label: 'Concert Tickets', emoji: '🎟️', accent: '#FCE7F3' },
      { id: 'handmade', label: 'Handmade Gift', emoji: '🎁', accent: '#FEF3C7' },
    ],
  },
  {
    id: 'r3_senses',
    round: 3,
    prompt: 'Order these comforts from BEST (top) to THIRD (bottom):',
    cards: [
      { id: 'warm_bed', label: 'Fresh Bed Sheets', emoji: '🛏️', accent: '#E0F2FE' },
      { id: 'hot_shower', label: 'Hot Shower', emoji: '🚿', accent: '#CCFBF1' },
      { id: 'fresh_bread', label: 'Warm Bread Smell', emoji: '🥖', accent: '#FEF3C7' },
    ],
  },
  {
    id: 'r3_eggs',
    round: 3,
    prompt: 'Rank egg styles from BEST (top) to WORST (bottom):',
    cards: [
      { id: 'scrambled', label: 'Scrambled', emoji: '🥣', accent: '#FEF9C3' },
      { id: 'fried', label: 'Sunny-Side Up', emoji: '🍳', accent: '#FFEDD5' },
      { id: 'omelette', label: 'Omelette', emoji: '🧀', accent: '#FEF3C7' },
    ],
  },
];
