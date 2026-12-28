export type ScaleId = 'pdq4' | 'pid5sf' | 'asrs18' | 'scl90' | 'hcl32' | 'psqi' | 'npd' | 'phq9' | 'gad7' | 'pcl5' | 'asrs' | 'mdq';

export type Tone = 'sage' | 'amber' | 'copper' | 'red' | 'neutral';

export type IconName =
  | 'scan-face'
  | 'cloud-rain'
  | 'wind'
  | 'shield'
  | 'focus'
  | 'activity'
  | 'layers'
  | 'route'
  | 'book-open'
  | 'file-text';

export interface AssessmentOption {
  value: number;
  label: string;
  hint?: string;
}

export interface AssessmentItem {
  id: string;
  text: string;
  /** Optional display number for grouped items (e.g. 106a). */
  displayNumber?: string;
  /** Education-only label, e.g. the DSM dimension covered by a PDQ-4+ item. */
  criterion?: string;
  /** PCL-5 symptom cluster (B/C/D/E). */
  cluster?: 'B' | 'C' | 'D' | 'E';
  /** Per-item response format, used by the MDQ follow-up questions. */
  options?: AssessmentOption[];
  /** Number of shaded responses required for an ASRS item to count as positive. */
  positiveFrom?: number;
  /** Item 9 of the PHQ-9. Shows an extra safety note when > 0. */
  safety?: boolean;
  /** Minimum response value that triggers the safety note. */
  safetyFrom?: number;
  /** Numeric/time input used by instruments such as the PSQI. */
  input?: {
    type: 'time' | 'number';
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
  };
}

export interface Band {
  min: number;
  max: number;
  label: string;
  tone: Tone;
}

export type ScoringKind = 'pdq4' | 'pid5sf' | 'asrs18' | 'scl90' | 'hcl32' | 'psqi' | 'npd' | 'phq9' | 'gad7' | 'pcl5' | 'asrs' | 'mdq';

export interface Assessment {
  id: ScaleId;
  order: number;
  code: string;
  name: string;
  fullName: string;
  category: string;
  categoryKey: 'personality' | 'mood' | 'trauma' | 'attention' | 'bipolar' | 'general' | 'sleep';
  /** User-facing role, e.g. 快速自筛 / 症状筛查 / 完整筛查 / 维度剖面. */
  roleLabel: string;
  /** Optional result presentation; defaults to the single-score report. */
  resultView?: 'score' | 'pdq4' | 'pid5sf' | 'asrs18' | 'scl90' | 'psqi';
  icon: IconName;
  accent: string;
  /** Short card copy. */
  cardDescription: string;
  /** Longer, quieter intro copy. */
  about: string;
  intro: {
    kicker: string;
    lead: string;
    timeframe: string;
    bullets: string[];
    limits: string[];
    consent: string;
    extraChecks?: string[];
    extraCheckHint?: string;
  };
  facts: {
    items: string;
    minutes: string;
    timeframe: string;
    threshold: string;
  };
  items: AssessmentItem[];
  /** Number of items per page for long instruments. Omit for one item per screen. */
  pageSize?: number;
  options: AssessmentOption[];
  scoring: ScoringKind;
  bands: Band[];
  maxScore: number;
  cutoff: number;
  scoreLabel: string;
  scoreUnit: string;
  source: string;
  resultTag: string;
  clusterLabels?: Record<'B' | 'C' | 'D' | 'E', string>;
  /** Flagged topics shown on the result page. */
  vulnerableNarcissismNote?: boolean;
  postResultLink?: {
    label: string;
    to: string;
    description: string;
  };
}

export interface ProgressState {
  testId: ScaleId;
  answers: Record<string, number>;
  currentIndex: number;
  startedAt: number;
  updatedAt: number;
}

export type ProgressMap = Partial<Record<ScaleId, ProgressState>>;

export interface ResultRecord {
  id: string;
  testId: ScaleId;
  answers: Record<string, number>;
  createdAt: number;
  durationSec: number;
  computed: ComputedResult;
  scoredBy: 'server' | 'local';
}

export interface ComputedBand extends Band {}

export interface ClusterScore {
  key: string;
  label: string;
  score: number;
  max: number;
}

export interface SubscaleScore {
  key: string;
  label: string;
  score: number;
  max: number;
  cutoff?: number;
  positive?: boolean;
  tone?: Tone;
}

export interface ValidityScore {
  key: string;
  label: string;
  score: number;
  max: number;
  note: string;
  flagged?: boolean;
}

export interface ConditionCheck {
  label: string;
  met: boolean;
  detail: string;
}

export interface SafetyAlert {
  level: 'caution' | 'urgent';
  title: string;
  message: string;
}

export interface ComputedResult {
  score: number;
  max: number;
  band: ComputedBand;
  positive: boolean;
  cutoff: number;
  /** Short verdict used in badges and lists. */
  verdict: string;
  /** A plain-language explanation of what was counted. */
  counted: string;
  clusters?: ClusterScore[];
  subscales?: SubscaleScore[];
  facets?: SubscaleScore[];
  validity?: ValidityScore[];
  conditions?: ConditionCheck[];
  safety?: SafetyAlert;
  /**
   * - routine: below threshold, no immediate action suggested
   * - discuss: borderline or mild, worth discussing if distressing
   * - evaluate: meets a screening threshold, professional evaluation suggested
   * - urgent: clinical urgency suggested
   */
  actionLevel: 'routine' | 'discuss' | 'evaluate' | 'urgent';
}

export interface ResultNarrative {
  headline: string;
  meaning: string[];
  limits: string[];
  nextSteps: string[];
  clinicianPrompt: string;
  safety?: SafetyAlert;
}
