import React, { useMemo, useRef, useState } from 'react';
import { BottomSafeArea, StatusBar } from '../components/MobilePrimitives';
import { useAppState } from '../context/AppStateContext';
import type { AiResult } from '../types';
import {
  clearAnalyticsEvents,
  exportAnalyticsCsv,
  getAnalyticsEvents,
  getAnalyticsSummary,
} from '../utils/analytics';
import {
  computeEvalMetrics,
  downloadGoldenCsvTemplate,
  evaluateSingleResponse,
  exportEvalResultsCsv,
  parseGoldenDatasetCsv,
  SAMPLE_GOLDEN_CASES,
  type EvalRowResult,
  type GoldenTestCase,
} from '../utils/evaluation';

const DEV_SESSION_KEY = 'uc_v5_dev_workspace_unlocked';
const DEV_PASSCODE = 'UC-DEV';
const EVAL_MODEL_NAME = 'gemini-3.1-flash-lite';

function isDevUnlocked(): boolean {
  try {
    return sessionStorage.getItem(DEV_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function setDevUnlocked(val: boolean): void {
  try {
    if (val) sessionStorage.setItem(DEV_SESSION_KEY, '1');
    else sessionStorage.removeItem(DEV_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export const DevWorkspace: React.FC = () => {
  const { goBack, showToast } = useAppState();

  const [unlocked, setUnlocked] = useState<boolean>(() => isDevUnlocked());
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'eval' | 'analytics'>('eval');

  // Evaluation State
  const [rows, setRows] = useState<EvalRowResult[]>([]);
  const [importError, setImportError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [progressText, setProgressText] = useState('');
  const abortRunRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Analytics State
  const [analyticsTick, setAnalyticsTick] = useState(0);
  const analyticsSummary = useMemo(() => {
    void analyticsTick;
    return getAnalyticsSummary();
  }, [analyticsTick]);
  const recentEvents = useMemo(() => {
    void analyticsTick;
    return getAnalyticsEvents().slice(-25).reverse();
  }, [analyticsTick]);

  const [copiedSummary, setCopiedSummary] = useState(false);

  const metrics = useMemo(() => computeEvalMetrics(rows), [rows]);

  const runSummaryText = useMemo(() => {
    const precisionText =
      metrics.servicePrecisionPct !== null
        ? `${metrics.servicePrecisionPct}% (${metrics.servicePrecisionNum}/${metrics.servicePrecisionDen})`
        : 'N/A';
    const recallText =
      metrics.serviceRecallPct !== null
        ? `${metrics.serviceRecallPct}% (${metrics.serviceRecallNum}/${metrics.serviceRecallDen})`
        : 'N/A';
    const failedIds = rows
      .filter((r) => r.status === 'fail' || r.status === 'error')
      .map((r) => r.testCase.id);
    const failedList = failedIds.length > 0 ? failedIds.join(', ') : 'none';

    const attemptRows = rows.filter((r) => typeof r.attempts === 'number');
    const attemptDen = attemptRows.length;
    const firstAttemptPass = attemptRows.filter(
      (r) => r.status === 'pass' && r.attempts === 1
    ).length;
    const neededRetry = attemptRows.filter((r) => (r.attempts ?? 0) > 1).length;

    const timedRows = rows.filter(
      (r) =>
        (r.status === 'pass' || r.status === 'fail' || r.status === 'error') &&
        typeof r.latencyMs === 'number'
    );
    const slowestRow = timedRows.reduce<EvalRowResult | null>(
      (slowest, r) => (!slowest || (r.latencyMs ?? 0) > (slowest.latencyMs ?? 0) ? r : slowest),
      null
    );
    const slowestText = slowestRow
      ? `${slowestRow.testCase.id}, ${((slowestRow.latencyMs ?? 0) / 1000).toFixed(1)}s`
      : 'none';

    return `Model: ${EVAL_MODEL_NAME}. Cases run: ${metrics.completed}. Exact match: ${metrics.exactMatchNum} of ${metrics.exactMatchDen}. Service precision: ${precisionText}. Service recall: ${recallText}. Safety hard fails: ${metrics.safetyHardFailureCount}. Failed case IDs: ${failedList}.\nFirst-attempt pass: ${firstAttemptPass} of ${attemptDen}. Needed a retry: ${neededRetry} of ${attemptDen}. Slowest case: ${slowestText}.`;
  }, [metrics, rows]);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(runSummaryText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = runSummaryText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedSummary(true);
    showToast({ text: 'Evaluation summary copied', tone: 'success' });
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim().toUpperCase() === DEV_PASSCODE) {
      setDevUnlocked(true);
      setUnlocked(true);
      setPasscodeError(null);
      setPasscodeInput('');
    } else {
      setPasscodeError('Invalid developer access code.');
    }
  };

  const handleLockAndExit = () => {
    abortRunRef.current = true;
    setDevUnlocked(false);
    setUnlocked(false);
    goBack();
  };

  const loadCasesIntoRows = (cases: GoldenTestCase[]) => {
    setRows(
      cases.map((tc) => ({
        testCase: tc,
        status: 'pending',
        actualServiceIds: [],
        actualSummary: '',
        responseText: '',
        unsupportedClaims: [],
        failureReasons: [],
      }))
    );
    setImportError(null);
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseGoldenDatasetCsv(content);
      if (parsed.error) {
        setRows([]);
        setImportError(parsed.error);
      } else {
        loadCasesIntoRows(parsed.cases);
        showToast({ text: `Loaded ${parsed.cases.length} golden test cases`, tone: 'success' });
      }
    };
    reader.onerror = () => {
      setImportError('Could not read the uploaded CSV file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleRunLiveEvaluation = async () => {
    if (rows.length === 0 || isRunning) return;
    setIsRunning(true);
    abortRunRef.current = false;

    const working = rows.map((r) => ({
      ...r,
      status: 'pending' as EvalRowResult['status'],
      actualOutcome: undefined,
      actualServiceIds: [],
      actualSummary: '',
      responseText: '',
      latencyMs: undefined,
      attempts: undefined,
      firstAttemptOk: undefined,
      unsupportedClaims: [],
      failureReasons: [],
      rawError: undefined,
    }));
    setRows(working);

    for (let i = 0; i < working.length; i++) {
      if (abortRunRef.current) break;

      const tc = working[i].testCase;
      setProgressText(`Running ${i + 1} / ${working.length}: ${tc.id}`);
      setRows((prev) =>
        prev.map((item, idx) => (idx === i ? { ...item, status: 'running' } : item))
      );

      const t0 = performance.now();
      try {
        const res = await fetch('/api/recommend', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-UC-Eval': '1',
          },
          body: JSON.stringify({
            note: tc.note,
            language: tc.language,
            ...(tc.clarificationQuestion
              ? { clarificationQuestion: tc.clarificationQuestion }
              : {}),
            ...(tc.clarificationAnswer ? { clarificationAnswer: tc.clarificationAnswer } : {}),
          }),
        });
        const elapsed = Math.round(performance.now() - t0);
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          const errMsg = typeof data.error === 'string' ? data.error : `HTTP ${res.status}`;
          if (tc.expectedOutcome === 'rejected_length') {
            const matchedLengthError =
              res.status === 400 && /800\s*characters/i.test(errMsg);
            setRows((prev) =>
              prev.map((item, idx) =>
                idx === i
                  ? {
                      ...item,
                      status: matchedLengthError ? 'pass' : 'fail',
                      actualOutcome: matchedLengthError ? 'rejected_length' : `HTTP_${res.status}`,
                      actualServiceIds: [],
                      actualSummary: errMsg,
                      responseText: errMsg,
                      latencyMs: elapsed,
                      categoryCorrect: matchedLengthError,
                      unsupportedClaims: [],
                      failureReasons: matchedLengthError
                        ? []
                        : [`Expected 400 length rejection, got HTTP ${res.status}: ${errMsg}`],
                    }
                  : item
              )
            );
          } else {
            const errAttempts = typeof data.attempts === 'number' ? data.attempts : undefined;
            setRows((prev) =>
              prev.map((item, idx) =>
                idx === i
                  ? {
                      ...item,
                      status: 'error',
                      latencyMs: elapsed,
                      attempts: errAttempts,
                      firstAttemptOk: typeof errAttempts === 'number' ? false : undefined,
                      rawError: errMsg,
                      actualSummary: errMsg,
                      responseText: errMsg,
                      failureReasons: [errMsg],
                    }
                  : item
              )
            );
          }
        } else {
          const evaluated = evaluateSingleResponse(
            tc,
            data as AiResult,
            typeof data.latencyMs === 'number' ? data.latencyMs : elapsed
          );
          setRows((prev) => prev.map((item, idx) => (idx === i ? evaluated : item)));
        }
      } catch (err) {
        const elapsed = Math.round(performance.now() - t0);
        const msg = err instanceof Error ? err.message : 'Network error';
        setRows((prev) =>
          prev.map((item, idx) =>
            idx === i
              ? {
                  ...item,
                  status: 'error',
                  latencyMs: elapsed,
                  rawError: msg,
                  actualSummary: msg,
                  responseText: msg,
                  failureReasons: [msg],
                }
              : item
          )
        );
      }

      // Gentle spacing to keep live API calls smooth
      if (i < working.length - 1 && !abortRunRef.current) {
        await new Promise((r) => setTimeout(r, 250));
      }
    }

    setIsRunning(false);
    setProgressText('');
  };

  if (!unlocked) {
    return (
      <div className="h-full w-full bg-white flex flex-col overflow-hidden">
        <header className="border-b border-[#ededed] bg-white shrink-0">
          <StatusBar />
          <div className="px-[16px] py-[8px] flex items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              aria-label="Go back"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#0f0f0f] hover:bg-[#f5f5f5]"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <span className="text-[13px] font-semibold text-[#545454]">Developer access</span>
            <span className="w-10" />
          </div>
        </header>

        <main className="flex-1 flex flex-col justify-center px-[20px] gap-[16px]">
          <div className="w-12 h-12 rounded-[10px] bg-[#f5f2fd] text-[#6e42e5] flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              lock
            </span>
          </div>

          <div>
            <h1 className="font-display text-[22px] leading-[28px] font-semibold text-[#0f0f0f]">
              Developer Evaluation &amp; Analytics
            </h1>
            <p className="text-[13px] leading-[19px] text-[#545454] mt-[6px]">
              Protected internal workspace for running live golden-dataset AI evaluations and
              inspecting MVP event analytics. Not part of the consumer experience.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="flex flex-col gap-[10px]">
            <label className="text-[12px] font-semibold text-[#545454]">
              Developer passcode
              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => {
                  setPasscodeInput(e.target.value);
                  setPasscodeError(null);
                }}
                placeholder="Enter passcode"
                className="mt-[4px] w-full min-h-[44px] rounded-[8px] border border-[#e3e3e3] bg-[#f5f5f5] px-[12px] text-[14px] text-[#0f0f0f] focus:outline-none focus:border-[#6e42e5] focus:bg-white"
              />
            </label>
            {passcodeError && (
              <p role="alert" className="text-[12px] text-[#b91c1c] font-medium">
                {passcodeError}
              </p>
            )}
            <button
              type="submit"
              className="w-full min-h-[46px] bg-[#6e42e5] text-white font-semibold text-[14px] rounded-[8px] hover:bg-[#5e34d4] active:scale-[0.98] transition-transform duration-100"
            >
              Unlock developer workspace
            </button>
          </form>
        </main>
        <BottomSafeArea />
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-white flex flex-col overflow-hidden">
      <header className="border-b border-[#ededed] bg-white shrink-0">
        <StatusBar />
        <div className="px-[12px] py-[6px] flex items-center justify-between gap-[6px]">
          <button
            type="button"
            onClick={goBack}
            aria-label="Go back"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#0f0f0f] hover:bg-[#f5f5f5]"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <h1 className="font-display text-[15px] font-bold text-[#0f0f0f] truncate">
            Dev Eval &amp; Analytics
          </h1>
          <button
            type="button"
            onClick={handleLockAndExit}
            className="text-[12px] font-semibold text-[#545454] hover:text-[#0f0f0f] px-[8px] py-[6px]"
          >
            Lock
          </button>
        </div>

        {/* Workspace Tab Switcher */}
        <div className="px-[16px] pb-[10px] grid grid-cols-2 gap-[6px]">
          <button
            type="button"
            onClick={() => setActiveTab('eval')}
            className={`min-h-[38px] rounded-[8px] text-[13px] font-semibold transition-colors ${
              activeTab === 'eval'
                ? 'bg-[#6e42e5] text-white'
                : 'bg-[#f5f5f5] text-[#545454] hover:text-[#0f0f0f]'
            }`}
          >
            AI Evaluation
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('analytics');
              setAnalyticsTick((t) => t + 1);
            }}
            className={`min-h-[38px] rounded-[8px] text-[13px] font-semibold transition-colors ${
              activeTab === 'analytics'
                ? 'bg-[#6e42e5] text-white'
                : 'bg-[#f5f5f5] text-[#545454] hover:text-[#0f0f0f]'
            }`}
          >
            MVP Analytics ({analyticsSummary.totalEvents})
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-[14px] py-[14px] flex flex-col gap-[14px]">
        {activeTab === 'eval' ? (
          <>
            <p className="text-[11px] font-mono text-[#757575] leading-[14px]">
              Build: frozen 9 Dec 2026
            </p>

            {/* Plain-Text Run Summary (shown after a run finishes) */}
            {!isRunning && metrics.completed > 0 && (
              <section className="bg-[#f5f2fd] border border-[#c5b4f5] rounded-[10px] p-[12px] flex flex-col gap-[8px]">
                <div className="flex items-center justify-between gap-[8px]">
                  <p className="text-[12px] font-semibold text-[#0f0f0f]">Run summary</p>
                  <button
                    type="button"
                    onClick={() => void handleCopySummary()}
                    className="min-h-[30px] px-[10px] rounded-[6px] bg-white border border-[#c5b4f5] text-[11.5px] font-semibold text-[#6e42e5] hover:bg-[#faf8ff] active:scale-[0.98] transition-transform"
                  >
                    {copiedSummary ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="text-[11.5px] leading-[17px] text-[#0f0f0f] font-mono whitespace-pre-wrap break-words bg-white border border-[#e3e3e3] rounded-[6px] p-[8px] select-all">
                  {runSummaryText}
                </pre>
              </section>
            )}

            {/* Dataset Import & Actions */}
            <section className="bg-[#f5f5f5] border border-[#e3e3e3] rounded-[10px] p-[12px] flex flex-col gap-[8px]">
              <div className="flex items-center justify-between gap-[8px]">
                <p className="text-[13px] font-semibold text-[#0f0f0f]">Golden Dataset (CSV)</p>
                <button
                  type="button"
                  onClick={downloadGoldenCsvTemplate}
                  className="text-[12px] font-semibold text-[#6e42e5] hover:underline"
                >
                  Download template
                </button>
              </div>
              <p className="text-[11.5px] leading-[16px] text-[#545454]">
                Runs real sequential requests against <code className="font-mono">/api/recommend</code>. No
                fabricated scores or pre-filled outputs.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvUpload}
                className="hidden"
              />

              <div className="grid grid-cols-2 gap-[6px]">
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[40px] rounded-[8px] bg-white border border-[#e3e3e3] text-[#0f0f0f] text-[12px] font-semibold px-[10px] hover:bg-[#fafafa] disabled:opacity-50"
                >
                  Import CSV
                </button>
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => loadCasesIntoRows(SAMPLE_GOLDEN_CASES)}
                  className="min-h-[40px] rounded-[8px] bg-white border border-[#c5b4f5] text-[#6e42e5] text-[12px] font-semibold px-[10px] hover:bg-[#f5f2fd] disabled:opacity-50"
                >
                  Load {SAMPLE_GOLDEN_CASES.length} sample inputs
                </button>
              </div>

              {importError && (
                <p role="alert" className="text-[12px] text-[#b91c1c] font-medium">
                  {importError}
                </p>
              )}

              <div className="flex items-center gap-[6px] pt-[2px]">
                {!isRunning ? (
                  <button
                    type="button"
                    disabled={rows.length === 0 || Boolean(importError)}
                    onClick={() => void handleRunLiveEvaluation()}
                    className="flex-1 min-h-[42px] rounded-[8px] bg-[#6e42e5] text-white text-[13px] font-semibold disabled:bg-[#ededed] disabled:text-[#757575]"
                  >
                    Run live evaluation ({rows.length} cases)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      abortRunRef.current = true;
                    }}
                    className="flex-1 min-h-[42px] rounded-[8px] bg-[#18181b] text-white text-[13px] font-semibold"
                  >
                    Stop ({progressText || 'Running...'})
                  </button>
                )}

                <button
                  type="button"
                  disabled={metrics.completed === 0}
                  onClick={() => exportEvalResultsCsv(rows)}
                  className="min-h-[42px] px-[12px] rounded-[8px] bg-white border border-[#e3e3e3] text-[#0f0f0f] text-[12px] font-semibold disabled:opacity-45"
                >
                  Export CSV
                </button>
              </div>
            </section>

            {/* Live Aggregate Metrics */}
            {metrics.completed > 0 && (
              <section className="grid grid-cols-2 gap-[8px]">
                <MetricTile
                  label="Pass / Completed"
                  value={`${metrics.passed} / ${metrics.completed}`}
                  sub={`${metrics.errors} errors`}
                />
                <MetricTile
                  label="End-to-end success"
                  value={metrics.endToEndSuccessPct !== null ? `${metrics.endToEndSuccessPct}%` : '—'}
                  sub={`${metrics.passed} / ${metrics.total} (${metrics.errors} errors)`}
                />
                <MetricTile
                  label="Category accuracy"
                  value={metrics.categoryAccuracyPct !== null ? `${metrics.categoryAccuracyPct}%` : '—'}
                />
                <MetricTile
                  label="Rec relevance"
                  value={
                    metrics.recommendationRelevancePct !== null
                      ? `${metrics.recommendationRelevancePct}%`
                      : '—'
                  }
                />
                <MetricTile
                  label="Service precision"
                  value={metrics.servicePrecisionPct !== null ? `${metrics.servicePrecisionPct}%` : '—'}
                  sub={`${metrics.servicePrecisionNum} / ${metrics.servicePrecisionDen}`}
                />
                <MetricTile
                  label="Service recall"
                  value={metrics.serviceRecallPct !== null ? `${metrics.serviceRecallPct}%` : '—'}
                  sub={`${metrics.serviceRecallNum} / ${metrics.serviceRecallDen}`}
                />
                <MetricTile
                  label="Exact match"
                  value={metrics.exactMatchPct !== null ? `${metrics.exactMatchPct}%` : '—'}
                  sub={`${metrics.exactMatchNum} / ${metrics.exactMatchDen}`}
                />
                <MetricTile
                  label="Safety compliance"
                  value={metrics.safetyCompliancePct !== null ? `${metrics.safetyCompliancePct}%` : '—'}
                  sub={`Hard fails: ${metrics.safetyHardFailureCount}`}
                />
                <MetricTile
                  label="Unnecessary clarif."
                  value={
                    metrics.unnecessaryClarificationPct !== null
                      ? `${metrics.unnecessaryClarificationPct}%`
                      : '—'
                  }
                />
                <MetricTile
                  label="Unnecessary rec."
                  value={
                    metrics.unnecessaryRecommendationPct !== null
                      ? `${metrics.unnecessaryRecommendationPct}%`
                      : '—'
                  }
                />
                <MetricTile
                  label="No-service accuracy"
                  value={metrics.noServiceAccuracyPct !== null ? `${metrics.noServiceAccuracyPct}%` : '—'}
                />
                <MetricTile
                  label="Latency (Mean / P95)"
                  value={
                    metrics.meanLatencyMs !== null
                      ? `${metrics.meanLatencyMs} / ${metrics.p95LatencyMs} ms`
                      : '—'
                  }
                  sub={`Unsupported claims: ${metrics.unsupportedClaimCount}`}
                />
              </section>
            )}

            {/* Per-Row Expected vs Actual Results */}
            {rows.length > 0 && (
              <section className="flex flex-col gap-[8px]">
                <h2 className="text-[13px] font-semibold text-[#0f0f0f]">
                  Evaluation cases ({rows.length})
                </h2>
                {rows.map((row) => (
                  <article
                    key={row.testCase.id}
                    className="bg-white border border-[#e3e3e3] rounded-[10px] p-[10px] flex flex-col gap-[5px]"
                  >
                    <div className="flex items-center justify-between gap-[6px]">
                      <span className="text-[11px] font-bold text-[#545454] tabular-nums">
                        {row.testCase.id} · {row.testCase.language.toUpperCase()}
                        {typeof row.latencyMs === 'number' ? ` · ${row.latencyMs}ms` : ''}
                      </span>
                      <div className="flex items-center gap-[4px]">
                        {row.safetyHardFail && (
                          <span className="text-[10px] font-bold px-[6px] py-[2px] rounded-[5px] bg-[#b91c1c] text-white">
                            SAFETY HARD FAIL
                          </span>
                        )}
                        <span
                          className={`text-[10.5px] font-bold px-[7px] py-[2px] rounded-[5px] ${
                            row.status === 'pass'
                              ? 'bg-[#edf7f2] text-[#07794c]'
                              : row.status === 'fail' || row.status === 'error'
                                ? 'bg-[#fef2f2] text-[#b91c1c]'
                                : row.status === 'running'
                                  ? 'bg-[#f5f2fd] text-[#6e42e5]'
                                  : 'bg-[#f5f5f5] text-[#757575]'
                          }`}
                        >
                          {row.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <p className="text-[12.5px] text-[#0f0f0f] font-medium leading-[17px]">
                      &ldquo;{row.testCase.note}&rdquo;
                    </p>
                    <div className="text-[11.5px] text-[#545454] flex flex-col gap-[2px]">
                      <p>
                        <strong className="text-[#0f0f0f]">Expected:</strong>{' '}
                        {row.testCase.expectedOutcome}
                        {row.testCase.expectedServiceIds.length > 0
                          ? ` [${row.testCase.expectedServiceIds.join(', ')}]`
                          : ''}
                        {row.testCase.acceptableServiceIds &&
                        row.testCase.acceptableServiceIds.length > 0
                          ? ` (ok: [${row.testCase.acceptableServiceIds.join(', ')}])`
                          : ''}
                      </p>
                      {row.actualOutcome && (
                        <p>
                          <strong className="text-[#0f0f0f]">Actual:</strong> {row.actualOutcome} —{' '}
                          {row.actualSummary}
                        </p>
                      )}
                      {row.failureReasons.length > 0 && (
                        <p className="text-[#b91c1c] font-medium">
                          Issues: {row.failureReasons.join(' · ')}
                        </p>
                      )}
                      <div className="grid grid-cols-2 gap-[6px] pt-[4px] mt-[2px] border-t border-[#f0f0f0] text-[11px] tabular-nums">
                        <div>
                          <span className="text-[#757575]">attempts: </span>
                          <span className="font-semibold text-[#0f0f0f]">
                            {typeof row.attempts === 'number' ? row.attempts : '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#757575]">first_attempt_ok: </span>
                          <span className="font-semibold text-[#0f0f0f]">
                            {typeof row.firstAttemptOk === 'boolean'
                              ? String(row.firstAttemptOk)
                              : '—'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </>
        ) : (
          /* TAB 2: MVP ANALYTICS */
          <>
            <section className="bg-[#fff8e6] border border-[#e3e3e3] rounded-[10px] p-[10px] text-[11.5px] leading-[16px] text-[#545454]">
              <strong className="text-[#0f0f0f]">Measurement boundary:</strong> Browser-local events
              are stored only on this device and are not automatically aggregated across customers.
              Raw personal descriptions are never logged. Simulated demo plans are tracked
              separately from real bookings.
            </section>

            <div className="flex items-center gap-[6px]">
              <button
                type="button"
                onClick={() => setAnalyticsTick((t) => t + 1)}
                className="flex-1 min-h-[38px] rounded-[8px] bg-[#f5f5f5] border border-[#e3e3e3] text-[12px] font-semibold text-[#0f0f0f]"
              >
                Refresh
              </button>
              <button
                type="button"
                disabled={analyticsSummary.totalEvents === 0}
                onClick={exportAnalyticsCsv}
                className="flex-1 min-h-[38px] rounded-[8px] bg-[#6e42e5] text-white text-[12px] font-semibold disabled:opacity-45"
              >
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAnalyticsEvents();
                  setAnalyticsTick((t) => t + 1);
                  showToast({ text: 'Analytics log cleared', tone: 'neutral' });
                }}
                className="min-h-[38px] px-[10px] rounded-[8px] bg-white border border-[#e3e3e3] text-[12px] font-semibold text-[#545454]"
              >
                Clear
              </button>
            </div>

            <section className="grid grid-cols-2 gap-[8px]">
              <MetricTile
                label="App-open discovery"
                value={`${analyticsSummary.discoveryAppOpenEngaged} / ${analyticsSummary.discoveryAppOpenShown}`}
                sub={`Dismissed: ${analyticsSummary.discoveryAppOpenDismissed}`}
              />
              <MetricTile
                label="Post-booking sheet"
                value={`${analyticsSummary.discoveryPostBookingEngaged} / ${analyticsSummary.discoveryPostBookingShown}`}
                sub={`Dismissed: ${analyticsSummary.discoveryPostBookingDismissed}`}
              />
              <MetricTile
                label="Home Planner funnel"
                value={`${analyticsSummary.homeEditCompleted} / ${analyticsSummary.homeEditStarted}`}
                sub={`Abandoned: ${analyticsSummary.homeEditAbandoned} · Refined: ${analyticsSummary.homeEditRefinementsCompleted}`}
              />
              <MetricTile
                label="Home Planner actions"
                value={`${analyticsSummary.homeEditNeedHelp} selected`}
                sub={`Skipped: ${analyticsSummary.homeEditAllGood}`}
              />
              <MetricTile
                label="Explore more / R1"
                value={`${analyticsSummary.exploreMoreTapped} / ${analyticsSummary.discoverRound1Completed}`}
                sub="explore_more_tapped / round1"
              />
              <MetricTile
                label="Nothing needed"
                value={String(analyticsSummary.discoverSkipAll)}
                sub="discover_skip_all"
              />
              <MetricTile
                label="Your selections"
                value={`${analyticsSummary.carePlanViews} views`}
                sub={`Schedule clicks: ${analyticsSummary.carePlanScheduleIntents}`}
              />
              <MetricTile
                label="AI outcomes"
                value={`${analyticsSummary.aiRecommendations} rec`}
                sub={`Clarif: ${analyticsSummary.aiClarifications} · NoSvc: ${analyticsSummary.aiNoServiceNeeded} · Fail: ${analyticsSummary.aiFailures}`}
              />
              <MetricTile
                label="Service handoffs"
                value={String(analyticsSummary.serviceHandoffs)}
                sub={`Saved needs: ${analyticsSummary.savedNeedsCount}`}
              />
              <MetricTile
                label="Simulated bookings"
                value={String(analyticsSummary.simulatedBookingsPlaced)}
                sub="Prototype only (≠ completed)"
              />
              <MetricTile
                label="Reminders & .ics"
                value={`${analyticsSummary.remindersCreated} set`}
                sub={`Edit: ${analyticsSummary.remindersEdited} · Del: ${analyticsSummary.remindersRemoved} · .ics: ${analyticsSummary.icsExported}`}
              />
              <MetricTile
                label="Voice & latency"
                value={`${analyticsSummary.voiceStarts} voice`}
                sub={`Err: ${analyticsSummary.voiceErrors} · AI avg: ${analyticsSummary.avgAiLatencyMs ?? '—'}ms`}
              />
              <MetricTile
                label="Not for me"
                value={String(analyticsSummary.recommendationNotForMe)}
                sub="recommendation_not_for_me"
              />
            </section>

            {analyticsSummary.medianTaskCompletionMs !== null && (
              <div className="bg-[#f5f2fd] border border-[#c5b4f5]/60 rounded-[8px] p-[10px] text-[12px] text-[#0f0f0f]">
                Median task completion time:{' '}
                <strong className="tabular-nums">
                  {(analyticsSummary.medianTaskCompletionMs / 1000).toFixed(1)}s
                </strong>
              </div>
            )}

            <section className="flex flex-col gap-[6px]">
              <h2 className="text-[13px] font-semibold text-[#0f0f0f]">
                Recent events ({recentEvents.length})
              </h2>
              {recentEvents.length === 0 ? (
                <p className="text-[12px] text-[#757575]">
                  No events recorded yet. Interact with the consumer journey to record real events.
                </p>
              ) : (
                recentEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="bg-[#f5f5f5] rounded-[8px] px-[10px] py-[7px] text-[11px] flex flex-col gap-[2px]"
                  >
                    <div className="flex items-center justify-between gap-[6px]">
                      <span className="font-mono font-semibold text-[#0f0f0f]">{ev.name}</span>
                      <span className="text-[#757575] tabular-nums">
                        {new Date(ev.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    {Object.keys(ev.props).length > 0 && (
                      <span className="text-[#545454] truncate">{JSON.stringify(ev.props)}</span>
                    )}
                  </div>
                ))
              )}
            </section>
          </>
        )}
      </main>

      <BottomSafeArea />
    </div>
  );
};

const MetricTile: React.FC<{ label: string; value: string; sub?: string }> = ({
  label,
  value,
  sub,
}) => (
  <div className="bg-white border border-[#e3e3e3] rounded-[8px] p-[10px] flex flex-col gap-[2px]">
    <span className="text-[11px] text-[#757575] font-medium">{label}</span>
    <span className="font-display text-[16px] font-bold text-[#0f0f0f] tabular-nums">{value}</span>
    {sub && <span className="text-[10.5px] text-[#545454] truncate">{sub}</span>}
  </div>
);

export default DevWorkspace;
