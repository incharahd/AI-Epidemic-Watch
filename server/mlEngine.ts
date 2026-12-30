import {
  COUNTRIES,
  DATES,
  DAYS,
  DISEASES,
  getDataset,
  getRowIndex,
} from './dataEngine.ts';
import type {
  AnomalyDetectionResponse,
  AnomalyRecord,
  PredictionResponse,
  RiskLevel,
} from '../src/types.ts';

// Deterministic PRNG for reproducible ML training
function seededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// =========================================================================
// 1. REAL ISOLATION FOREST (Liu, Ting & Zhou, 2008)
// =========================================================================
interface IsoNode {
  size: number;
  splitFeature: number;
  splitValue: number;
  left: IsoNode | null;
  right: IsoNode | null;
}

function harmonicApprox(n: number): number {
  if (n <= 1) return 0;
  return Math.log(n) + 0.5772156649;
}

function avgPathLength(n: number): number {
  if (n <= 1) return 0;
  if (n === 2) return 1;
  return 2 * harmonicApprox(n - 1) - (2 * (n - 1)) / n;
}

function buildIsoTree(
  X: number[][],
  indices: number[],
  depth: number,
  maxDepth: number,
  numFeatures: number,
  rng: () => number
): IsoNode {
  const n = indices.length;
  if (depth >= maxDepth || n <= 1) {
    return { size: n, splitFeature: -1, splitValue: 0, left: null, right: null };
  }

  // Pick a random feature with non-zero variance across current subset
  const fStart = Math.floor(rng() * numFeatures);
  let chosenFeature = -1;
  let minV = 0;
  let maxV = 0;

  for (let attempt = 0; attempt < numFeatures; attempt++) {
    const f = (fStart + attempt) % numFeatures;
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < n; i++) {
      const val = X[indices[i]][f];
      if (val < lo) lo = val;
      if (val > hi) hi = val;
    }
    if (hi > lo) {
      chosenFeature = f;
      minV = lo;
      maxV = hi;
      break;
    }
  }

  if (chosenFeature === -1) {
    return { size: n, splitFeature: -1, splitValue: 0, left: null, right: null };
  }

  const splitValue = minV + rng() * (maxV - minV);
  const leftIdx: number[] = [];
  const rightIdx: number[] = [];
  for (let i = 0; i < n; i++) {
    const idx = indices[i];
    if (X[idx][chosenFeature] < splitValue) leftIdx.push(idx);
    else rightIdx.push(idx);
  }

  return {
    size: n,
    splitFeature: chosenFeature,
    splitValue,
    left: buildIsoTree(X, leftIdx, depth + 1, maxDepth, numFeatures, rng),
    right: buildIsoTree(X, rightIdx, depth + 1, maxDepth, numFeatures, rng),
  };
}

function isoPathLength(row: number[], node: IsoNode, depth: number): number {
  if (node.left === null || node.right === null) {
    return depth + avgPathLength(node.size);
  }
  if (row[node.splitFeature] < node.splitValue) {
    return isoPathLength(row, node.left, depth + 1);
  }
  return isoPathLength(row, node.right, depth + 1);
}

