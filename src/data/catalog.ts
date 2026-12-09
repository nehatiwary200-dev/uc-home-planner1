import { ASSETS } from './assets';
import type { ServiceCatalogItem } from '../types';

export interface HomeCategoryTile {
  id: string;
  label: string;
  iconKey:
    | 'instahelp'
    | 'salon-women'
    | 'salon-men'
    | 'cleaning-pest'
    | 'wall-panels'
    | 'painting'
    | 'ac-appliance'
    | 'electrician-plumber';
  badge?: string;
  defaultServiceId: string;
}

export interface NativeProductTile {
  id: string;
  label: string;
  iconKey: 'water-purifier' | 'smart-lock' | 'native-ac';
  defaultServiceId: string;
}

export interface DiscoveryRefinementOption {
  id: string;
  label: string;
  serviceId?: string;
  serviceTitle?: string;
  serviceDescription?: string;
  serviceImage?: string;
  /** True when selecting this option requires clarification or custom details rather than direct booking */
  unresolved?: boolean;
  /** Group key to combine related selections cleanly without duplicate cards */
  groupKey?: string;
}

export interface DiscoveryCardData {
  id: string;
  tag: string;
  icon: string;
  question: string;
  contextualSuggestion: string;
  image: string;
  savedCategory: string;
  refineQuestion: string;
  refinePlaceholder: string;
  refineOptions: DiscoveryRefinementOption[];
}

export const HOME_CATEGORIES: HomeCategoryTile[] = [
  {
    id: 'instahelp',
    label: 'InstaHelp by UC',
    iconKey: 'instahelp',
    defaultServiceId: 'home-cleaning',
  },
  {
    id: 'salon-women',
    label: "Women's Salon & Spa",
    iconKey: 'salon-women',
    defaultServiceId: 'salon-women',
  },
  {
    id: 'salon-men',
    label: "Men's Salon & Massage",
    iconKey: 'salon-men',
    defaultServiceId: 'salon-men',
  },
  {
    id: 'cleaning-pest',
    label: 'Cleaning & Pest Control',
    iconKey: 'cleaning-pest',
    badge: 'New',
    defaultServiceId: 'bathroom-cleaning',
  },
  {
    id: 'wall-panels',
    label: 'Wall Panels',
    iconKey: 'wall-panels',
    defaultServiceId: 'wall-panels',
  },
  {
    id: 'painting',
    label: 'Painting & Upgrade',
    iconKey: 'painting',
    defaultServiceId: 'painting-upgrade',
  },
  {
    id: 'ac-appliance',
    label: 'AC & Appliance Repair',
    iconKey: 'ac-appliance',
    defaultServiceId: 'ac-servicing',
  },
  {
    id: 'electrician-plumber',
    label: 'Electrician, Plumber & Carpenter',
    iconKey: 'electrician-plumber',
    defaultServiceId: 'plumbing-tap',
  },
];

export const NATIVE_PRODUCTS: NativeProductTile[] = [
  {
    id: 'native-water-purifier',
    label: 'Native Water Purifier',
    iconKey: 'water-purifier',
    defaultServiceId: 'water-purifier',
  },
  {
    id: 'native-smart-lock',
    label: 'Native Smart Lock',
    iconKey: 'smart-lock',
    defaultServiceId: 'smart-lock',
  },
  {
    id: 'native-ac',
    label: 'Native Air Conditioner',
    iconKey: 'native-ac',
    defaultServiceId: 'ac-servicing',
  },
];

