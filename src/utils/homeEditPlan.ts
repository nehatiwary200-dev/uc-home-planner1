import {
  DISCOVERY_CARDS,
  findServiceById,
  type DiscoveryCardData,
  type DiscoveryRefinementOption,
} from '../data/catalog';
import type {
  AiRecommendationItem,
  CarePlanItem,
  HomeEditChoice,
  HomeEditState,
  ScheduledSubService,
} from '../types';

export const HOME_EDIT_SCHEMA_VERSION = 3;
export const HOME_EDIT_FIRST_ROUND_COUNT = 4;

const VALID_CARD_IDS = new Set(DISCOVERY_CARDS.map((c) => c.id));
const VALID_CHOICES = new Set<HomeEditChoice>(['skipped', 'selected']);

export const INITIAL_HOME_EDIT_STATE: HomeEditState = {
  schemaVersion: HOME_EDIT_SCHEMA_VERSION,
  phase: 'discover',
  currentIndex: 0,
  selections: {},
  planItems: [],
  dismissedItemIds: [],
  expandedDeck: false,
};

const HAZARDOUS_PATTERN =
  /\b(gas\s*leak|smell\s*(of\s*)?gas|lpg\s*leak|cylinder\s*leak|sparks?\b|sparking|burning\s*(wire|smell|plastic|socket)|short\s*circuit|fire\b|smoke\s*from|electric\s*shock|electrocute|live\s*wire|gas\s*ki\s*badboo|gas\s*smell)\b/i;

export function isHazardousText(text: string): boolean {
  const clean = text.trim();
  if (!clean) return false;
  return HAZARDOUS_PATTERN.test(clean);
}

export const DEFAULT_SAFETY_STEPS = [
  'Keep a safe distance from the affected area and switch off power or gas supply only if safe to do so.',
  'Do not touch exposed wires, ignite flames, or operate switches near a suspected gas leak.',
  'Contact your local emergency helpline or utility provider immediately.',
];

/**
 * Safely migrates persisted Home Planner state without touching unrelated savedNeeds or bookings.
 * Older Home Planner schemas (v1/v2) are cleanly reset to the streamlined v3 initial state.
 */
export function migrateHomeEditState(raw: unknown): HomeEditState {
  if (!raw || typeof raw !== 'object') {
    return INITIAL_HOME_EDIT_STATE;
  }
  const obj = raw as Partial<HomeEditState>;
  if (obj.schemaVersion !== HOME_EDIT_SCHEMA_VERSION) {
    return INITIAL_HOME_EDIT_STATE;
  }

  const validPhase =
    obj.phase === 'discover' || obj.phase === 'selections' ? obj.phase : 'discover';

  const selections: Record<string, HomeEditChoice> = {};
  if (obj.selections && typeof obj.selections === 'object') {
    for (const [k, v] of Object.entries(obj.selections)) {
      if (VALID_CARD_IDS.has(k) && VALID_CHOICES.has(v as HomeEditChoice)) {
        selections[k] = v as HomeEditChoice;
      }
    }
  }

  const dismissedItemIds = Array.isArray(obj.dismissedItemIds)
    ? obj.dismissedItemIds.filter((id): id is string => typeof id === 'string')
    : [];

  const planItems = Array.isArray(obj.planItems)
    ? obj.planItems.filter(
        (item): item is CarePlanItem =>
          Boolean(item) &&
          typeof item === 'object' &&
          VALID_CARD_IDS.has((item as CarePlanItem).categoryId)
      )
    : [];

  const currentIndex =
    typeof obj.currentIndex === 'number' &&
    obj.currentIndex >= 0 &&
    obj.currentIndex <= DISCOVERY_CARDS.length
      ? obj.currentIndex
      : 0;

  return {
    schemaVersion: HOME_EDIT_SCHEMA_VERSION,
    phase: validPhase,
    currentIndex,
    selections,
    planItems,
    dismissedItemIds,
    expandedDeck: Boolean(obj.expandedDeck) || currentIndex > HOME_EDIT_FIRST_ROUND_COUNT,
  };
}

export function getSelectedCards(
  selections: Record<string, HomeEditChoice>
): DiscoveryCardData[] {
  return DISCOVERY_CARDS.filter((card) => selections[card.id] === 'selected');
}