function explainSignal(
  newCases: number,
  rollingAvg: number,
  growthRate: number,
  zScore: number,
  score: number,
  deaths: number
): { classification: string; explanation: string; priority: string; riskLevel: RiskLevel } {
  const ratio = rollingAvg > 0.5 ? newCases / rollingAvg : 1;
  let classification = 'Nominal Baseline';
  let riskLevel: RiskLevel = 'Low';
  let priority = 'Routine Monitoring';

  if (score >= 0.72 || (zScore >= 3.0 && growthRate >= 45)) {
    classification = 'Sharp Case Spike';
    riskLevel = 'High';
    priority = 'Immediate Review';
  } else if (growthRate >= 35 && ratio >= 1.45) {
    classification = 'Sustained Surge';
    riskLevel = 'Moderate';
    priority = 'Elevated Watch';
  } else if (zScore >= 2.1 || ratio >= 1.5) {
    classification = 'Deviation from Baseline';
    riskLevel = 'Moderate';
    priority = 'Scheduled Check';
  } else if (deaths > Math.max(4, rollingAvg * 0.08)) {
    classification = 'Elevated Mortality Ratio';
    riskLevel = 'Moderate';
    priority = 'Scheduled Check';
  } else {
    classification = 'Mild Outlier';
    riskLevel = 'Low';
    priority = 'Log for Audit';
  }

  const reasons: string[] = [];
  if (zScore >= 1.8) {
    reasons.push(`${zScore.toFixed(1)}σ above period mean`);
  }
  if (ratio >= 1.35) {
    reasons.push(`${ratio.toFixed(2)}× the 7-day rolling baseline`);
  }
  if (Math.abs(growthRate) >= 20) {
    reasons.push(`${growthRate >= 0 ? '+' : ''}${growthRate.toFixed(1)}% week-over-week growth`);
  }
  if (reasons.length === 0) {
    reasons.push('Unusual multi-feature combination isolated early by decision trees');
  }

  return {
    classification,
    explanation: `Flagged as investigation signal: ${reasons.join(', ')}.`,
    priority,
    riskLevel,
  };
}

