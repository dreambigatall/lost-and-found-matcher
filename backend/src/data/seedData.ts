import { CreateReportDTO } from '../types';

export const SEED_REPORTS: CreateReportDTO[] = [
  // Pair 1: Obvious Strong Match (Earbuds / AirPods near cafeteria / coffee shop)
  {
    type: 'lost',
    item_name: 'Black AirPods Case',
    category: 'electronics',
    description: 'I lost my black AirPods Pro case yesterday near the cafeteria after lunch.',
    color: 'black',
    brand: 'Apple',
    location: 'Cafeteria',
    event_date: '2026-08-22',
    time_period: 'afternoon',
    distinctive_details: 'Has a small scratch on the rear hinge',
    contact_info: 'alex.student@campus.edu',
    status: 'open'
  },
  {
    type: 'found',
    item_name: 'Dark Wireless Earbud Case',
    category: 'electronics',
    description: 'Found a dark wireless earbud charging case beside the coffee shop outside the cafeteria.',
    color: 'dark',
    brand: 'Apple',
    location: 'Coffee shop beside cafeteria',
    event_date: '2026-08-22',
    time_period: 'evening',
    distinctive_details: 'Small scratch on back',
    contact_info: 'campus.cafe.desk@campus.edu',
    status: 'open'
  },

  // Pair 2: Possible Match with 2-Week Date Gap (Library Backpack)
  {
    type: 'lost',
    item_name: 'Black Backpack',
    category: 'backpacks_bags',
    description: 'Black Herschel backpack containing a laptop charger and notebook. Lost around library 2nd floor.',
    color: 'black',
    brand: 'Herschel',
    location: 'Main Library 2nd floor',
    event_date: '2026-08-08',
    time_period: 'afternoon',
    distinctive_details: 'Contains a Dell 65W USB-C charger',
    contact_info: 'sarah.m@campus.edu',
    status: 'open'
  },
  {
    type: 'found',
    item_name: 'Dark-colored Backpack',
    category: 'backpacks_bags',
    description: 'Dark backpack found near the library entrance stacks left behind on a study chair.',
    color: 'black',
    brand: 'Herschel',
    location: 'Library entrance',
    event_date: '2026-08-22',
    time_period: 'evening',
    distinctive_details: 'Charger inside front pocket',
    contact_info: 'library.desk@campus.edu',
    status: 'open'
  },

  // Pair 3: Distant Location Scenario (Library vs Football Field)
  {
    type: 'lost',
    item_name: 'Black North Face Backpack',
    category: 'backpacks_bags',
    description: 'Lost my black backpack after study group at the library.',
    color: 'black',
    brand: 'North Face',
    location: 'Library',
    event_date: '2026-08-23',
    time_period: 'afternoon',
    distinctive_details: null,
    contact_info: 'jason.k@campus.edu',
    status: 'open'
  },
  {
    type: 'found',
    item_name: 'Black Backpack',
    category: 'backpacks_bags',
    description: 'Found a black backpack near the bleachers at the football field.',
    color: 'black',
    brand: 'North Face',
    location: 'Football field stadium',
    event_date: '2026-08-23',
    time_period: 'evening',
    distinctive_details: null,
    contact_info: 'athletics.lostfound@campus.edu',
    status: 'open'
  },

  // Pair 4: Conflicting Brand / Identifying Details
  {
    type: 'lost',
    item_name: 'Red Backpack',
    category: 'backpacks_bags',
    description: 'Red Nike backpack with a broken zipper on the side pocket.',
    color: 'red',
    brand: 'Nike',
    location: 'Student Center',
    event_date: '2026-08-21',
    time_period: 'afternoon',
    distinctive_details: 'Broken side zipper',
    contact_info: 'emily.r@campus.edu',
    status: 'open'
  },
  {
    type: 'found',
    item_name: 'Red Backpack',
    category: 'backpacks_bags',
    description: 'Red Adidas backpack in pristine condition found in student lounge.',
    color: 'red',
    brand: 'Adidas',
    location: 'Student Center lounge',
    event_date: '2026-08-21',
    time_period: 'evening',
    distinctive_details: 'Adidas trefoil logo, flawless zippers',
    contact_info: 'student.center.info@campus.edu',
    status: 'open'
  },

  // Pair 5: Incomplete / Vague Report
  {
    type: 'lost',
    item_name: 'Bag',
    category: 'backpacks_bags',
    description: 'Lost a bag somewhere on campus between morning classes.',
    color: null,
    brand: null,
    location: null,
    event_date: '2026-08-20',
    time_period: 'morning',
    distinctive_details: null,
    contact_info: 'student99@campus.edu',
    status: 'open'
  },
  {
    type: 'found',
    item_name: 'Blue Backpack',
    category: 'backpacks_bags',
    description: 'Found a blue backpack near the library entrance.',
    color: 'blue',
    brand: 'Jansport',
    location: 'Library entrance',
    event_date: '2026-08-20',
    time_period: 'afternoon',
    distinctive_details: null,
    contact_info: 'security@campus.edu',
    status: 'open'
  },

  // Pair 6: High Value Distinctive Match (Astronaut sticker Laptop)
  {
    type: 'lost',
    item_name: 'Space Grey MacBook Pro',
    category: 'electronics',
    description: 'MacBook Pro laptop left on the desk in STEM hall room 204.',
    color: 'grey',
    brand: 'Apple',
    location: 'Science building room 204',
    event_date: '2026-08-22',
    time_period: 'morning',
    distinctive_details: 'Yellow NASA astronaut sticker on the lid and small crack on bezel',
    contact_info: 'dev.student@campus.edu',
    status: 'open'
  },
  {
    type: 'found',
    item_name: 'Silver Laptop',
    category: 'electronics',
    description: 'Found an Apple laptop in the engineering science building after 11am lecture.',
    color: 'silver',
    brand: 'Apple',
    location: 'Science building',
    event_date: '2026-08-22',
    time_period: 'afternoon',
    distinctive_details: 'Has an astronaut sticker on cover',
    contact_info: 'stem.admin@campus.edu',
    status: 'open'
  },

  // Unrelated Items
  {
    type: 'lost',
    item_name: 'Car Keys',
    category: 'keys',
    description: 'Set of car keys on a blue lanyard with a Toyota fob.',
    color: 'silver',
    brand: 'Toyota',
    location: 'Parking Lot B',
    event_date: '2026-08-23',
    time_period: 'morning',
    distinctive_details: 'Blue woven lanyard with mini flashlight',
    contact_info: 'driver@campus.edu',
    status: 'open'
  },
  {
    type: 'found',
    item_name: 'Hydro Flask Water Bottle',
    category: 'bottles_mugs',
    description: 'Stainless steel green Hydro Flask found in gymnasium bleachers.',
    color: 'green',
    brand: 'Hydro Flask',
    location: 'Gymnasium sports complex',
    event_date: '2026-08-23',
    time_period: 'afternoon',
    distinctive_details: 'Dented base and mountain stickers',
    contact_info: 'gym.desk@campus.edu',
    status: 'open'
  }
];