export const DISCOVERY_CARDS: DiscoveryCardData[] = [
  {
    id: 'home-cleaning',
    tag: 'Home cleaning',
    icon: 'cleaning_services',
    question: 'Could your home use a little refresh?',
    contextualSuggestion: 'Could cover bathroom, kitchen, sofa, or full-home cleaning.',
    image: ASSETS.cardHomeCleaning,
    savedCategory: 'Urban Company Cleaning',
    refineQuestion: 'What would you like cleaned?',
    refinePlaceholder: 'e.g. Balcony tiles, mattress, or carpet stains',
    refineOptions: [
      {
        id: 'clean-bathroom',
        label: 'Bathroom cleaning',
        serviceId: 'bathroom-cleaning',
        serviceTitle: 'Intense Bathroom Cleaning',
        serviceDescription:
          'Deep scrubbing for bathroom tiles, fittings, and hard-water stains, subject to service coverage.',
        serviceImage: ASSETS.scrubScrubBanner,
      },
      {
        id: 'clean-kitchen',
        label: 'Kitchen cleaning',
        serviceId: 'home-cleaning',
        serviceTitle: 'Kitchen Deep Cleaning',
        serviceDescription:
          'Focused deep cleaning for kitchen counters, tiles, cabinets, and cooking surfaces, subject to service coverage.',
        serviceImage: ASSETS.cardHomeCleaning,
      },
      {
        id: 'clean-sofa',
        label: 'Sofa cleaning',
        serviceId: 'sofa-cleaning',
        serviceTitle: 'Sofa Cleaning',
        serviceDescription:
          'Vacuuming, fabric shampooing, and moisture extraction to refresh living room seating, subject to service coverage.',
        serviceImage: ASSETS.cardSofaCleaning,
      },
      {
        id: 'clean-full-home',
        label: 'Full-home cleaning',
        serviceId: 'home-cleaning',
        serviceTitle: 'Full Home Deep Cleaning',
        serviceDescription:
          'Deep cleaning across living areas, bedrooms, floors, and accessible surfaces, subject to service coverage.',
        serviceImage: ASSETS.cardHomeCleaning,
      },
      {
        id: 'clean-other',
        label: 'Other',
        unresolved: true,
      },
    ],
  },
  {
    id: 'ac-care',
    tag: 'AC care',
    icon: 'ac_unit',
    question: 'Is your AC keeping you comfortable?',
    contextualSuggestion: 'Options include routine servicing, cooling checks, or leak inspection.',
    image: ASSETS.cardAcServicing,
    savedCategory: 'Urban Company AC & Appliances',
    refineQuestion: 'What does your AC need?',
    refinePlaceholder: 'e.g. Bedroom split AC, unusual noise, or dusty smell',
    refineOptions: [
      {
        id: 'ac-regular',
        label: 'Regular servicing',
        serviceId: 'ac-servicing',
        serviceTitle: 'AC Check-up & Servicing',
        serviceDescription:
          'Routine filter and cooling coil servicing to keep airflow clean and steady, subject to service coverage.',
        serviceImage: ASSETS.cardAcServicing,
        groupKey: 'ac-servicing',
      },
      {
        id: 'ac-cooling',
        label: 'Cooling issue',
        serviceId: 'ac-servicing',
        serviceTitle: 'AC Check-up & Servicing',
        serviceDescription:
          'Technician check-up for weak cooling, airflow, and thermostat performance, subject to service coverage.',
        serviceImage: ASSETS.cardAcServicing,
        groupKey: 'ac-servicing',
      },
      {
        id: 'ac-leakage',
        label: 'Water leakage',
        serviceId: 'ac-servicing',
        serviceTitle: 'AC Check-up & Servicing',
        serviceDescription:
          'Inspection of the drain pipe, indoor coil, and unit alignment to address water leakage, subject to service coverage.',
        serviceImage: ASSETS.cardAcServicing,
        groupKey: 'ac-servicing',
      },
      {
        id: 'ac-other',
        label: 'Other issue',
        unresolved: true,
      },
    ],
  },
  {
    id: 'plumbing',
    tag: 'Plumbing',
    icon: 'water_drop',
    question: 'Are your taps and drains working well?',
    contextualSuggestion: 'Covers leaking taps, blocked drains, or fixture checks.',
    image: ASSETS.cardPlumbingTap,
    savedCategory: 'Urban Company Plumbing',
    refineQuestion: 'What needs attention?',
    refinePlaceholder: 'e.g. Low water pressure or flush tank running continuously',
    refineOptions: [
      {
        id: 'plumb-leak',
        label: 'Leaking tap',
        serviceId: 'plumbing-tap',
        serviceTitle: 'Plumbing — Tap Repair',
        serviceDescription:
          'A plumber can inspect the leaking tap or pipe joint and address the issue, subject to service coverage.',
        serviceImage: ASSETS.cardPlumbingTap,
      },
      {
        id: 'plumb-drain',
        label: 'Blocked drain',
        serviceId: 'plumbing-drain',
        serviceTitle: 'Plumbing — Drain Unclogging',
        serviceDescription:
          'A plumber can check the slow or blocked drain and clear the blockage, subject to service coverage.',
        serviceImage: ASSETS.cardPlumbingTap,
      },
      {
        id: 'plumb-fittings',
        label: 'Fittings',
        serviceId: 'plumbing-general',
        serviceTitle: 'Plumbing — General Inspection',
        serviceDescription:
          'A plumber can inspect or adjust bathroom and kitchen taps, valves, and fittings, subject to service coverage.',
        serviceImage: ASSETS.cardPlumbingTap,
      },
      {
        id: 'plumb-other',
        label: 'Other issue',
        unresolved: true,
      },
    ],
  },
  {
    id: 'appliance-care',
    tag: 'Appliance care',
    icon: 'kitchen',
    question: 'Is everything running smoothly?',
    contextualSuggestion: 'Includes washing machine, fridge, microwave, or geyser checks.',
    image: ASSETS.cardApplianceCare,
    savedCategory: 'Urban Company Appliances',
    refineQuestion: 'Which appliance needs attention?',
    refinePlaceholder: 'e.g. Chimney, dishwasher, or specific error code',
    refineOptions: [
      {
        id: 'app-washer',
        label: 'Washing machine',
        serviceId: 'appliance-repair',
        serviceTitle: 'Washing Machine Check-up & Repair',
        serviceDescription:
          'A technician can inspect your washing machine and advise on repair options, subject to service coverage.',
        serviceImage: ASSETS.cardApplianceCare,
      },
      {
        id: 'app-fridge',
        label: 'Refrigerator',
        serviceId: 'appliance-repair',
        serviceTitle: 'Refrigerator Check-up & Repair',
        serviceDescription:
          'A technician can check your refrigerator cooling, seal, and compressor performance, subject to service coverage.',
        serviceImage: ASSETS.cardApplianceCare,
      },
      {
        id: 'app-microwave',
        label: 'Microwave',
        serviceId: 'appliance-repair',
        serviceTitle: 'Microwave Check-up & Repair',
        serviceDescription:
          'A technician can inspect heating, turntable, or keypad issues on your microwave, subject to service coverage.',
        serviceImage: ASSETS.cardApplianceCare,
      },
      {
        id: 'app-geyser',
        label: 'Geyser',
        serviceId: 'appliance-repair',
        serviceTitle: 'Geyser Check-up & Repair',
        serviceDescription:
          'A technician can inspect geyser heating, thermostat, and water flow safely, subject to service coverage.',
        serviceImage: ASSETS.cardApplianceCare,
      },
      {
        id: 'app-other',
        label: 'Other issue',
        unresolved: true,
      },
    ],
  },
  {
    id: 'carpentry',
    tag: 'Carpentry',
    icon: 'carpenter',
    question: 'Anything around your home that needs fixing?',
    contextualSuggestion: 'Covers doors, locks, hinges, or furniture fittings.',
    image: ASSETS.cardCarpentryCare,
    savedCategory: 'Urban Company Carpentry',
    refineQuestion: 'What needs attention?',
    refinePlaceholder: 'e.g. Wardrobe drawer channel or curtain rod mounting',
    refineOptions: [
      {
        id: 'carp-door',
        label: 'Door or lock',
        serviceId: 'carpentry-repair',
        serviceTitle: 'Carpentry — Door & Furniture Repair',
        serviceDescription:
          'A carpenter can align jammed doors and check latches or locks, subject to service coverage.',
        serviceImage: ASSETS.cardCarpentryCare,
        groupKey: 'carpentry-repair',
      },
      {
        id: 'carp-furniture',
        label: 'Furniture',
        serviceId: 'carpentry-repair',
        serviceTitle: 'Carpentry — Door & Furniture Repair',
        serviceDescription:
          'A carpenter can repair loose joints, drawers, or wooden furniture fittings, subject to service coverage.',
        serviceImage: ASSETS.cardCarpentryCare,
        groupKey: 'carpentry-repair',
      },
      {
        id: 'carp-hinges',
        label: 'Hinges or fittings',
        serviceId: 'carpentry-repair',
        serviceTitle: 'Carpentry — Door & Furniture Repair',
        serviceDescription:
          'A carpenter can tighten or replace cabinet hinges, handles, and door fittings, subject to service coverage.',
        serviceImage: ASSETS.cardCarpentryCare,
        groupKey: 'carpentry-repair',
      },
      {
        id: 'carp-other',
        label: 'Other issue',
        unresolved: true,
      },
    ],
  },
  {
    id: 'electrical',
    tag: 'Electrical',
    icon: 'bolt',
    question: 'Are your lights, fans and switches working properly?',
    contextualSuggestion: 'Covers fans, lights, switches, or wall socket checks.',
    image: ASSETS.cardElectricalCare,
    savedCategory: 'Urban Company Electrical',
    refineQuestion: 'What needs attention?',
    refinePlaceholder: 'e.g. Regulator not changing speed or balcony light flickering',
    refineOptions: [
      {
        id: 'elec-fan',
        label: 'Fan',
        serviceId: 'electrical-repair',
        serviceTitle: 'Electrician — Switch & Fixture Repair',
        serviceDescription:
          'An electrician can check your ceiling or exhaust fan, regulator, and wiring point safely, subject to service coverage.',
        serviceImage: ASSETS.cardElectricalCare,
        groupKey: 'electrical-repair',
      },
      {
        id: 'elec-lights',
        label: 'Lights',
        serviceId: 'electrical-repair',
        serviceTitle: 'Electrician — Switch & Fixture Repair',
        serviceDescription:
          'An electrician can inspect flickering lights, holders, or fixture connections safely, subject to service coverage.',
        serviceImage: ASSETS.cardElectricalCare,
        groupKey: 'electrical-repair',
      },
      {
        id: 'elec-switches',
        label: 'Switches or sockets',
        serviceId: 'electrical-repair',
        serviceTitle: 'Electrician — Switch & Fixture Repair',
        serviceDescription:
          'An electrician can check loose switches, wall sockets, and board connections safely, subject to service coverage.',
        serviceImage: ASSETS.cardElectricalCare,
        groupKey: 'electrical-repair',
      },
      {
        id: 'elec-other',
        label: 'Other issue',
        unresolved: true,
      },
    ],
  },
  {
    id: 'beauty-grooming',
    tag: 'Beauty and salon',
    icon: 'spa',
    question: 'Time for a little self-care?',
    contextualSuggestion: "At-home women's salon or men's grooming care.",
    image: ASSETS.cardBeautyGrooming,
    savedCategory: 'Urban Company Beauty',
    refineQuestion: 'What kind of care would you like to schedule?',
    refinePlaceholder: 'e.g. Haircut, facial, or relaxing massage at home',
    refineOptions: [
      {
        id: 'beauty-women',
        label: "Women's salon",
        serviceId: 'salon-women',
        serviceTitle: "Women's Salon & Spa at Home",
        serviceDescription:
          'Hygienic at-home salon and spa care with single-use consumables, subject to service coverage.',
        serviceImage: ASSETS.cardBeautyGrooming,
      },
      {
        id: 'beauty-men',
        label: "Men's grooming",
        serviceId: 'salon-men',
        serviceTitle: "Men's Salon & Massage at Home",
        serviceDescription:
          'Convenient at-home haircut, beard grooming, or relaxing massage, subject to service coverage.',
        serviceImage: ASSETS.cardBeautyGrooming,
      },
      {
        id: 'beauty-other',
        label: 'Other',
        unresolved: true,
      },
    ],
  },
  {
    id: 'pest-control',
    tag: 'Pest control',
    icon: 'shield',
    question: 'Noticed any unwanted visitors at home?',
    contextualSuggestion: 'Targeted checks for cockroaches, ants, or general home pests.',
    image: ASSETS.cardPestControl,
    savedCategory: 'Urban Company Pest Control',
    refineQuestion: 'What have you noticed?',
    refinePlaceholder: 'e.g. Near kitchen sink, pantry, or balcony',
    refineOptions: [
      {
        id: 'pest-cockroaches',
        label: 'Cockroaches',
        serviceId: 'pest-control',
        serviceTitle: 'General Pest Control',
        serviceDescription:
          'Targeted odourless gel and crevice treatment for cockroaches in kitchen and utility areas, subject to service coverage.',
        serviceImage: ASSETS.cardPestControl,
        groupKey: 'pest-control',
      },
      {
        id: 'pest-ants',
        label: 'Ants',
        serviceId: 'pest-control',
        serviceTitle: 'General Pest Control',
        serviceDescription:
          'Targeted home treatment for ants around kitchen surfaces, entries, and cabinets, subject to service coverage.',
        serviceImage: ASSETS.cardPestControl,
        groupKey: 'pest-control',
      },
      {
        id: 'pest-other',
        label: 'Other pests',
        unresolved: true,
      },
    ],
  },
];