export function runIsolationForest(params: {
  country?: string;
  disease?: string;
  contamination?: number;
  nEstimators?: number;
}): AnomalyDetectionResponse {
  const ds = getDataset();
  const country = params.country && params.country !== 'All' ? params.country : 'All';
  const disease = params.disease && params.disease !== 'All' ? params.disease : 'All';
  const contamination = Math.max(0.01, Math.min(0.25, params.contamination ?? 0.05));
  const nEstimators = Math.max(25, Math.min(200, Math.round(params.nEstimators ?? 80)));

  interface CandidateRow {
    country: string;
    region: string;
    disease: string;
    date: string;
    newCases: number;
    rollingAvg7d: number;
    growthRate: number;
    deaths: number;
    ratioToAvg: number;
    zScore: number;
  }

  const rows: CandidateRow[] = [];
  const cIndices =
    country === 'All'
      ? COUNTRIES.map((_, i) => i)
      : [ds.countryIndex.get(country) ?? 0];
  const dIndices =
    disease === 'All'
      ? DISEASES.map((_, i) => i)
      : [ds.diseaseIndex.get(disease) ?? 0];

  // For global scans, sample every country-disease pair evenly across latest 90 days + surge zones so runtime stays snappy (<120ms)
  const isGlobal = country === 'All' && disease === 'All';
  const isSinglePair = cIndices.length === 1 && dIndices.length === 1;
  const dayStep = isSinglePair ? 1 : isGlobal ? 5 : 2;
  const startDay = isGlobal ? 60 : 0;

  for (const c of cIndices) {
    const cMeta = COUNTRIES[c];
    for (const d of dIndices) {
      const dMeta = DISEASES[d];
      const offset = (c * DISEASES.length + d) * DAYS;
      let mean = 0;
      for (let t = 0; t < DAYS; t++) mean += ds.newCases[offset + t];
      mean /= DAYS;
      let variance = 0;
      for (let t = 0; t < DAYS; t++) {
        const diff = ds.newCases[offset + t] - mean;
        variance += diff * diff;
      }
      const std = Math.sqrt(variance / DAYS) || 1;

      for (let t = startDay; t < DAYS; t += dayStep) {
        const idx = offset + t;
        const nc = ds.newCases[idx];
        const ra = ds.rollingAvg7d[idx];
        const gr = ds.growthRate[idx];
        const ratio = ra > 0.5 ? nc / ra : 1;
        const z = (nc - mean) / std;
        rows.push({
          country: cMeta.name,
          region: cMeta.region,
          disease: dMeta.name,
          date: DATES[t],
          newCases: nc,
          rollingAvg7d: ra,
          growthRate: gr,
          deaths: ds.deaths[idx],
          ratioToAvg: ratio,
          zScore: z,
        });
      }
    }
  }

  // Standardize features: [zScore, growthRate, ratioToAvg, deathRate]
  const numFeatures = 4;
  const rawX: number[][] = rows.map((r) => [
    r.zScore,
    r.growthRate,
    r.ratioToAvg,
    r.newCases > 0 ? r.deaths / r.newCases : 0,
  ]);
  const fMean = new Array(numFeatures).fill(0);
  const fStd = new Array(numFeatures).fill(0);
  for (let i = 0; i < rawX.length; i++) {
    for (let f = 0; f < numFeatures; f++) fMean[f] += rawX[i][f];
  }
  for (let f = 0; f < numFeatures; f++) fMean[f] /= Math.max(1, rawX.length);
  for (let i = 0; i < rawX.length; i++) {
    for (let f = 0; f < numFeatures; f++) {
      const df = rawX[i][f] - fMean[f];
      fStd[f] += df * df;
    }
  }
  for (let f = 0; f < numFeatures; f++) fStd[f] = Math.sqrt(fStd[f] / Math.max(1, rawX.length)) || 1;
  const X = rawX.map((row) => row.map((v, f) => (v - fMean[f]) / fStd[f]));

  // Train Isolation Forest
  const rng = seededRng(4201 + nEstimators + Math.round(contamination * 1000));
  const subSize = Math.min(256, X.length);
  const maxDepth = Math.ceil(Math.log2(Math.max(2, subSize)));
  const trees: IsoNode[] = [];
  for (let t = 0; t < nEstimators; t++) {
    const sampleIdx: number[] = [];
    for (let s = 0; s < subSize; s++) {
      sampleIdx.push(Math.floor(rng() * X.length));
    }
    trees.push(buildIsoTree(X, sampleIdx, 0, maxDepth, numFeatures, rng));
  }

  const cNorm = avgPathLength(subSize) || 1;
  const scores = X.map((row) => {
    let totalPath = 0;
    for (let t = 0; t < trees.length; t++) {
      totalPath += isoPathLength(row, trees[t], 0);
    }
    const meanPath = totalPath / trees.length;
    return Number(Math.pow(2, -meanPath / cNorm).toFixed(4));
  });

  // Compute percentile threshold from contamination parameter
  const sortedScores = [...scores].sort((a, b) => b - a);
  const cutIndex = Math.max(0, Math.min(sortedScores.length - 1, Math.floor(sortedScores.length * contamination)));
  const thresholdScore = sortedScores[cutIndex] ?? 0.6;

  // Build score histogram (10 bins across [0.3, 0.9])
  const bins = new Array(12).fill(0);
  const binMin = 0.3;
  const binMax = 0.9;
  const binWidth = (binMax - binMin) / bins.length;
  let scoreSum = 0;
  for (const s of scores) {
    scoreSum += s;
    const b = Math.max(0, Math.min(bins.length - 1, Math.floor((s - binMin) / binWidth)));
    bins[b] += 1;
  }
  const scoreHistogram = bins.map((count, i) => {
    const lo = binMin + i * binWidth;
    return {
      bucket: `${lo.toFixed(2)}`,
      count,
      isAnomalyZone: lo + binWidth >= thresholdScore,
    };
  });

  // Evaluate anomalies (focus on positive increases for investigation signals, though low anomalies still scored)
  const anomalies: AnomalyRecord[] = [];
  const diseaseCounts = new Map<string, { count: number; highRisk: number }>();
  const regionCounts = new Map<string, number>();
  let highRisk = 0;
  let moderateRisk = 0;
  let lowRisk = 0;

  for (let i = 0; i < rows.length; i++) {
    const sc = scores[i];
    const r = rows[i];
    if (sc >= thresholdScore && r.zScore >= 0.4) {
      const info = explainSignal(r.newCases, r.rollingAvg7d, r.growthRate, r.zScore, sc, r.deaths);
      if (info.riskLevel === 'High') highRisk++;
      else if (info.riskLevel === 'Moderate') moderateRisk++;
      else lowRisk++;

      const dc = diseaseCounts.get(r.disease) || { count: 0, highRisk: 0 };
      dc.count++;
      if (info.riskLevel === 'High') dc.highRisk++;
      diseaseCounts.set(r.disease, dc);

      regionCounts.set(r.region, (regionCounts.get(r.region) || 0) + 1);

      anomalies.push({
        id: `${r.country}-${r.disease}-${r.date}`,
        date: r.date,
        country: r.country,
        region: r.region,
        disease: r.disease,
        newCases: r.newCases,
        rollingAvg7d: r.rollingAvg7d,
        growthRate: r.growthRate,
        anomalyScore: sc,
        riskLevel: info.riskLevel,
        classification: info.classification,
        explanation: info.explanation,
        recommendedPriority: info.priority,
        zScore: Number(r.zScore.toFixed(2)),
        isAnomaly: true,
      });
    }
  }

  anomalies.sort((a, b) => b.anomalyScore - a.anomalyScore);

  // Build clean time-series view
  let timeSeries: AnomalyDetectionResponse['timeSeries'] = [];
  if (isSinglePair) {
    timeSeries = rows.map((r, i) => {
      const sc = scores[i];
      const isAnom = sc >= thresholdScore && r.zScore >= 0.4;
      const riskLevel: RiskLevel = isAnom
        ? explainSignal(r.newCases, r.rollingAvg7d, r.growthRate, r.zScore, sc, r.deaths).riskLevel
        : 'Low';
      return {
        date: r.date,
        newCases: r.newCases,
        rollingAvg7d: r.rollingAvg7d,
        anomalyScore: sc,
        isAnomaly: isAnom,
        riskLevel,
        country: r.country,
        disease: r.disease,
      };
    });
  } else {
    // Aggregate by date across selected scope
    const byDate = new Map<string, { nc: number; ra: number; maxSc: number; isAnom: boolean; country: string; disease: string }>();
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const sc = scores[i];
      const isAnom = sc >= thresholdScore && r.zScore >= 0.4;
      const cur = byDate.get(r.date);
      if (!cur) {
        byDate.set(r.date, { nc: r.newCases, ra: r.rollingAvg7d, maxSc: sc, isAnom, country: r.country, disease: r.disease });
      } else {
        cur.nc += r.newCases;
        cur.ra += r.rollingAvg7d;
        if (sc > cur.maxSc) {
          cur.maxSc = sc;
          cur.country = r.country;
          cur.disease = r.disease;
        }
        if (isAnom) cur.isAnom = true;
      }
    }
    timeSeries = Array.from(byDate.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, v]) => ({
        date,
        newCases: Math.round(v.nc),
        rollingAvg7d: Number(v.ra.toFixed(1)),
        anomalyScore: Number(v.maxSc.toFixed(4)),
        isAnomaly: v.isAnom,
        riskLevel: v.maxSc >= 0.72 ? 'High' : v.maxSc >= 0.58 ? 'Moderate' : 'Low',
        country: v.country,
        disease: v.disease,
      }));
  }

  return {
    params: { country, disease, contamination, nEstimators },
    summary: {
      samplesEvaluated: rows.length,
      totalAnomalies: anomalies.length,
      highRisk,
      moderateRisk,
      lowRisk,
      thresholdScore: Number(thresholdScore.toFixed(4)),
      meanScore: Number((scoreSum / Math.max(1, scores.length)).toFixed(4)),
    },
    scoreHistogram,
    byDisease: Array.from(diseaseCounts.entries())
      .map(([d, v]) => ({ disease: d, count: v.count, highRisk: v.highRisk }))
      .sort((a, b) => b.count - a.count),
    byRegion: Array.from(regionCounts.entries())
      .map(([region, count]) => ({ region, count }))
      .sort((a, b) => b.count - a.count),
    timeSeries,
    anomalies: anomalies.slice(0, 150),
  };
}