export function getAnsweredCount(selections: Record<string, HomeEditChoice>): number {
  return DISCOVERY_CARDS.filter((card) => Boolean(selections[card.id])).length;
}

export function areRound1CardsAnswered(selections: Record<string, HomeEditChoice>): boolean {
  return DISCOVERY_CARDS.slice(0, HOME_EDIT_FIRST_ROUND_COUNT).every((card) =>
    Boolean(selections[card.id])
  );
}

export function areAllCardsAnswered(selections: Record<string, HomeEditChoice>): boolean {
  return DISCOVERY_CARDS.every((card) => Boolean(selections[card.id]));
}

export function getFirstUnansweredIndex(
  selections: Record<string, HomeEditChoice>,
  limit = DISCOVERY_CARDS.length
): number {
  const slice = DISCOVERY_CARDS.slice(0, limit);
  const idx = slice.findIndex((card) => !selections[card.id]);
  return idx === -1 ? slice.length : idx;
}

/**
 * Builds clean category-level selection rows for "Your selections".
 * - Only includes categories explicitly selected by the customer.
 * - Never includes skipped or unanswered categories.
 * - Preserves multi-service selections and scheduled / reminded state across edits and returns.
 */
export function buildSelectionItems(
  selections: Record<string, HomeEditChoice>,
  previousItems: CarePlanItem[] = [],
  dismissedItemIds: string[] = []
): CarePlanItem[] {
  const prevById = new Map(previousItems.map((item) => [item.id, item]));
  const dismissedSet = new Set(dismissedItemIds);
  const items: CarePlanItem[] = [];

  for (const card of DISCOVERY_CARDS) {
    if (selections[card.id] !== 'selected') continue;
    const id = `sel-${card.id}`;
    if (dismissedSet.has(id)) continue;

    const prev = prevById.get(id);
    items.push({
      id,
      categoryId: card.id,
      title: card.tag,
      category: card.tag,
      suggestion: card.contextualSuggestion,
      image: card.image,
      note: prev?.note || `${card.tag} — selected in Home Planner`,
      status: prev?.status || 'pending',
      serviceId: prev?.serviceId,
      scheduledServiceTitle: prev?.scheduledServiceTitle,
      selectedOptionIds: prev?.selectedOptionIds,
      customOtherText: prev?.customOtherText,
      selectedServices: prev?.selectedServices,
      savedNeedId: prev?.savedNeedId,
      bookingId: prev?.bookingId,
      scheduledSlot: prev?.scheduledSlot,
      reminderLabel: prev?.reminderLabel,
    });
  }

  return items;
}

/**
 * Resolves multiple selected checkboxes within a category into clean, non-overlapping services.
 * Rules:
 * - Combines multi-symptom options only when they share an explicit verified groupKey
 *   (e.g. multiple AC symptoms -> 1 AC Check-up & Servicing visit; multiple electrical fixtures -> 1 Electrician visit).
 * - NEVER automatically combines Full-home cleaning with Kitchen, Bathroom, Sofa, or other cleaning services
 *   unless service coverage is explicitly verified.
 * - Deduplicates verified AI recommendations from "Other" against already selected services
 *   without silently folding distinct cleaning services into Full-home cleaning.
 * - Preserves prior scheduled state on unchanged sub-services when editing selections.
 */
