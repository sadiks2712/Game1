import type { Puzzle } from '@/types/game';

export const FALLBACK_PUZZLE_BANK: Puzzle[] = [
  // --- RIDDLES (10) ---
  {
    id: 'rid-01',
    category: 'riddle',
    difficulty: 'easy',
    question:
      'I have a carrot nose, coal eyes, and a scarf around my neck, yet I disappear when spring arrives. What am I?',
    options: ['A snowman', 'A reindeer', 'A nutcracker', 'An elf'],
    correctAnswer: 'A snowman',
    explanation:
      'Snowmen are built with snow, scarves, and carrot noses, and they melt away in warm weather.',
  },
  {
    id: 'rid-02',
    category: 'riddle',
    difficulty: 'easy',
    question:
      'I come with red and white stripes, taste like peppermint, and hang from the Christmas tree like a hook. What am I?',
    options: ['A candy cane', 'A tinsel ribbon', 'A gingerbread cookie', 'A bell'],
    correctAnswer: 'A candy cane',
    explanation:
      'Candy canes are hooked peppermint sweets with classic red and white stripes.',
  },
  {
    id: 'rid-03',
    category: 'riddle',
    difficulty: 'easy',
    question:
      'I am wrapped in bright paper, tied with a shiny bow, and wait under the evergreen tree until Christmas morning. What am I?',
    options: ['A Christmas gift', 'A snow globe', 'A stocking', 'A wreath'],
    correctAnswer: 'A Christmas gift',
    explanation:
      'Presents are wrapped in paper and bows and placed beneath the Christmas tree.',
  },
  {
    id: 'rid-04',
    category: 'riddle',
    difficulty: 'easy',
    question:
      'I fall silently from winter clouds, and no two of my tiny crystals look exactly alike. What am I?',
    options: ['A snowflake', 'A raindrop', 'A star', 'A pinecone'],
    correctAnswer: 'A snowflake',
    explanation:
      'Each snowflake forms unique ice crystal branches as it falls through winter air.',
  },
  {
    id: 'rid-05',
    category: 'riddle',
    difficulty: 'medium',
    question:
      'I have no feet, yet I travel down chimneys on Christmas Eve, and I carry toys for children everywhere. What am I?',
    options: ['Santa’s gift sack', 'A fireplace', 'A chimney sweep', 'A sleigh bell'],
    correctAnswer: 'Santa’s gift sack',
    explanation:
      'Santa’s magical sack holds all the toys he delivers down chimneys on Christmas Eve.',
  },
  {
    id: 'rid-06',
    category: 'riddle',
    difficulty: 'medium',
    question:
      'I hang by the fireplace empty at bedtime, hoping Santa will fill me with treats by sunrise. What am I?',
    options: ['A stocking', 'A lantern', 'A mitten', 'A garland'],
    correctAnswer: 'A stocking',
    explanation:
      'Holiday stockings are hung by the chimney to be filled with small gifts and treats.',
  },
  {
    id: 'rid-07',
    category: 'riddle',
    difficulty: 'medium',
    question:
      'I am a house made of sweet spiced dough and frosting, and nobody ever lives inside me. What am I?',
    options: [
      'A gingerbread house',
      'An igloo',
      'A log cabin',
      'A birdcage',
    ],
    correctAnswer: 'A gingerbread house',
    explanation:
      'A gingerbread house is baked from spiced cookie dough and decorated with icing and candy.',
  },
  {
    id: 'rid-08',
    category: 'riddle',
    difficulty: 'medium',
    question:
      'You shake me gently to start a miniature blizzard inside glass, yet my hands never get cold. What am I?',
    options: ['A snow globe', 'A compass', 'An hourglass', 'A lantern'],
    correctAnswer: 'A snow globe',
    explanation:
      'Shaking a snow globe swirls tiny white flakes inside a sealed glass dome.',
  },
  {
    id: 'rid-09',
    category: 'riddle',
    difficulty: 'hard',
    question:
      'I grow downward from rooftops in winter, shine like crystal in sunlight, and vanish drop by drop when warmed. What am I?',
    options: ['An icicle', 'A stalagmite', 'A candle', 'A pine needle'],
    correctAnswer: 'An icicle',
    explanation:
      'Icicles freeze downward from eaves and melt drop by drop as temperatures rise.',
  },
  {
    id: 'rid-10',
    category: 'riddle',
    difficulty: 'hard',
    question:
      'I have needles that never sew, stay green through December snow, and hold a glowing star on top. What am I?',
    options: ['A Christmas tree', 'A cactus', 'A compass', 'A knitting basket'],
    correctAnswer: 'A Christmas tree',
    explanation:
      'Evergreen Christmas trees keep their needles in winter and are topped with a star or angel.',
  },

  // --- MULTIPLE CHOICE (10) ---
  {
    id: 'mc-01',
    category: 'multiple_choice',
    difficulty: 'easy',
    question:
      'Which reindeer is famous for guiding Santa’s sleigh through fog with a glowing red nose?',
    options: ['Rudolph', 'Dasher', 'Comet', 'Prancer'],
    correctAnswer: 'Rudolph',
    explanation:
      'Rudolph the Red-Nosed Reindeer lights the way through foggy Christmas Eve skies.',
  },
  {
    id: 'mc-02',
    category: 'multiple_choice',
    difficulty: 'easy',
    question: 'Where is Santa Claus’s famous toy workshop located in holiday legend?',
    options: ['The North Pole', 'The Sahara Desert', 'Hawaii', 'Mount Vesuvius'],
    correctAnswer: 'The North Pole',
    explanation:
      'Holiday tradition places Santa’s workshop and village at the snowy North Pole.',
  },
  {
    id: 'mc-03',
    category: 'multiple_choice',
    difficulty: 'easy',
    question:
      'What snack do children traditionally leave out for Santa on Christmas Eve?',
    options: [
      'Milk and cookies',
      'Pickles and mustard',
      'Sushi and soy sauce',
      'Broccoli soup',
    ],
    correctAnswer: 'Milk and cookies',
    explanation:
      'Leaving milk and cookies for Santa (and carrots for his reindeer) is a classic tradition.',
  },
  {
    id: 'mc-04',
    category: 'multiple_choice',
    difficulty: 'easy',
    question:
      'Which classic holiday ballet features the Sugar Plum Fairy and the Mouse King?',
    options: [
      'The Nutcracker',
      'Swan Lake',
      'Cinderella',
      'Sleeping Beauty',
    ],
    correctAnswer: 'The Nutcracker',
    explanation:
      'Tchaikovsky’s The Nutcracker is a beloved Christmas ballet featuring the Sugar Plum Fairy.',
  },
  {
    id: 'mc-05',
    category: 'multiple_choice',
    difficulty: 'medium',
    question:
      'In the song "The Twelve Days of Christmas," what is given on the fifth day?',
    options: [
      'Five golden rings',
      'Five calling birds',
      'Five French hens',
      'Five turtle doves',
    ],
    correctAnswer: 'Five golden rings',
    explanation:
      'The fifth day of Christmas famously brings five golden rings.',
  },
  {
    id: 'mc-06',
    category: 'multiple_choice',
    difficulty: 'medium',
    question:
      'Which traditional Christmas carol begins with the words "Dashing through the snow, in a one-horse open sleigh"?',
    options: [
      'Jingle Bells',
      'Silent Night',
      'Deck the Halls',
      'Joy to the World',
    ],
    correctAnswer: 'Jingle Bells',
    explanation:
      '"Jingle Bells," written by James Lord Pierpont, opens with "Dashing through the snow."',
  },
  {
    id: 'mc-07',
    category: 'multiple_choice',
    difficulty: 'medium',
    question:
      'Which plant with bright red leaves is known as the "Christmas flower"?',
    options: ['Poinsettia', 'Sunflower', 'Dandelion', 'Tulip'],
    correctAnswer: 'Poinsettia',
    explanation:
      'Poinsettias have vibrant red and green foliage popular during the Christmas season.',
  },
  {
    id: 'mc-08',
    category: 'multiple_choice',
    difficulty: 'medium',
    question:
      'How many reindeer pull Santa’s sleigh in the classic poem "A Visit from St. Nicholas" (excluding Rudolph)?',
    options: ['Eight', 'Four', 'Six', 'Twelve'],
    correctAnswer: 'Eight',
    explanation:
      'Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner, and Blitzen make eight reindeer.',
  },
  {
    id: 'mc-09',
    category: 'multiple_choice',
    difficulty: 'hard',
    question:
      'In Charles Dickens’ "A Christmas Carol," what is the first name of Ebenezer Scrooge’s loyal clerk, Mr. Cratchit?',
    options: ['Bob', 'Fred', 'Jacob', 'Tim'],
    correctAnswer: 'Bob',
    explanation:
      'Bob Cratchit is Scrooge’s hardworking clerk and Tiny Tim’s father.',
  },
  {
    id: 'mc-10',
    category: 'multiple_choice',
    difficulty: 'hard',
    question:
      'Which spice gives traditional gingerbread cookies their warm, peppery aroma alongside cinnamon and cloves?',
    options: ['Ginger', 'Basil', 'Oregano', 'Saffron'],
    correctAnswer: 'Ginger',
    explanation:
      'Ground ginger is the signature spice behind gingerbread’s distinctive flavor.',
  },

  // --- LOGIC (10) ---
  {
    id: 'log-01',
    category: 'logic',
    difficulty: 'easy',
    question:
      'Three elves—Pip, Holly, and Sprout—wrapped one gift each: a train, a sled, and a book. Pip did not wrap the train or book. What did Pip wrap?',
    options: ['The sled', 'The train', 'The book', 'A drum'],
    correctAnswer: 'The sled',
    explanation:
      'Since Pip did not wrap the train or the book, the only remaining gift is the sled.',
  },
  {
    id: 'log-02',
    category: 'logic',
    difficulty: 'easy',
    question:
      'Santa placed 4 red gifts in Row A and twice as many green gifts in Row B. How many gifts are in both rows combined?',
    options: ['12', '8', '10', '16'],
    correctAnswer: '12',
    explanation:
      'Row A has 4 gifts and Row B has 2 × 4 = 8 gifts. Together: 4 + 8 = 12 gifts.',
  },
  {
    id: 'log-03',
    category: 'logic',
    difficulty: 'easy',
    question:
      'Comet runs faster than Blitzen, and Dasher runs faster than Comet. Which reindeer is the fastest of the three?',
    options: ['Dasher', 'Comet', 'Blitzen', 'They tie'],
    correctAnswer: 'Dasher',
    explanation:
      'The speed order from fastest to slowest is Dasher > Comet > Blitzen.',
  },
  {
    id: 'log-04',
    category: 'logic',
    difficulty: 'medium',
    question:
      'A frost lock opens only when the Thief’s initials are entered. Clue 1 says "Glacial footprints", Clue 2 says "Signed J.F.", and Clue 3 says "Frost alone". Who is the thief?',
    options: ['Jack Frost', 'Santa Claus', 'Gingerbread Man', 'Ebenezer Scrooge'],
    correctAnswer: 'Jack Frost',
    explanation:
      'The initials "J.F." and the power over ice and frost point straight to Jack Frost.',
  },
  {
    id: 'log-05',
    category: 'logic',
    difficulty: 'medium',
    question:
      'Every time Santa passes a Candy Vault, he collects 3 gifts. If Double Gifts is active for 2 vaults, how many gifts does he get in total?',
    options: ['12', '6', '9', '15'],
    correctAnswer: '12',
    explanation:
      '2 vaults × 3 base gifts = 6 base gifts, doubled by Double Gifts = 12 gifts.',
  },
  {
    id: 'log-06',
    category: 'logic',
    difficulty: 'medium',
    question:
      'Four stockings hang left-to-right: Red, Gold, Green, Navy. Gold is left of Green. Navy is at the far right. Red is first. Which stocking is second?',
    options: ['Gold', 'Green', 'Red', 'Navy'],
    correctAnswer: 'Gold',
    explanation:
      'Red is 1st and Navy is 4th. Since Gold is left of Green, Gold is 2nd and Green is 3rd.',
  },
  {
    id: 'log-07',
    category: 'logic',
    difficulty: 'medium',
    question:
      'If all Snowy Village gates are wooden, and every wooden barrier can be jumped over, what must be true about a Snowy Village gate?',
    options: [
      'It can be jumped over',
      'It must be slid under',
      'It is made of ice',
      'It moves sideways',
    ],
    correctAnswer: 'It can be jumped over',
    explanation:
      'Because Snowy Village gates are wooden and all wooden barriers are jumpable, the gate can be jumped over.',
  },
  {
    id: 'log-08',
    category: 'logic',
    difficulty: 'hard',
    question:
      'Elf A says: "The fragment is in Chest 1." Elf B says: "It is not in Chest 1." Only one elf tells the truth, and Chest 3 is empty. Where is the fragment?',
    options: ['Chest 1 or Chest 2', 'Only Chest 3', 'Impossible to tell', 'Chest 2 only'],
    correctAnswer: 'Chest 1 or Chest 2',
    explanation:
      'If Elf A tells the truth, it is in Chest 1; if Elf B tells the truth, it is not in Chest 1 and since Chest 3 is empty, it is in Chest 2.',
  },
  {
    id: 'log-09',
    category: 'logic',
    difficulty: 'hard',
    question:
      'Santa starts at 10:00 PM with 120 minutes until midnight. He spends 35 minutes in Snowy Village and 40 minutes in Frozen Forest. How many minutes remain?',
    options: ['45 minutes', '35 minutes', '55 minutes', '40 minutes'],
    correctAnswer: '45 minutes',
    explanation:
      '120 - (35 + 40) = 120 - 75 = 45 minutes remaining.',
  },
  {
    id: 'log-10',
    category: 'logic',
    difficulty: 'hard',
    question:
      'In Candy Kingdom, Lane 1 has a tall tree, Lane 2 has a tall snowman, and Lane 3 has a low wooden barrier. Which lane lets Santa pass by jumping?',
    options: ['Lane 3', 'Lane 1', 'Lane 2', 'None of them'],
    correctAnswer: 'Lane 3',
    explanation:
      'Trees and snowmen are tall obstacles to avoid, while a low wooden barrier can be jumped over.',
  },

  // --- PATTERN RECOGNITION (10) ---
  {
    id: 'pat-01',
    category: 'pattern',
    difficulty: 'easy',
    question: 'Complete the festive ornament pattern: ⭐ 🔔 🎄 ⭐ 🔔 ___',
    options: ['🎄', '⭐', '🔔', '🎁'],
    correctAnswer: '🎄',
    explanation:
      'The 3-item cycle repeats ⭐, 🔔, 🎄, so the sixth item is 🎄.',
  },
  {
    id: 'pat-02',
    category: 'pattern',
    difficulty: 'easy',
    question: 'Find the next number of sleigh bells: 2, 4, 6, 8, ___',
    options: ['10', '9', '11', '12'],
    correctAnswer: '10',
    explanation:
      'Each step adds 2 bells: 8 + 2 = 10.',
  },
  {
    id: 'pat-03',
    category: 'pattern',
    difficulty: 'easy',
    question: 'Complete the wrapping ribbon sequence: Red, Gold, Red, Gold, Red, ___',
    options: ['Gold', 'Red', 'Green', 'Silver'],
    correctAnswer: 'Gold',
    explanation:
      'The pattern alternates between Red and Gold, so Gold follows Red.',
  },
  {
    id: 'pat-04',
    category: 'pattern',
    difficulty: 'medium',
    question: 'Find the missing gift count: 5, 10, 20, 40, ___',
    options: ['80', '60', '50', '100'],
    correctAnswer: '80',
    explanation:
      'Each number doubles the previous number: 40 × 2 = 80.',
  },
  {
    id: 'pat-05',
    category: 'pattern',
    difficulty: 'medium',
    question: 'Complete the snowflake crystal pattern: ❄️ ❄️ ⛄ ❄️ ❄️ ⛄ ❄️ ___',
    options: ['❄️', '⛄', '🎄', '🔔'],
    correctAnswer: '❄️',
    explanation:
      'Each group has two ❄️ followed by one ⛄, so the second ❄️ comes next.',
  },
  {
    id: 'pat-06',
    category: 'pattern',
    difficulty: 'medium',
    question: 'What letter comes next in the sleigh code? J, F, M, A, M, ___',
    options: ['J', 'S', 'D', 'A'],
    correctAnswer: 'J',
    explanation:
      'These are the first letters of the months: January, February, March, April, May, June (J).',
  },
  {
    id: 'pat-07',
    category: 'pattern',
    difficulty: 'medium',
    question: 'Find the next number in the frost vault sequence: 3, 6, 11, 18, 27, ___',
    options: ['38', '36', '35', '40'],
    correctAnswer: '38',
    explanation:
      'The differences increase by 2 each step (+3, +5, +7, +9, +11), so 27 + 11 = 38.',
  },
  {
    id: 'pat-08',
    category: 'pattern',
    difficulty: 'hard',
    question: 'Complete the workshop code: A1, C3, E5, G7, ___',
    options: ['I9', 'H8', 'I8', 'J9'],
    correctAnswer: 'I9',
    explanation:
      'Letters skip one each time (A, C, E, G, I) and numbers add 2 (1, 3, 5, 7, 9).',
  },
  {
    id: 'pat-09',
    category: 'pattern',
    difficulty: 'hard',
    question: 'Find the next term in the Candy Kingdom sequence: 1, 1, 2, 3, 5, 8, ___',
    options: ['13', '11', '12', '15'],
    correctAnswer: '13',
    explanation:
      'This is the Fibonacci sequence where each term is the sum of the previous two: 5 + 8 = 13.',
  },
  {
    id: 'pat-10',
    category: 'pattern',
    difficulty: 'hard',
    question: 'Complete the mirrored sleigh signal: 🎁 🔔 ⭐ 🔔 🎁 | 🎁 🔔 ___',
    options: ['⭐', '🎁', '🔔', '❄️'],
    correctAnswer: '⭐',
    explanation:
      'The right half repeats the exact 5-symbol sequence 🎁 🔔 ⭐ 🔔 🎁, so ⭐ comes third.',
  },

  // --- MEMORY (8) ---
  {
    id: 'mem-01',
    category: 'memory',
    difficulty: 'easy',
    memoryReveal: '🎁  ⭐  🔔  🎄',
    question: 'Which exact order of Santa’s sleigh symbols did you just see?',
    options: [
      '🎁 ⭐ 🔔 🎄',
      '⭐ 🎁 🔔 🎄',
      '🎁 🔔 ⭐ 🎄',
      '🎄 🔔 ⭐ 🎁',
    ],
    correctAnswer: '🎁 ⭐ 🔔 🎄',
    explanation:
      'The four symbols shown in order were Gift (🎁), Star (⭐), Bell (🔔), Tree (🎄).',
  },
  {
    id: 'mem-02',
    category: 'memory',
    difficulty: 'easy',
    memoryReveal: 'SNOW - 4 - RED',
    question: 'What was the workshop vault code you just memorized?',
    options: ['SNOW - 4 - RED', 'SNOW - 7 - RED', 'FROST - 4 - RED', 'SNOW - 4 - GOLD'],
    correctAnswer: 'SNOW - 4 - RED',
    explanation:
      'The workshop vault code displayed was SNOW - 4 - RED.',
  },
  {
    id: 'mem-03',
    category: 'memory',
    difficulty: 'medium',
    memoryReveal: 'Reindeer: Dasher, Comet, Vixen',
    question: 'Which reindeer was listed SECOND in Santa’s lineup?',
    options: ['Comet', 'Dasher', 'Vixen', 'Prancer'],
    correctAnswer: 'Comet',
    explanation:
      'The lineup shown was Dasher (1st), Comet (2nd), Vixen (3rd).',
  },
  {
    id: 'mem-04',
    category: 'memory',
    difficulty: 'medium',
    memoryReveal: '❄️  🎁  ❄️  ⭐  🔔',
    question: 'How many snowflake (❄️) icons appeared in that 5-symbol code?',
    options: ['2', '1', '3', '4'],
    correctAnswer: '2',
    explanation:
      'The sequence ❄️ 🎁 ❄️ ⭐ 🔔 contained exactly 2 snowflakes.',
  },
  {
    id: 'mem-05',
    category: 'memory',
    difficulty: 'medium',
    memoryReveal: 'Vault PIN: 7 - 2 - 9 - 4',
    question: 'Which 4-digit Vault PIN was shown on the peppermint lock?',
    options: ['7 - 2 - 9 - 4', '7 - 9 - 2 - 4', '2 - 7 - 9 - 4', '7 - 2 - 4 - 9'],
    correctAnswer: '7 - 2 - 9 - 4',
    explanation:
      'The peppermint lock displayed 7 - 2 - 9 - 4.',
  },
  {
    id: 'mem-06',
    category: 'memory',
    difficulty: 'medium',
    memoryReveal: 'Clues: Ice Boots, Frost Crest, Cold Laugh',
    question: 'Which clue was NOT on the list you just read?',
    options: ['Warm Cocoa', 'Ice Boots', 'Frost Crest', 'Cold Laugh'],
    correctAnswer: 'Warm Cocoa',
    explanation:
      'The three clues displayed were Ice Boots, Frost Crest, and Cold Laugh—not Warm Cocoa.',
  },
  {
    id: 'mem-07',
    category: 'memory',
    difficulty: 'hard',
    memoryReveal: 'Lane Path: LEFT -> JUMP -> RIGHT -> SLIDE',
    question: 'What was the THIRD maneuver in the sleigh escape path?',
    options: ['RIGHT', 'LEFT', 'JUMP', 'SLIDE'],
    correctAnswer: 'RIGHT',
    explanation:
      'The path was LEFT (1st) -> JUMP (2nd) -> RIGHT (3rd) -> SLIDE (4th).',
  },
  {
    id: 'mem-08',
    category: 'memory',
    difficulty: 'hard',
    memoryReveal: 'Gifts: 3 Red, 5 Gold, 2 Emerald',
    question: 'How many GOLD gifts were in the vault inventory?',
    options: ['5', '3', '2', '8'],
    correctAnswer: '5',
    explanation:
      'The inventory listed 3 Red, 5 Gold, and 2 Emerald gifts.',
  },
];