// =========================================================================
// 2. REAL RANDOM FOREST REGRESSOR (Chronological Train/Test Split)
// =========================================================================
interface RegNode {
  isLeaf: boolean;
  value: number;
  feature: number;
  threshold: number;
  left: RegNode | null;
  right: RegNode | null;
}

const RF_FEATURES = [
  { key: 'lag1', label: 'Lag 1d Cases' },
  { key: 'lag7', label: 'Lag 7d Cases' },
  { key: 'lag14', label: 'Lag 14d Cases' },
  { key: 'roll7', label: '7-Day Rolling Avg' },
  { key: 'roll14', label: '14-Day Rolling Avg' },
  { key: 'growth', label: 'Growth Rate (%)' },
  { key: 'sinYear', label: 'Seasonality (Sin)' },
  { key: 'cosYear', label: 'Seasonality (Cos)' },
  { key: 'dow', label: 'Day of Week' },
];

function buildRegTree(
  X: number[][],
  y: number[],
  indices: number[],
  depth: number,
  maxDepth: number,
  minSamplesSplit: number,
  maxFeatures: number,
  importances: number[],
  totalN: number,
  rng: () => number
): RegNode {
  const n = indices.length;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += y[indices[i]];
  const mean = sum / Math.max(1, n);

  if (depth >= maxDepth || n < minSamplesSplit) {
    return { isLeaf: true, value: mean, feature: -1, threshold: 0, left: null, right: null };
  }

  let totalVar = 0;
  for (let i = 0; i < n; i++) {
    const d = y[indices[i]] - mean;
    totalVar += d * d;
  }
  if (totalVar < 1e-6) {
    return { isLeaf: true, value: mean, feature: -1, threshold: 0, left: null, right: null };
  }

  const numF = X[0].length;
  // Random feature subspace selection
  const featPool: number[] = [];
  for (let f = 0; f < numF; f++) featPool.push(f);
  for (let f = numF - 1; f > 0; f--) {
    const j = Math.floor(rng() * (f + 1));
    [featPool[f], featPool[j]] = [featPool[j], featPool[f]];
  }
  const candidateFeatures = featPool.slice(0, maxFeatures);

  let bestFeature = -1;
  let bestThreshold = 0;
  let bestReduction = 0;

  for (const f of candidateFeatures) {
    // Evaluate up to 10 quantile-spaced candidate thresholds for speed & variance accuracy
    const vals = indices.map((idx) => X[idx][f]).sort((a, b) => a - b);
    const minVal = vals[0];
    const maxVal = vals[n - 1];
    if (maxVal <= minVal) continue;

    const steps = Math.min(10, n - 1);
    for (let s = 1; s <= steps; s++) {
      const qIdx = Math.floor((s / (steps + 1)) * n);
      const thr = vals[qIdx];
      let lCount = 0;
      let lSum = 0;
      let rCount = 0;
      let rSum = 0;
      for (let i = 0; i < n; i++) {
        const yi = y[indices[i]];
        if (X[indices[i]][f] <= thr) {
          lCount++;
          lSum += yi;
        } else {
          rCount++;
          rSum += yi;
        }
      }
      if (lCount < 2 || rCount < 2) continue;
      const lMean = lSum / lCount;
      const rMean = rSum / rCount;
      const reduction =
        lCount * (lMean - mean) * (lMean - mean) + rCount * (rMean - mean) * (rMean - mean);
      if (reduction > bestReduction) {
        bestReduction = reduction;
        bestFeature = f;
        bestThreshold = thr;
      }
    }
  }

  if (bestFeature === -1 || bestReduction <= 0) {
    return { isLeaf: true, value: mean, feature: -1, threshold: 0, left: null, right: null };
  }

  importances[bestFeature] += bestReduction / totalN;

  const leftIdx: number[] = [];
  const rightIdx: number[] = [];
  for (let i = 0; i < n; i++) {
    const idx = indices[i];
    if (X[idx][bestFeature] <= bestThreshold) leftIdx.push(idx);
    else rightIdx.push(idx);
  }

  return {
    isLeaf: false,
    value: mean,
    feature: bestFeature,
    threshold: bestThreshold,
    left: buildRegTree(X, y, leftIdx, depth + 1, maxDepth, minSamplesSplit, maxFeatures, importances, totalN, rng),
    right: buildRegTree(X, y, rightIdx, depth + 1, maxDepth, minSamplesSplit, maxFeatures, importances, totalN, rng),
  };
}

