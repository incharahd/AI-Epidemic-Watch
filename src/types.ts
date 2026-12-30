export type PageId =
  | 'home'
  | 'dashboard'
  | 'detection'
  | 'prediction'
  | 'map'
  | 'comparison'
  | 'warnings'
  | 'insights'
  | 'explorer'
  | 'about';

export type RiskLevel = 'Low' | 'Moderate' | 'High';

export interface CountryMeta {
  name: string;
  isoCode: string;
  isoNum: string;
  region: string;
  lat: number;
  lon: number;
  populationM: number;
  climate: 'temperate' | 'tropical' | 'arid' | 'continental';
  isCustom?: boolean;
}

export interface DiseaseMeta {
  name: string;
  category: string;
  transmission: string;
  baseCases: number;
  cfr: number;
  recoveryRate: number;
  peakMonth: number;
  seasonality: number;
}

export interface DailyRecord {
  date: string;
  country: string;
  region: string;
  disease: string;
  totalCases: number;
  newCases: number;
  deaths: number;
  recoveries: number;
  rollingAvg7d: number;
  growthRate: number;
}

export interface DashboardSummary {
  kpis: {
    totalCountries: number;
    totalDiseases: number;
    totalReportedCases: number;
    activeAnomalySignals: number;
    highRiskSignals: number;
    averageDailyCases: number;
    totalDeaths: number;
    totalRecoveries: number;
    recordCount: number;
  };
  dailyTrend: Array<{
    date: string;
    newCases: number;
    rollingAvg7d: number;
    deaths: number;
    recoveries: number;
    growthRate: number;
  }>;
  weeklyTrend: Array<{
    week: string;
    newCases: number;
    deaths: number;
    recoveries: number;
  }>;
  byDisease: Array<{
    disease: string;
    newCases: number;
    deaths: number;
    recoveries: number;
    avgGrowth: number;
    anomalies: number;
  }>;
  byCountry: Array<{
    country: string;
    region: string;
    isoNum: string;
    isoCode: string;
    lat: number;
    lon: number;
    newCases: number;
    deaths: number;
    recoveries: number;
    avgGrowth: number;
    anomalyCount: number;
    maxAnomalyScore: number;
    topDisease: string;
    riskLevel: RiskLevel;
  }>;
  byRegion: Array<{
    region: string;
    newCases: number;
    deaths: number;
    countries: number;
    anomalies: number;
  }>;
  dateRange: { start: string; end: string };
}

export interface AnomalyRecord {
  id: string;
  date: string;
  country: string;
  region: string;
  disease: string;
  newCases: number;
  rollingAvg7d: number;
  growthRate: number;
  anomalyScore: number;
  riskLevel: RiskLevel;
  classification: string;
  explanation: string;
  recommendedPriority: string;
  zScore: number;
  isAnomaly: boolean;
}

export interface AnomalyDetectionResponse {
  params: {
    country: string;
    disease: string;
    contamination: number;
    nEstimators: number;
  };
  summary: {
    samplesEvaluated: number;
    totalAnomalies: number;
    highRisk: number;
    moderateRisk: number;
    lowRisk: number;
    thresholdScore: number;
    meanScore: number;
  };
  scoreHistogram: Array<{
    bucket: string;
    count: number;
    isAnomalyZone: boolean;
  }>;
  byDisease: Array<{
    disease: string;
    count: number;
    highRisk: number;
  }>;
  byRegion: Array<{
    region: string;
    count: number;
  }>;
  timeSeries: Array<{
    date: string;
    newCases: number;
    rollingAvg7d: number;
    anomalyScore: number;
    isAnomaly: boolean;
    riskLevel: RiskLevel;
    country: string;
    disease: string;
  }>;
  anomalies: AnomalyRecord[];
}

export interface PredictionResponse {
  params: {
    country: string;
    disease: string;
    horizon: number;
    nEstimators: number;
    maxDepth: number;
    trainRatio: number;
  };
  metrics: {
    mae: number;
    rmse: number;
    r2: number;
    trainSamples: number;
    testSamples: number;
    splitDate: string;
    baselineMean: number;
  };
  series: Array<{
    date: string;
    phase: 'train' | 'test' | 'forecast';
    actual: number | null;
    predicted: number | null;
    lowerBound: number | null;
    upperBound: number | null;
  }>;
  actualVsPredicted: Array<{
    date: string;
    actual: number;
    predicted: number;
    residual: number;
  }>;
  featureImportance: Array<{
    feature: string;
    label: string;
    importance: number;
  }>;
}

export interface ComparisonResponse {
  countries: string[];
  diseases: string[];
  summaries: Array<{
    country: string;
    region: string;
    totalNewCases: number;
    avgDailyCases: number;
    deaths: number;
    recoveries: number;
    avgGrowthRate: number;
    anomalyCount: number;
    topDisease: string;
  }>;
  dailySeries: Array<Record<string, number | string>>;
  growthSeries: Array<Record<string, number | string>>;
  diseaseDistribution: Array<Record<string, number | string>>;
}

export interface ExplorerResponse {
  page: number;
  pageSize: number;
  totalRows: number;
  totalPages: number;
  rows: DailyRecord[];
  summary: {
    sumNewCases: number;
    avgNewCases: number;
    sumDeaths: number;
    sumRecoveries: number;
    maxNewCases: number;
    minDate: string;
    maxDate: string;
  };
}

export interface RepoFileNode {
  path: string;
  category: string;
  description: string;
  sizeBytes: number;
}
