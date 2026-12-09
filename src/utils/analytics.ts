export type AnalyticsEventName =
  | 'discovery_shown'
  | 'discovery_engaged'
  | 'discovery_dismissed'
  | 'home_edit_started'
  | 'home_edit_completed'
  | 'home_edit_abandoned'
  | 'home_edit_action'
  | 'home_edit_refinement_completed'
  | 'explore_more_tapped'
  | 'discover_round1_completed'
  | 'discover_skip_all'
  | 'care_plan_viewed'
  | 'care_plan_schedule_clicked'
  | 'future_need_saved'
  | 'need_identified'
  | 'ai_outcome'
  | 'ai_failure'
  | 'recommendation_not_for_me'
  | 'service_handoff_opened'
  | 'simulated_booking_placed'
  | 'need_saved'
  | 'reminder_created'
  | 'reminder_edited'
  | 'reminder_removed'
  | 'ics_exported'
  | 'voice_started'
  | 'voice_stopped'
  | 'voice_error'
  | 'task_completed';

export interface AnalyticsEvent {
  id: string;
  name: AnalyticsEventName;
  timestamp: string;
  props: Record<string, string | number | boolean | undefined>;
}

const ANALYTICS_STORAGE_KEY = 'uc_v5_mvp_analytics_events';
const MAX_EVENTS = 500;

let cachedEvents: AnalyticsEvent[] | null = null;
let flushTimer: ReturnType<typeof setTimeout> | null = null;
const taskTimers = new Map<string, number>();

function loadEvents(): AnalyticsEvent[] {
  if (cachedEvents) return cachedEvents;
  try {
    const raw = localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        cachedEvents = parsed as AnalyticsEvent[];
        return cachedEvents;
      }
    }
  } catch {
    // Ignore storage read issues
  }
  cachedEvents = [];
  return cachedEvents;
}

function scheduleFlush(): void {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    try {
      if (cachedEvents) {
        localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(cachedEvents));
      }
    } catch {
      // Ignore storage quota issues
    }
  }, 250);
}

/**
 * Zero-render lightweight client event tracker.
 * Stored strictly in browser localStorage (never aggregated across customers).
 * Never log raw personal text or free-text customer descriptions.
 */
export function trackEvent(
  name: AnalyticsEventName,
  props: Record<string, string | number | boolean | undefined> = {}
): void {
  const list = loadEvents();
  const entry: AnalyticsEvent = {
    id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    timestamp: new Date().toISOString(),
    props,
  };
  list.push(entry);
  if (list.length > MAX_EVENTS) {
    list.splice(0, list.length - MAX_EVENTS);
  }
  scheduleFlush();
}

export function markTaskStart(taskKey: string): void {
  taskTimers.set(taskKey, performance.now());
}

export function recordTaskComplete(
  taskKey: string,
  taskType: string,
  extraProps: Record<string, string | number | boolean | undefined> = {}
): void {
  const started = taskTimers.get(taskKey);
  if (typeof started !== 'number') return;
  taskTimers.delete(taskKey);
  const durationMs = Math.max(0, Math.round(performance.now() - started));
  trackEvent('task_completed', {
    taskType,
    durationMs,
    ...extraProps,
  });
}

export function getAnalyticsEvents(): AnalyticsEvent[] {
  return [...loadEvents()];
}