function predictRegTree(row: number[], node: RegNode): number {
  let cur: RegNode = node;
  while (!cur.isLeaf) {
    cur = row[cur.feature] <= cur.threshold ? (cur.left as RegNode) : (cur.right as RegNode);
  }
  return cur.value;
}

function buildFeatureVector(history: number[], dayOfYear: number): number[] {
  const n = history.length;
  const lag1 = history[n - 1] ?? 0;
  const lag7 = history[n - 7] ?? lag1;
  const lag14 = history[n - 14] ?? lag7;
  let s7 = 0;
  const w7 = Math.min(7, n);
  for (let i = n - w7; i < n; i++) s7 += history[i];
  const roll7 = s7 / Math.max(1, w7);

  let s14 = 0;
  const w14 = Math.min(14, n);
  for (let i = n - w14; i < n; i++) s14 += history[i];
  const roll14 = s14 / Math.max(1, w14);

  const prevRoll7 =
    n >= 14
      ? history.slice(n - 14, n - 7).reduce((a, b) => a + b, 0) / 7
      : roll14;
  const growth = prevRoll7 > 0.5 ? ((roll7 - prevRoll7) / prevRoll7) * 100 : 0;
  const angle = (dayOfYear / 365) * 2 * Math.PI;
  return [lag1, lag7, lag14, roll7, roll14, growth, Math.sin(angle), Math.cos(angle), dayOfYear % 7];
}

