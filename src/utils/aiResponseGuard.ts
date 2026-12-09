export const ALLOWED_SERVICE_IDS = [
  'plumbing-tap',
  'plumbing-drain',
  'plumbing-general',
  'sofa-cleaning',
  'ac-servicing',
  'home-cleaning',
  'bathroom-cleaning',
  'electrical-repair',
  'carpentry-repair',
  'appliance-repair',
  'painting-upgrade',
  'pest-control',
  'wall-panels',
  'water-purifier',
  'smart-lock',
  'salon-women',
  'salon-men',
] as const;

export type AllowedServiceId = (typeof ALLOWED_SERVICE_IDS)[number];
export type GuardLanguage = 'en' | 'hi' | 'hinglish';

const ALLOWED_SERVICE_ID_SET = new Set<string>(ALLOWED_SERVICE_IDS);

export function isAllowedServiceId(value: unknown): value is AllowedServiceId {
  return typeof value === 'string' && ALLOWED_SERVICE_ID_SET.has(value);
}

export interface RawRecommendationCandidate {
  serviceId?: unknown;
  title?: unknown;
  category?: unknown;
  description?: unknown;
}

export interface SanitizedRecommendationItem {
  serviceId: AllowedServiceId;
  title: string;
  category: string;
  description: string;
}

export interface RawRecommendationModelFields {
  summaryTag?: string;
  headline?: string;
  explanation?: string;
  recommendations?: RawRecommendationCandidate[];
  clarificationQuestion?: string;
  clarificationOptions?: unknown[];
}

export function buildUnresolvedRequirement(language: GuardLanguage): {
  headline: string;
  explanation: string;
} {
  if (language === 'hi') {
    return {
      headline: 'इस जरूरत के लिए सही सेवा स्पष्ट नहीं हो पाई',
      explanation:
        'हमने अनुमान से कोई अन्य सेवा नहीं जोड़ी। कृपया अपनी जरूरत थोड़े और स्पष्ट शब्दों में लिखें या सीधे अर्बन कंपनी की सेवाएं देखें।',
    };
  }
  if (language === 'hinglish') {
    return {
      headline: 'Is zaroorat ke liye exact supported service match nahi ho paayi',
      explanation:
        'Humne guess karke koi doosri service nahi chuni. Aap apni zaroorat thode aur clear words mein likh sakte hain ya seedha Urban Company services browse kar sakte hain.',
    };
  }
  return {
    headline: 'We could not match a supported service for this request',
    explanation:
      'Rather than guessing or substituting another service, please describe the specific room or issue in a few more words, or browse Urban Company services directly.',
  };
}

function defaultClarificationSubtitle(language: GuardLanguage): string {
  if (language === 'hi') {
    return 'एक छोटी जानकारी सही सेवा चुनने में मदद करती है।';
  }
  if (language === 'hinglish') {
    return 'Ek chhoti detail sahi service match karne mein madad karti hai.';
  }
  return 'One quick detail helps match you with the right service.';
}

/**
 * Strictly validates AI recommendations against ALLOWED_SERVICE_IDS.
 * NEVER converts an unsupported or unknown serviceId into 'home-cleaning' (or any other service).
 * If no valid catalog service remains, returns a clarification (when allowed & well-formed)
 * or an unresolved ('unsupported') requirement.
 */
export function resolveRecommendationOutcome(params: {
  parsed: RawRecommendationModelFields;
  language: GuardLanguage;
  note: string;
  isFollowUp: boolean;
  latencyMs: number;
}):
  | {
      outcome: 'recommendation';
      language: GuardLanguage;
      originalNote: string;
      summaryTag: string;
      latencyMs: number;
      recommendations: SanitizedRecommendationItem[];
    }
  | {
      outcome: 'clarification';
      language: GuardLanguage;
      originalNote: string;
      summaryTag: string;
      latencyMs: number;
      clarification: {
        question: string;
        subtitle: string;
        options: string[];
      };
    }
  | {
      outcome: 'unsupported';
      language: GuardLanguage;
      originalNote: string;
      summaryTag: string;
      latencyMs: number;
      unsupported: {
        headline: string;
        explanation: string;
      };
    } {
  const { parsed, language, note, isFollowUp, latencyMs } = params;
  const recs = Array.isArray(parsed.recommendations) ? parsed.recommendations.slice(0, 2) : [];

  const sanitizedRecs: SanitizedRecommendationItem[] = [];
  for (const r of recs) {
    if (!r || !isAllowedServiceId(r.serviceId)) continue;
    if (typeof r.title !== 'string' || typeof r.description !== 'string') continue;
    const title = r.title.trim();
    const description = r.description.trim();
    if (!title || !description) continue;
    sanitizedRecs.push({
      serviceId: r.serviceId,
      title,
      category: typeof r.category === 'string' && r.category.trim() ? r.category.trim() : 'Home Care',
      description,
    });
  }

  if (sanitizedRecs.length > 0) {
    return {
      outcome: 'recommendation',
      language,
      originalNote: note,
      summaryTag: parsed.summaryTag || '',
      latencyMs,
      recommendations: sanitizedRecs,
    };
  }

  if (!isFollowUp) {
    const question = parsed.clarificationQuestion?.trim();
    const options = Array.isArray(parsed.clarificationOptions)
      ? parsed.clarificationOptions.map((o) => String(o).trim()).filter(Boolean).slice(0, 4)
      : [];
    if (question && options.length >= 2) {
      return {
        outcome: 'clarification',
        language,
        originalNote: note,
        summaryTag: parsed.summaryTag || '',
        latencyMs,
        clarification: {
          question,
          subtitle: parsed.explanation?.trim() || defaultClarificationSubtitle(language),
          options,
        },
      };
    }
  }

  return {
    outcome: 'unsupported',
    language,
    originalNote: note,
    summaryTag: parsed.summaryTag || '',
    latencyMs,
    unsupported: buildUnresolvedRequirement(language),
  };
}