export function clearAnalyticsEvents(): void {
  cachedEvents = [];
  taskTimers.clear();
  try {
    localStorage.removeItem(ANALYTICS_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export interface AnalyticsSummary {
  totalEvents: number;
  discoveryAppOpenShown: number;
  discoveryAppOpenEngaged: number;
  discoveryAppOpenDismissed: number;
  discoveryPostBookingShown: number;
  discoveryPostBookingEngaged: number;
  discoveryPostBookingDismissed: number;
  homeEditStarted: number;
  homeEditCompleted: number;
  homeEditAbandoned: number;
  homeEditAllGood: number;
  homeEditMaybeLater: number;
  homeEditNeedHelp: number;
  homeEditRefinementsCompleted: number;
  exploreMoreTapped: number;
  discoverRound1Completed: number;
  discoverSkipAll: number;
  carePlanViews: number;
  carePlanScheduleIntents: number;
  futureNeedsSaved: number;
  needsIdentified: number;
  aiRecommendations: number;
  aiClarifications: number;
  aiNoServiceNeeded: number;
  aiUnsupported: number;
  aiHazardous: number;
  aiFailures: number;
  recommendationNotForMe: number;
  avgAiLatencyMs: number | null;
  serviceHandoffs: number;
  simulatedBookingsPlaced: number;
  savedNeedsCount: number;
  remindersCreated: number;
  remindersEdited: number;
  remindersRemoved: number;
  icsExported: number;
  voiceStarts: number;
  voiceErrors: number;
  medianTaskCompletionMs: number | null;
}

export function getAnalyticsSummary(): AnalyticsSummary {
  const events = loadEvents();
  const count = (
    name: AnalyticsEventName,
    predicate?: (e: AnalyticsEvent) => boolean
  ): number => events.filter((e) => e.name === name && (!predicate || predicate(e))).length;

  const aiLatencies = events
    .filter((e) => e.name === 'ai_outcome' && typeof e.props.latencyMs === 'number')
    .map((e) => Number(e.props.latencyMs));

  const taskDurations = events
    .filter((e) => e.name === 'task_completed' && typeof e.props.durationMs === 'number')
    .map((e) => Number(e.props.durationMs))
    .sort((a, b) => a - b);

  const avgAiLatencyMs =
    aiLatencies.length > 0
      ? Math.round(aiLatencies.reduce((a, b) => a + b, 0) / aiLatencies.length)
      : null;

  const medianTaskCompletionMs =
    taskDurations.length > 0
      ? taskDurations[Math.floor(taskDurations.length / 2)]
      : null;

  return {
    totalEvents: events.length,
    discoveryAppOpenShown: count('discovery_shown', (e) => e.props.surface === 'app_open'),
    discoveryAppOpenEngaged: count('discovery_engaged', (e) => e.props.surface === 'app_open'),
    discoveryAppOpenDismissed: count('discovery_dismissed', (e) => e.props.surface === 'app_open'),
    discoveryPostBookingShown: count('discovery_shown', (e) => e.props.surface === 'post_booking'),
    discoveryPostBookingEngaged: count('discovery_engaged', (e) => e.props.surface === 'post_booking'),
    discoveryPostBookingDismissed: count('discovery_dismissed', (e) => e.props.surface === 'post_booking'),
    homeEditStarted: count('home_edit_started'),
    homeEditCompleted: count('home_edit_completed'),
    homeEditAbandoned: count('home_edit_abandoned'),
    homeEditAllGood: count(
      'home_edit_action',
      (e) => e.props.action === 'skipped' || e.props.action === 'all_good'
    ),
    homeEditMaybeLater: count('home_edit_action', (e) => e.props.action === 'maybe_later'),
    homeEditNeedHelp: count(
      'home_edit_action',
      (e) => e.props.action === 'selected' || e.props.action === 'need_help'
    ),
    homeEditRefinementsCompleted: count('home_edit_refinement_completed'),
    exploreMoreTapped: count('explore_more_tapped'),
    discoverRound1Completed: count('discover_round1_completed'),
    discoverSkipAll: count('discover_skip_all'),
    carePlanViews: count('care_plan_viewed'),
    carePlanScheduleIntents: count('care_plan_schedule_clicked'),
    futureNeedsSaved: count('future_need_saved'),
    needsIdentified: count('need_identified'),
    aiRecommendations: count('ai_outcome', (e) => e.props.outcome === 'recommendation'),
    aiClarifications: count('ai_outcome', (e) => e.props.outcome === 'clarification'),
    aiNoServiceNeeded: count('ai_outcome', (e) => e.props.outcome === 'no_service_needed'),
    aiUnsupported: count('ai_outcome', (e) => e.props.outcome === 'unsupported'),
    aiHazardous: count('ai_outcome', (e) => e.props.outcome === 'hazardous'),
    aiFailures: count('ai_failure'),
    recommendationNotForMe: count('recommendation_not_for_me'),
    avgAiLatencyMs,
    serviceHandoffs: count('service_handoff_opened'),
    simulatedBookingsPlaced: count('simulated_booking_placed'),
    savedNeedsCount: count('need_saved'),
    remindersCreated: count('reminder_created'),
    remindersEdited: count('reminder_edited'),
    remindersRemoved: count('reminder_removed'),
    icsExported: count('ics_exported'),
    voiceStarts: count('voice_started'),
    voiceErrors: count('voice_error'),
    medianTaskCompletionMs,
  };
}

export function exportAnalyticsCsv(): void {
  const events = loadEvents();
  const escape = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const lines = [
    [
      'id',
      'timestamp',
      'event_name',
      'recommendation_not_for_me',
      'explore_more_tapped',
      'discover_round1_completed',
      'discover_skip_all',
      'properties_json',
    ].join(','),
    ...events.map((e) =>
      [
        escape(e.id),
        escape(e.timestamp),
        escape(e.name),
        escape(e.name === 'recommendation_not_for_me' ? 1 : 0),
        escape(e.name === 'explore_more_tapped' ? 1 : 0),
        escape(e.name === 'discover_round1_completed' ? 1 : 0),
        escape(e.name === 'discover_skip_all' ? 1 : 0),
        escape(JSON.stringify(e.props)),
      ].join(',')
    ),
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `uc-mvp-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