export function runRandomForestForecast(params: {
  country?: string;
  disease?: string;
  horizon?: number;
  nEstimators?: number;
  maxDepth?: number;
  trainRatio?: number;
}): PredictionResponse {
  const ds = getDataset();
  const country = params.country && ds.countryIndex.has(params.country) ? params.country : 'India';
  const disease = params.disease && ds.diseaseIndex.has(params.disease) ? params.disease : 'Dengue';
  const horizon = Math.max(7, Math.min(30, Math.round(params.horizon ?? 14)));
  const nEstimators = Math.max(15, Math.min(100, Math.round(params.nEstimators ?? 45)));
  const maxDepth = Math.max(3, Math.min(10, Math.round(params.maxDepth ?? 6)));
  const trainRatio = Math.max(0.65, Math.min(0.88, params.trainRatio ?? 0.8));

  const cIdx = ds.countryIndex.get(country) ?? 0;
  const dIdx = ds.diseaseIndex.get(disease) ?? 0;

  const rawValues: number[] = [];
  for (let t = 0; t < DAYS; t++) {
    rawValues.push(ds.newCases[getRowIndex(cIdx, dIdx, t)]);
  }

  // Construct lag-engineered dataset starting at day 14 so lag14 is exact
  const X: number[][] = [];
  const y: number[] = [];
  const sampleDays: number[] = [];
  for (let t = 14; t < DAYS; t++) {
    X.push(buildFeatureVector(rawValues.slice(0, t), t));
    y.push(rawValues[t]);
    sampleDays.push(t);
  }

  // STRICT chronological split (no shuffling, zero data leakage)
  const splitIdx = Math.floor(X.length * trainRatio);
  const XTrain = X.slice(0, splitIdx);
  const yTrain = y.slice(0, splitIdx);
  const XTest = X.slice(splitIdx);
  const yTest = y.slice(splitIdx);
  const testDays = sampleDays.slice(splitIdx);

  const rng = seededRng(9001 + cIdx * 37 + dIdx * 13 + nEstimators + maxDepth * 100);
  const maxFeatures = Math.max(3, Math.round(Math.sqrt(RF_FEATURES.length)) + 1);
  const importances = new Array(RF_FEATURES.length).fill(0);
  const forest: RegNode[] = [];

  for (let t = 0; t < nEstimators; t++) {
    const bootIdx: number[] = [];
    for (let i = 0; i < XTrain.length; i++) {
      bootIdx.push(Math.floor(rng() * XTrain.length));
    }
    forest.push(
      buildRegTree(XTrain, yTrain, bootIdx, 0, maxDepth, 5, maxFeatures, importances, XTrain.length, rng)
    );
  }

  const predictEnsemble = (row: number[]): { mean: number; std: number } => {
    let s = 0;
    const preds = new Array(forest.length);
    for (let i = 0; i < forest.length; i++) {
      const p = predictRegTree(row, forest[i]);
      preds[i] = p;
      s += p;
    }
    const mean = s / forest.length;
    let v = 0;
    for (let i = 0; i < forest.length; i++) {
      const df = preds[i] - mean;
      v += df * df;
    }
    return { mean: Math.max(0, mean), std: Math.sqrt(v / forest.length) };
  };

  // Evaluate strictly on held-out chronological test set
  let absErr = 0;
  let sqErr = 0;
  const yTestMean = yTest.reduce((a, b) => a + b, 0) / Math.max(1, yTest.length);
  let ssTot = 0;
  const testPreds: Array<{ mean: number; std: number }> = [];

  for (let i = 0; i < XTest.length; i++) {
    const p = predictEnsemble(XTest[i]);
    testPreds.push(p);
    const err = yTest[i] - p.mean;
    absErr += Math.abs(err);
    sqErr += err * err;
    ssTot += (yTest[i] - yTestMean) * (yTest[i] - yTestMean);
  }

  const mae = absErr / Math.max(1, yTest.length);
  const rmse = Math.sqrt(sqErr / Math.max(1, yTest.length));
  const r2 = ssTot > 1e-6 ? 1 - sqErr / ssTot : 0;

  // Normalize feature importance
  const impSum = importances.reduce((a, b) => a + b, 0) || 1;
  const featureImportance = RF_FEATURES.map((f, i) => ({
    feature: f.key,
    label: f.label,
    importance: Number((importances[i] / impSum).toFixed(4)),
  })).sort((a, b) => b.importance - a.importance);

  // Build chart series: last 75 days of train + all test + recursive future forecast
  const series: PredictionResponse['series'] = [];
  const trainStartVis = Math.max(0, splitIdx - 75);
  for (let i = trainStartVis; i < splitIdx; i++) {
    series.push({
      date: DATES[sampleDays[i]],
      phase: 'train',
      actual: yTrain[i],
      predicted: null,
      lowerBound: null,
      upperBound: null,
    });
  }

  const actualVsPredicted: PredictionResponse['actualVsPredicted'] = [];
  for (let i = 0; i < XTest.length; i++) {
    const p = testPreds[i];
    const predVal = Number(p.mean.toFixed(1));
    series.push({
      date: DATES[testDays[i]],
      phase: 'test',
      actual: yTest[i],
      predicted: predVal,
      lowerBound: Number(Math.max(0, p.mean - 1.28 * p.std).toFixed(1)),
      upperBound: Number((p.mean + 1.28 * p.std).toFixed(1)),
    });
    actualVsPredicted.push({
      date: DATES[testDays[i]],
      actual: yTest[i],
      predicted: predVal,
      residual: Number((yTest[i] - predVal).toFixed(1)),
    });
  }

  // Recursive multi-step forecast beyond Day 365
  const rollingHistory = [...rawValues];
  const baseDateMs = Date.UTC(2025, 0, 1);
  for (let step = 1; step <= horizon; step++) {
    const dayNum = DAYS - 1 + step;
    const feat = buildFeatureVector(rollingHistory, dayNum % 365);
    const p = predictEnsemble(feat);
    const spread = Math.max(p.std, rmse * (0.6 + 0.08 * step));
    const dateStr = new Date(baseDateMs + dayNum * 86400000).toISOString().slice(0, 10);
    rollingHistory.push(p.mean);
    series.push({
      date: dateStr,
      phase: 'forecast',
      actual: null,
      predicted: Number(p.mean.toFixed(1)),
      lowerBound: Number(Math.max(0, p.mean - spread).toFixed(1)),
      upperBound: Number((p.mean + spread).toFixed(1)),
    });
  }

  return {
    params: { country, disease, horizon, nEstimators, maxDepth, trainRatio },
    metrics: {
      mae: Number(mae.toFixed(2)),
      rmse: Number(rmse.toFixed(2)),
      r2: Number(r2.toFixed(3)),
      trainSamples: XTrain.length,
      testSamples: XTest.length,
      splitDate: DATES[testDays[0]],
      baselineMean: Number(yTestMean.toFixed(1)),
    },
    series,
    actualVsPredicted,
    featureImportance,
  };
}