export const SERVICE_CATALOG: Record<string, ServiceCatalogItem> = {
  'plumbing-tap': {
    id: 'plumbing-tap',
    title: 'Plumbing — Tap Repair',
    category: 'Urban Company Plumbing',
    homeCategoryId: 'electrician-plumber',
    description: 'A plumber can inspect the tap and address the leak, subject to service coverage.',
    image: ASSETS.cardPlumbingTap,
    estimatedDuration: '30–45 mins (simulated)',
    includedHighlights: [
      'Inspection of washer, spindle, and mixer joint',
      'Leak sealing or part replacement assessment',
      'Post-repair water flow check',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'plumbing-drain': {
    id: 'plumbing-drain',
    title: 'Plumbing — Drain Unclogging',
    category: 'Urban Company Plumbing',
    homeCategoryId: 'electrician-plumber',
    description: 'A plumber can check the sink drain and clear blockages, subject to service coverage.',
    image: ASSETS.cardPlumbingTap,
    estimatedDuration: '30–60 mins (simulated)',
    includedHighlights: [
      'Trap and pipe blockage inspection',
      'Safe mechanical clearing of slow drains',
      'Drainage flow test after clearing',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'plumbing-general': {
    id: 'plumbing-general',
    title: 'Plumbing — General Inspection',
    category: 'Urban Company Plumbing',
    homeCategoryId: 'electrician-plumber',
    description: 'A plumber can inspect fittings, pipes, and fixtures around your home, subject to service coverage.',
    image: ASSETS.cardPlumbingTap,
    estimatedDuration: '45 mins (simulated)',
    includedHighlights: [
      'Leak and pressure inspection across fixtures',
      'Clear recommendation on needed spare parts',
      'Tidy workspace cleanup after inspection',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'sofa-cleaning': {
    id: 'sofa-cleaning',
    title: 'Sofa Cleaning',
    category: 'Urban Company Cleaning',
    homeCategoryId: 'cleaning-pest',
    description: 'A cleaning specialist can vacuum, shampoo, and refresh living room seating, subject to service coverage.',
    image: ASSETS.cardSofaCleaning,
    estimatedDuration: '60–90 mins (simulated)',
    includedHighlights: [
      'Dry vacuuming to lift surface dust and crumbs',
      'Gentle fabric shampooing and spot treatment',
      'Moisture extraction for faster drying',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'ac-servicing': {
    id: 'ac-servicing',
    title: 'AC Check-up & Servicing',
    category: 'Urban Company AC & Appliances',
    homeCategoryId: 'ac-appliance',
    description: 'A technician can inspect cooling performance, clean filters, and check airflow, subject to service coverage.',
    image: ASSETS.cardAcServicing,
    estimatedDuration: '45–60 mins (simulated)',
    includedHighlights: [
      'Filter and cooling coil cleaning',
      'Airflow, thermostat, and drain line check',
      'Pre- and post-service cooling review',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'home-cleaning': {
    id: 'home-cleaning',
    title: 'Full Home Deep Cleaning',
    category: 'Urban Company Cleaning',
    homeCategoryId: 'cleaning-pest',
    description: 'A home cleaning team can refresh living areas, floors, and surfaces before guests or routine upkeep, subject to service coverage.',
    image: ASSETS.cardHomeCleaning,
    estimatedDuration: '3–4 hours (simulated)',
    includedHighlights: [
      'Living room, bedroom, and floor deep cleaning',
      'Dusting of accessible fixtures and surfaces',
      'Kitchen and bathroom surface sanitisation',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'bathroom-cleaning': {
    id: 'bathroom-cleaning',
    title: 'Intense Bathroom Cleaning',
    category: 'Urban Company Cleaning',
    homeCategoryId: 'cleaning-pest',
    description: 'Rotary machine scrubbing for bathroom tiles, fittings, and hard-water stains, subject to service coverage.',
    image: ASSETS.scrubScrubBanner,
    estimatedDuration: '60 mins per bathroom (simulated)',
    includedHighlights: [
      'Power-brush scrubbing of tile walls and floor',
      'Hard-water stain removal on taps and glass',
      'Basin, mirror, and fixture sanitisation',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'electrical-repair': {
    id: 'electrical-repair',
    title: 'Electrician — Switch & Fixture Repair',
    category: 'Urban Company Electrical',
    homeCategoryId: 'electrician-plumber',
    description: 'An electrician can inspect loose switches, sockets, fans, or lighting points safely, subject to service coverage.',
    image: ASSETS.cardElectricalCare,
    estimatedDuration: '30–45 mins (simulated)',
    includedHighlights: [
      'Safety check of switchboard and wiring point',
      'Repair or replacement of faulty switches or sockets',
      'Testing after completion',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'carpentry-repair': {
    id: 'carpentry-repair',
    title: 'Carpentry — Door & Furniture Repair',
    category: 'Urban Company Carpentry',
    homeCategoryId: 'electrician-plumber',
    description: 'A carpenter can fix loose hinges, jammed doors, latches, or furniture fittings, subject to service coverage.',
    image: ASSETS.cardCarpentryCare,
    estimatedDuration: '45 mins (simulated)',
    includedHighlights: [
      'Hinge, lock, and drawer channel adjustment',
      'Alignment of wooden doors and cabinets',
      'Clean finish around the work area',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'appliance-repair': {
    id: 'appliance-repair',
    title: 'Appliance Check-up & Repair',
    category: 'Urban Company Appliances',
    homeCategoryId: 'ac-appliance',
    description: 'A technician can inspect your home appliance and identify repair options, subject to service coverage.',
    image: ASSETS.cardApplianceCare,
    estimatedDuration: '45–60 mins (simulated)',
    includedHighlights: [
      'Diagnostic check of washing machine, fridge, microwave, or geyser',
      'Transparent assessment before any part change',
      'Operational test run',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'painting-upgrade': {
    id: 'painting-upgrade',
    title: 'Home Painting & Touch-up',
    category: 'Urban Company Painting',
    homeCategoryId: 'painting',
    description: 'A painting specialist can assess walls, damp patches, or room refreshes, subject to service coverage.',
    image: ASSETS.cardHomeCleaning,
    estimatedDuration: 'Site consultation (simulated)',
    includedHighlights: [
      'Wall surface and dampness evaluation',
      'Shade and finish guidance',
      'Covered furniture protection planning',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'pest-control': {
    id: 'pest-control',
    title: 'General Pest Control',
    category: 'Urban Company Pest Control',
    homeCategoryId: 'cleaning-pest',
    description: 'Targeted treatment for cockroaches, ants, and kitchen pests, subject to service coverage.',
    image: ASSETS.cardPestControl,
    estimatedDuration: '45–60 mins (simulated)',
    includedHighlights: [
      'Odourless gel and crevice application',
      'Kitchen cabinets and utility area focus',
      'Post-service upkeep precautions shared',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'wall-panels': {
    id: 'wall-panels',
    title: 'Wall Panels Consultation',
    category: 'Urban Company Decor',
    homeCategoryId: 'wall-panels',
    description: 'Explore acoustic wood slats and decorative wall panel installation for living spaces, subject to service coverage.',
    image: ASSETS.cardSofaCleaning,
    estimatedDuration: '45 mins visit (simulated)',
    includedHighlights: [
      'Wall measurement and finish samples',
      'Layout recommendation for TV or accent wall',
      'Installation timeline walkthrough',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'water-purifier': {
    id: 'water-purifier',
    title: 'Native Water Purifier Service',
    category: 'Native Smart Products',
    homeCategoryId: 'native',
    description: 'Schedule a demo, filter check, or servicing for Native RO water purifiers, subject to service coverage.',
    image: ASSETS.cardPlumbingTap,
    estimatedDuration: '45 mins (simulated)',
    includedHighlights: [
      'TDS and water quality check',
      'Filter health inspection',
      'Smart app pairing support',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'smart-lock': {
    id: 'smart-lock',
    title: 'Native Smart Lock Installation',
    category: 'Native Smart Products',
    homeCategoryId: 'native',
    description: 'Door compatibility review and installation for Native Smart Door Locks, subject to service coverage.',
    image: ASSETS.cardCarpentryCare,
    estimatedDuration: '60 mins (simulated)',
    includedHighlights: [
      'Door thickness and frame check',
      'Precision lock fitting and alignment',
      'PIN, fingerprint, and key setup walkthrough',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'salon-women': {
    id: 'salon-women',
    title: "Women's Salon & Spa at Home",
    category: 'Urban Company Beauty',
    homeCategoryId: 'salon-women',
    description: 'Hygienic at-home salon care with single-use consumables, subject to service coverage.',
    image: ASSETS.cardBeautyGrooming,
    estimatedDuration: '60–90 mins (simulated)',
    includedHighlights: [
      'Sealed, brand-name products',
      'Setup and cleanup handled at home',
      'Flexible at-home time slots',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
  'salon-men': {
    id: 'salon-men',
    title: "Men's Salon & Massage at Home",
    category: 'Urban Company Grooming',
    homeCategoryId: 'salon-men',
    description: 'Haircut, beard grooming, or relaxing massage at home, subject to service coverage.',
    image: ASSETS.cardBeautyGrooming,
    estimatedDuration: '45–60 mins (simulated)',
    includedHighlights: [
      'Sanitised tools and disposable capes',
      'Clean post-service sweep',
      'Convenient home scheduling',
    ],
    externalUrl: 'https://www.urbancompany.com',
  },
};

export const SPOTLIGHT_SERVICE_IDS = [
  'bathroom-cleaning',
  'plumbing-tap',
  'ac-servicing',
  'sofa-cleaning',
];

/**
 * Safe catalog lookup — returns null if the service ID is unsupported.
 * Never substitutes an unrelated fallback service.
 */
export function findServiceById(id?: string): ServiceCatalogItem | null {
  if (id && SERVICE_CATALOG[id]) {
    return SERVICE_CATALOG[id];
  }
  return null;
}

export function getServiceById(id?: string): ServiceCatalogItem {
  return findServiceById(id) || SERVICE_CATALOG['home-cleaning'];
}
