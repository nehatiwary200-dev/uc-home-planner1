export type Language = 'en' | 'hi' | 'hinglish';

export type ScreenName =
  | 'splash'
  | 'home'
  | 'home-edit'
  | 'describe-need'
  | 'ai-loading'
  | 'ai-clarification'
  | 'ai-recommendation'
  | 'ai-no-service'
  | 'ai-unsupported'
  | 'ai-hazardous'
  | 'ai-error'
  | 'service-handoff'
  | 'booking-select'
  | 'booking-placed'
  | 'booking-confirmation'
  | 'reminder'
  | 'for-your-home'
  | 'dev-workspace';

export type HomeTab = 'uc' | 'househelp' | 'beauty' | 'native' | 'cleaning' | 'repairs';

export interface ServiceCatalogItem {
  id: string;
  title: string;
  category: string;
  homeCategoryId: string;
  description: string;
  image: string;
  estimatedDuration: string;
  includedHighlights: string[];
  externalUrl: string;
}

export interface AiRecommendationItem {
  serviceId: string;
  title: string;
  category: string;
  description: string;
}

export interface AiResult {
  outcome: 'recommendation' | 'clarification' | 'no_service_needed' | 'unsupported' | 'hazardous';
  language: Language;
  originalNote: string;
  summaryTag?: string;
  latencyMs?: number;
  attempts?: number;
  recommendations?: AiRecommendationItem[];
  clarification?: {
    question: string;
    subtitle: string;
    options: string[];
  };
  noService?: {
    headline: string;
    explanation: string;
    tipTitle: string;
    tipBody: string;
  };
  unsupported?: {
    headline: string;
    explanation: string;
  };
  hazardous?: {
    headline: string;
    explanation: string;
    safetySteps: string[];
  };
}

export interface SavedNeed {
  id: string;
  serviceId?: string;
  title: string;
  category: string;
  note: string;
  description?: string;
  image: string;
  savedAt: string;
  source: 'ai' | 'home-edit' | 'no-service';
  status: 'saved' | 'booking_placed';
  reminderDateISO?: string;
  reminderLabel?: string;
  reminderConfirmed?: boolean;
}

export interface SimulatedBooking {
  id: string;
  bookingCode: string;
  serviceId: string;
  serviceTitle: string;
  category: string;
  dateLabel: string;
  timeSlot: string;
  address: string;
  status: 'PLACED';
  createdAt: string;
  originalNote?: string;
  linkedSavedNeedId?: string;
  sourcePlanItemId?: string;
  sourceSubServiceId?: string;
  returnToScreen?: ScreenName;
}

export interface BookingDraft {
  serviceId: string;
  serviceTitle: string;
  category: string;
  description: string;
  image: string;
  originalNote?: string;
  linkedSavedNeedId?: string;
  sourcePlanItemId?: string;
  sourceSubServiceId?: string;
  returnToScreen?: ScreenName;
  fromHandoff?: boolean;
}

export interface PendingReminderDraft {
  planItemId?: string;
  serviceId?: string;
  title: string;
  category: string;
  note: string;
  description?: string;
  image: string;
  source: 'ai' | 'home-edit' | 'no-service';
  returnToScreen?: ScreenName;
}

export type HomeEditPhase = 'discover' | 'selections';
export type HomeEditChoice = 'skipped' | 'selected';

export interface ScheduledSubService {
  id: string;
  serviceId: string;
  title: string;
  category: string;
  description: string;
  image: string;
  note: string;
  status: 'pending' | 'scheduled';
  bookingId?: string;
  savedNeedId?: string;
  scheduledSlot?: string;
}

export interface CarePlanItem {
  id: string;
  categoryId: string;
  title: string;
  category: string;
  suggestion: string;
  image: string;
  note: string;
  status: 'pending' | 'scheduled' | 'reminded';
  serviceId?: string;
  scheduledServiceTitle?: string;
  selectedOptionIds?: string[];
  customOtherText?: string;
  selectedServices?: ScheduledSubService[];
  savedNeedId?: string;
  bookingId?: string;
  scheduledSlot?: string;
  reminderLabel?: string;
}

export interface HomeEditState {
  schemaVersion: number;
  phase: HomeEditPhase;
  currentIndex: number;
  selections: Record<string, HomeEditChoice>;
  planItems: CarePlanItem[];
  dismissedItemIds: string[];
  expandedDeck?: boolean;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'neutral' | 'success' | 'primary';
  undoLabel?: string;
  onUndo?: () => void;
}