export function resolveSelectedCategoryServices(params: {
  card: DiscoveryCardData;
  selectedOptionIds: string[];
  customOtherText?: string;
  aiRecommendations?: AiRecommendationItem[];
  previousServices?: ScheduledSubService[];
  optionLabelResolver?: (optionId: string, fallback: string) => string;
}): ScheduledSubService[] {
  const {
    card,
    selectedOptionIds,
    customOtherText = '',
    aiRecommendations = [],
    previousServices = [],
    optionLabelResolver = (_id, fallback) => fallback,
  } = params;

  const prevById = new Map(previousServices.map((s) => [s.id, s]));
  const chosenSupported: DiscoveryRefinementOption[] = card.refineOptions.filter(
    (opt) =>
      selectedOptionIds.includes(opt.id) &&
      !opt.unresolved &&
      Boolean(opt.serviceId) &&
      Boolean(findServiceById(opt.serviceId))
  );

  const grouped = new Map<
    string,
    {
      serviceId: string;
      title: string;
      image: string;
      labels: string[];
      descriptions: string[];
    }
  >();

  for (const opt of chosenSupported) {
    const svc = findServiceById(opt.serviceId);
    if (!svc) continue;
    const title = opt.serviceTitle || svc.title;
    // Combine single-visit multi-symptom options only via explicit groupKey; keep distinct services separate
    const key = opt.groupKey || `${svc.id}::${title.toLowerCase()}`;
    const label = optionLabelResolver(opt.id, opt.label);
    const existing = grouped.get(key);
    if (existing) {
      if (!existing.labels.includes(label)) {
        existing.labels.push(label);
      }
      if (opt.serviceDescription) {
        existing.descriptions.push(opt.serviceDescription);
      }
    } else {
      grouped.set(key, {
        serviceId: svc.id,
        title,
        image: opt.serviceImage || svc.image,
        labels: [label],
        descriptions: [opt.serviceDescription || svc.description],
      });
    }
  }

  const results: ScheduledSubService[] = [];
  const coveredServiceIds = new Set<string>();
  const coveredServiceTitleKeys = new Set<string>();

  for (const [key, entry] of grouped.entries()) {
    const svc = findServiceById(entry.serviceId);
    if (!svc) continue;
    const slug = key.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const id = `sub-${card.id}-${slug}`;
    const prev = prevById.get(id);
    const summary = entry.labels.join(', ');
    const description =
      entry.labels.length > 1
        ? `Includes ${summary}. ${svc.description}`
        : entry.descriptions[0] || svc.description;

    coveredServiceIds.add(svc.id);
    coveredServiceTitleKeys.add(`${svc.id}::${entry.title.trim().toLowerCase()}`);
    results.push({
      id,
      serviceId: svc.id,
      title: entry.title,
      category: card.savedCategory,
      description,
      image: entry.image,
      note: `${card.tag}: ${summary}`,
      status: prev?.status || 'pending',
      bookingId: prev?.bookingId,
      savedNeedId: prev?.savedNeedId,
      scheduledSlot: prev?.scheduledSlot,
    });
  }

  // Merge verified AI recommendations from "Other" without duplicating already selected services.
  // For broad 'home-cleaning', match by exact serviceId + title so Full Home Deep Cleaning never
  // absorbs distinct cleaning services (e.g. Kitchen or Balcony cleaning) without verified coverage.
  const cleanOther = customOtherText.trim();
  if (cleanOther && aiRecommendations.length > 0) {
    for (const rec of aiRecommendations) {
      const svc = findServiceById(rec.serviceId);
      if (!svc) continue;

      const recTitle = (rec.title || svc.title).trim();
      const recTitleKey = `${svc.id}::${recTitle.toLowerCase()}`;
      const isDuplicate =
        svc.id === 'home-cleaning'
          ? coveredServiceTitleKeys.has(recTitleKey)
          : coveredServiceIds.has(svc.id);

      if (isDuplicate) {
        const match =
          svc.id === 'home-cleaning'
            ? results.find(
                (r) =>
                  r.serviceId === svc.id &&
                  r.title.trim().toLowerCase() === recTitle.toLowerCase()
              )
            : results.find((r) => r.serviceId === svc.id);
        if (match && !match.note.includes(cleanOther)) {
          match.note = `${match.note} · ${cleanOther}`;
        }
        continue;
      }

      coveredServiceIds.add(svc.id);
      coveredServiceTitleKeys.add(recTitleKey);
      const slug =
        svc.id === 'home-cleaning'
          ? recTitleKey.replace(/[^a-z0-9]+/g, '-')
          : svc.id;
      const id = `sub-${card.id}-ai-${slug}`;
      const prev = prevById.get(id);
      results.push({
        id,
        serviceId: svc.id,
        title: recTitle,
        category: rec.category || card.savedCategory,
        description: rec.description || svc.description,
        image: svc.image,
        note: `${card.tag}: ${cleanOther}`,
        status: prev?.status || 'pending',
        bookingId: prev?.bookingId,
        savedNeedId: prev?.savedNeedId,
        scheduledSlot: prev?.scheduledSlot,
      });
    }
  }

  return results;
}
