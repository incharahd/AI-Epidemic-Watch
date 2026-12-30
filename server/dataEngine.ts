import type {
  CountryMeta,
  DailyRecord,
  DashboardSummary,
  DiseaseMeta,
  ExplorerResponse,
  RiskLevel,
  ComparisonResponse,
} from '../src/types.ts';

export const COUNTRIES: CountryMeta[] = [
  { name: 'United States', isoCode: 'USA', isoNum: '840', region: 'North America', lat: 39.8, lon: -98.5, populationM: 334, climate: 'temperate' },
  { name: 'Canada', isoCode: 'CAN', isoNum: '124', region: 'North America', lat: 56.1, lon: -106.3, populationM: 40, climate: 'continental' },
  { name: 'Mexico', isoCode: 'MEX', isoNum: '484', region: 'North America', lat: 23.6, lon: -102.5, populationM: 128, climate: 'tropical' },
  { name: 'Brazil', isoCode: 'BRA', isoNum: '076', region: 'South America', lat: -14.2, lon: -51.9, populationM: 215, climate: 'tropical' },
  { name: 'Argentina', isoCode: 'ARG', isoNum: '032', region: 'South America', lat: -38.4, lon: -63.6, populationM: 46, climate: 'temperate' },
  { name: 'Colombia', isoCode: 'COL', isoNum: '170', region: 'South America', lat: 4.6, lon: -74.3, populationM: 52, climate: 'tropical' },
  { name: 'Peru', isoCode: 'PER', isoNum: '604', region: 'South America', lat: -9.2, lon: -75.0, populationM: 34, climate: 'tropical' },
  { name: 'United Kingdom', isoCode: 'GBR', isoNum: '826', region: 'Europe', lat: 55.4, lon: -3.4, populationM: 68, climate: 'temperate' },
  { name: 'Germany', isoCode: 'DEU', isoNum: '276', region: 'Europe', lat: 51.2, lon: 10.4, populationM: 84, climate: 'temperate' },
  { name: 'France', isoCode: 'FRA', isoNum: '250', region: 'Europe', lat: 46.2, lon: 2.2, populationM: 65, climate: 'temperate' },
  { name: 'Italy', isoCode: 'ITA', isoNum: '380', region: 'Europe', lat: 41.9, lon: 12.6, populationM: 59, climate: 'temperate' },
  { name: 'Spain', isoCode: 'ESP', isoNum: '724', region: 'Europe', lat: 40.5, lon: -3.7, populationM: 48, climate: 'temperate' },
  { name: 'Ukraine', isoCode: 'UKR', isoNum: '804', region: 'Europe', lat: 48.4, lon: 31.2, populationM: 37, climate: 'continental' },
  { name: 'Nigeria', isoCode: 'NGA', isoNum: '566', region: 'Sub-Saharan Africa', lat: 9.1, lon: 8.7, populationM: 223, climate: 'tropical' },
  { name: 'South Africa', isoCode: 'ZAF', isoNum: '710', region: 'Sub-Saharan Africa', lat: -30.6, lon: 22.9, populationM: 60, climate: 'temperate' },
  { name: 'Kenya', isoCode: 'KEN', isoNum: '404', region: 'Sub-Saharan Africa', lat: -0.02, lon: 37.9, populationM: 55, climate: 'tropical' },
  { name: 'Ethiopia', isoCode: 'ETH', isoNum: '231', region: 'Sub-Saharan Africa', lat: 9.1, lon: 40.5, populationM: 126, climate: 'tropical' },
  { name: 'DR Congo', isoCode: 'COD', isoNum: '180', region: 'Sub-Saharan Africa', lat: -4.0, lon: 21.8, populationM: 102, climate: 'tropical' },
  { name: 'Ghana', isoCode: 'GHA', isoNum: '288', region: 'Sub-Saharan Africa', lat: 7.9, lon: -1.0, populationM: 34, climate: 'tropical' },
  { name: 'Egypt', isoCode: 'EGY', isoNum: '818', region: 'Middle East & North Africa', lat: 26.8, lon: 30.8, populationM: 112, climate: 'arid' },
  { name: 'Saudi Arabia', isoCode: 'SAU', isoNum: '682', region: 'Middle East & North Africa', lat: 23.9, lon: 45.1, populationM: 36, climate: 'arid' },
  { name: 'India', isoCode: 'IND', isoNum: '356', region: 'South Asia', lat: 20.6, lon: 79.0, populationM: 1428, climate: 'tropical' },
  { name: 'Pakistan', isoCode: 'PAK', isoNum: '586', region: 'South Asia', lat: 30.4, lon: 69.3, populationM: 240, climate: 'arid' },
  { name: 'Bangladesh', isoCode: 'BGD', isoNum: '050', region: 'South Asia', lat: 23.7, lon: 90.4, populationM: 173, climate: 'tropical' },
  { name: 'China', isoCode: 'CHN', isoNum: '156', region: 'East & Southeast Asia', lat: 35.9, lon: 104.2, populationM: 1425, climate: 'temperate' },
  { name: 'Japan', isoCode: 'JPN', isoNum: '392', region: 'East & Southeast Asia', lat: 36.2, lon: 138.3, populationM: 123, climate: 'temperate' },
  { name: 'Indonesia', isoCode: 'IDN', isoNum: '360', region: 'East & Southeast Asia', lat: -0.8, lon: 113.9, populationM: 277, climate: 'tropical' },
  { name: 'Thailand', isoCode: 'THA', isoNum: '764', region: 'East & Southeast Asia', lat: 15.9, lon: 100.9, populationM: 72, climate: 'tropical' },
  { name: 'Philippines', isoCode: 'PHL', isoNum: '608', region: 'East & Southeast Asia', lat: 12.9, lon: 121.8, populationM: 117, climate: 'tropical' },
  { name: 'Australia', isoCode: 'AUS', isoNum: '036', region: 'Oceania', lat: -25.3, lon: 133.8, populationM: 26, climate: 'temperate' },
];

// Geographic lookup catalog for common user-entered countries so they plot accurately on the world map
const KNOWN_COUNTRIES: Record<string, Omit<CountryMeta, 'name' | 'isCustom'>> = {
  'south korea': { isoCode: 'KOR', isoNum: '410', region: 'East & Southeast Asia', lat: 36.5, lon: 127.8, populationM: 52, climate: 'temperate' },
  'korea': { isoCode: 'KOR', isoNum: '410', region: 'East & Southeast Asia', lat: 36.5, lon: 127.8, populationM: 52, climate: 'temperate' },
  'vietnam': { isoCode: 'VNM', isoNum: '704', region: 'East & Southeast Asia', lat: 14.1, lon: 108.3, populationM: 99, climate: 'tropical' },
  'malaysia': { isoCode: 'MYS', isoNum: '458', region: 'East & Southeast Asia', lat: 4.2, lon: 101.9, populationM: 34, climate: 'tropical' },
  'singapore': { isoCode: 'SGP', isoNum: '702', region: 'East & Southeast Asia', lat: 1.35, lon: 103.8, populationM: 6, climate: 'tropical' },
  'sri lanka': { isoCode: 'LKA', isoNum: '144', region: 'South Asia', lat: 7.9, lon: 80.8, populationM: 22, climate: 'tropical' },
  'nepal': { isoCode: 'NPL', isoNum: '524', region: 'South Asia', lat: 28.4, lon: 84.1, populationM: 31, climate: 'temperate' },
  'new zealand': { isoCode: 'NZL', isoNum: '554', region: 'Oceania', lat: -40.9, lon: 174.9, populationM: 5, climate: 'temperate' },
  'norway': { isoCode: 'NOR', isoNum: '578', region: 'Europe', lat: 60.5, lon: 8.5, populationM: 5.5, climate: 'continental' },
  'sweden': { isoCode: 'SWE', isoNum: '752', region: 'Europe', lat: 60.1, lon: 18.6, populationM: 10.5, climate: 'continental' },
  'finland': { isoCode: 'FIN', isoNum: '246', region: 'Europe', lat: 61.9, lon: 25.7, populationM: 5.6, climate: 'continental' },
  'denmark': { isoCode: 'DNK', isoNum: '208', region: 'Europe', lat: 56.3, lon: 9.5, populationM: 6, climate: 'temperate' },
  'netherlands': { isoCode: 'NLD', isoNum: '528', region: 'Europe', lat: 52.1, lon: 5.3, populationM: 18, climate: 'temperate' },
  'belgium': { isoCode: 'BEL', isoNum: '056', region: 'Europe', lat: 50.5, lon: 4.5, populationM: 11.7, climate: 'temperate' },
  'switzerland': { isoCode: 'CHE', isoNum: '756', region: 'Europe', lat: 46.8, lon: 8.2, populationM: 8.8, climate: 'temperate' },
  'austria': { isoCode: 'AUT', isoNum: '040', region: 'Europe', lat: 47.5, lon: 14.6, populationM: 9.1, climate: 'temperate' },
  'poland': { isoCode: 'POL', isoNum: '616', region: 'Europe', lat: 51.9, lon: 19.1, populationM: 38, climate: 'continental' },
  'portugal': { isoCode: 'PRT', isoNum: '620', region: 'Europe', lat: 39.4, lon: -8.2, populationM: 10.4, climate: 'temperate' },
  'greece': { isoCode: 'GRC', isoNum: '300', region: 'Europe', lat: 39.1, lon: 21.8, populationM: 10.4, climate: 'temperate' },
  'ireland': { isoCode: 'IRL', isoNum: '372', region: 'Europe', lat: 53.4, lon: -8.2, populationM: 5.2, climate: 'temperate' },
  'russia': { isoCode: 'RUS', isoNum: '643', region: 'Europe', lat: 61.5, lon: 105.3, populationM: 144, climate: 'continental' },
  'turkey': { isoCode: 'TUR', isoNum: '792', region: 'Middle East & North Africa', lat: 38.9, lon: 35.2, populationM: 85, climate: 'temperate' },
  'israel': { isoCode: 'ISR', isoNum: '376', region: 'Middle East & North Africa', lat: 31.0, lon: 34.9, populationM: 9.8, climate: 'arid' },
  'united arab emirates': { isoCode: 'ARE', isoNum: '784', region: 'Middle East & North Africa', lat: 23.4, lon: 53.8, populationM: 10, climate: 'arid' },
  'uae': { isoCode: 'ARE', isoNum: '784', region: 'Middle East & North Africa', lat: 23.4, lon: 53.8, populationM: 10, climate: 'arid' },
  'iran': { isoCode: 'IRN', isoNum: '364', region: 'Middle East & North Africa', lat: 32.4, lon: 53.7, populationM: 89, climate: 'arid' },
  'iraq': { isoCode: 'IRQ', isoNum: '368', region: 'Middle East & North Africa', lat: 33.2, lon: 43.7, populationM: 45, climate: 'arid' },
  'morocco': { isoCode: 'MAR', isoNum: '504', region: 'Middle East & North Africa', lat: 31.8, lon: -7.1, populationM: 38, climate: 'arid' },
  'algeria': { isoCode: 'DZA', isoNum: '012', region: 'Middle East & North Africa', lat: 28.0, lon: 1.7, populationM: 46, climate: 'arid' },
  'tanzania': { isoCode: 'TZA', isoNum: '834', region: 'Sub-Saharan Africa', lat: -6.4, lon: 34.9, populationM: 67, climate: 'tropical' },
  'uganda': { isoCode: 'UGA', isoNum: '800', region: 'Sub-Saharan Africa', lat: 1.4, lon: 32.3, populationM: 49, climate: 'tropical' },
  'sudan': { isoCode: 'SDN', isoNum: '729', region: 'Sub-Saharan Africa', lat: 12.9, lon: 30.2, populationM: 48, climate: 'arid' },
  'angola': { isoCode: 'AGO', isoNum: '024', region: 'Sub-Saharan Africa', lat: -11.2, lon: 17.9, populationM: 37, climate: 'tropical' },
  'chile': { isoCode: 'CHL', isoNum: '152', region: 'South America', lat: -35.7, lon: -71.5, populationM: 19.6, climate: 'temperate' },
  'ecuador': { isoCode: 'ECU', isoNum: '218', region: 'South America', lat: -1.8, lon: -78.2, populationM: 18, climate: 'tropical' },
  'venezuela': { isoCode: 'VEN', isoNum: '862', region: 'South America', lat: 6.4, lon: -66.6, populationM: 29, climate: 'tropical' },
  'bolivia': { isoCode: 'BOL', isoNum: '068', region: 'South America', lat: -16.3, lon: -63.6, populationM: 12.4, climate: 'tropical' },
  'cuba': { isoCode: 'CUB', isoNum: '192', region: 'North America', lat: 21.5, lon: -77.8, populationM: 11, climate: 'tropical' },
  'myanmar': { isoCode: 'MMR', isoNum: '104', region: 'East & Southeast Asia', lat: 21.9, lon: 95.9, populationM: 54, climate: 'tropical' },
  'afghanistan': { isoCode: 'AFG', isoNum: '004', region: 'South Asia', lat: 33.9, lon: 67.7, populationM: 42, climate: 'arid' },
  'kazakhstan': { isoCode: 'KAZ', isoNum: '398', region: 'East & Southeast Asia', lat: 48.0, lon: 66.9, populationM: 20, climate: 'continental' },
  'romania': { isoCode: 'ROU', isoNum: '642', region: 'Europe', lat: 45.9, lon: 24.9, populationM: 19, climate: 'continental' },
  'hungary': { isoCode: 'HUN', isoNum: '348', region: 'Europe', lat: 47.2, lon: 19.5, populationM: 9.6, climate: 'continental' },
  'czechia': { isoCode: 'CZE', isoNum: '203', region: 'Europe', lat: 49.8, lon: 15.5, populationM: 10.9, climate: 'continental' },
  'czech republic': { isoCode: 'CZE', isoNum: '203', region: 'Europe', lat: 49.8, lon: 15.5, populationM: 10.9, climate: 'continental' },
};

export const DISEASES: DiseaseMeta[] = [
  { name: 'COVID-19', category: 'Respiratory', transmission: 'Airborne', baseCases: 185, cfr: 0.011, recoveryRate: 0.94, peakMonth: 1, seasonality: 0.35 },
  { name: 'Dengue', category: 'Vector-borne', transmission: 'Mosquito', baseCases: 145, cfr: 0.004, recoveryRate: 0.96, peakMonth: 8, seasonality: 0.62 },
  { name: 'Malaria', category: 'Vector-borne', transmission: 'Mosquito', baseCases: 210, cfr: 0.006, recoveryRate: 0.93, peakMonth: 7, seasonality: 0.55 },
  { name: 'Cholera', category: 'Waterborne', transmission: 'Contaminated water', baseCases: 58, cfr: 0.016, recoveryRate: 0.95, peakMonth: 8, seasonality: 0.5 },
  { name: 'Ebola', category: 'Hemorrhagic', transmission: 'Direct contact', baseCases: 3, cfr: 0.42, recoveryRate: 0.55, peakMonth: 5, seasonality: 0.2 },
  { name: 'Measles', category: 'Viral', transmission: 'Airborne', baseCases: 46, cfr: 0.008, recoveryRate: 0.96, peakMonth: 3, seasonality: 0.42 },
  { name: 'Influenza', category: 'Respiratory', transmission: 'Droplet', baseCases: 240, cfr: 0.002, recoveryRate: 0.98, peakMonth: 1, seasonality: 0.68 },
  { name: 'Tuberculosis', category: 'Bacterial', transmission: 'Airborne', baseCases: 120, cfr: 0.045, recoveryRate: 0.85, peakMonth: 6, seasonality: 0.14 },
  { name: 'Mpox', category: 'Viral', transmission: 'Close contact', baseCases: 14, cfr: 0.018, recoveryRate: 0.93, peakMonth: 6, seasonality: 0.25 },
  { name: 'Zika', category: 'Vector-borne', transmission: 'Mosquito', baseCases: 22, cfr: 0.001, recoveryRate: 0.98, peakMonth: 9, seasonality: 0.58 },
  { name: 'Chikungunya', category: 'Vector-borne', transmission: 'Mosquito', baseCases: 34, cfr: 0.0015, recoveryRate: 0.97, peakMonth: 9, seasonality: 0.56 },
  { name: 'Yellow fever', category: 'Vector-borne', transmission: 'Mosquito', baseCases: 9, cfr: 0.075, recoveryRate: 0.88, peakMonth: 4, seasonality: 0.4 },
  { name: 'Polio', category: 'Viral', transmission: 'Fecal-oral', baseCases: 2, cfr: 0.05, recoveryRate: 0.91, peakMonth: 8, seasonality: 0.3 },
  { name: 'Typhoid', category: 'Waterborne', transmission: 'Food/water', baseCases: 78, cfr: 0.009, recoveryRate: 0.95, peakMonth: 7, seasonality: 0.38 },
  { name: 'Meningitis', category: 'Bacterial', transmission: 'Droplet', baseCases: 18, cfr: 0.085, recoveryRate: 0.87, peakMonth: 2, seasonality: 0.44 },
];

export const DAYS = 365;
export const START_DATE = '2025-01-01';

export function getRegions(): string[] {
  return Array.from(new Set(COUNTRIES.map((c) => c.region)));
}

export const REGIONS = getRegions();

export function getTotalRows(): number {
  return COUNTRIES.length * DISEASES.length * DAYS;
}

export const TOTAL_ROWS = getTotalRows();

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function normalRandom(rand: () => number): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function formatDateOffset(offsetDays: number): string {
  const base = Date.UTC(2025, 0, 1);
  const d = new Date(base + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
}

export const DATES: string[] = Array.from({ length: DAYS }, (_, i) => formatDateOffset(i));

function affinityFactor(country: CountryMeta, disease: DiseaseMeta): number {
  const popScale = Math.pow(country.populationM / 80, 0.48);
  let climateMod = 1.0;

  if (disease.category === 'Vector-borne') {
    if (country.climate === 'tropical') climateMod = 1.95;
    else if (country.climate === 'arid') climateMod = 0.35;
    else if (country.climate === 'continental') climateMod = 0.18;
    else climateMod = 0.32;
  } else if (disease.category === 'Waterborne') {
    if (country.region === 'South Asia' || country.region === 'Sub-Saharan Africa') climateMod = 1.75;
    else if (country.region === 'South America') climateMod = 1.1;
    else if (country.region === 'Europe' || country.region === 'North America' || country.region === 'Oceania') climateMod = 0.22;
    else climateMod = 0.7;
  } else if (disease.name === 'Ebola') {
    climateMod = country.name === 'DR Congo' ? 3.2 : country.region === 'Sub-Saharan Africa' ? 0.65 : 0.03;
  } else if (disease.name === 'Polio') {
    climateMod = country.name === 'Pakistan' || country.name === 'Nigeria' ? 2.6 : country.region === 'South Asia' || country.region === 'Sub-Saharan Africa' ? 0.5 : 0.04;
  } else if (disease.name === 'Yellow fever') {
    climateMod = country.region === 'Sub-Saharan Africa' || country.region === 'South America' ? 1.8 : 0.05;
  } else if (disease.name === 'Meningitis') {
    climateMod = country.region === 'Sub-Saharan Africa' ? 2.1 : 0.45;
  } else if (disease.name === 'Influenza') {
    climateMod = country.climate === 'temperate' || country.climate === 'continental' ? 1.4 : 0.9;
  } else if (disease.name === 'Tuberculosis') {
    climateMod = country.region === 'South Asia' || country.region === 'Sub-Saharan Africa' ? 1.75 : 0.4;
  }

  return Math.max(0.02, popScale * climateMod);
}

interface CountrySlice {
  totalCases: Int32Array;
  newCases: Int32Array;
  deaths: Int32Array;
  recoveries: Int32Array;
  rollingAvg7d: Float32Array;
  growthRate: Float32Array;
  injectedAnomaly: Uint8Array;
  pairSeriesAnomalyScore: Float32Array;
  anomalyCount: number;
  maxAnomalyScore: number;
}

const SLICE_LEN = DISEASES.length * DAYS;

function generateCountrySlice(country: CountryMeta, seed: number): CountrySlice {
  const rand = mulberry32(seed);
  const totalCases = new Int32Array(SLICE_LEN);
  const newCases = new Int32Array(SLICE_LEN);
  const deaths = new Int32Array(SLICE_LEN);
  const recoveries = new Int32Array(SLICE_LEN);
  const rollingAvg7d = new Float32Array(SLICE_LEN);
  const growthRate = new Float32Array(SLICE_LEN);
  const injectedAnomaly = new Uint8Array(SLICE_LEN);
  const pairSeriesAnomalyScore = new Float32Array(SLICE_LEN);
  let anomalyCount = 0;
  let maxAnomalyScore = 0;

  const hemiShift = country.lat < 0 ? 182 : 0;

  for (let d = 0; d < DISEASES.length; d++) {
    const disease = DISEASES[d];
    const base = disease.baseCases * affinityFactor(country, disease);
    const offsetBase = d * DAYS;

    const surgeWindows: Array<{ start: number; duration: number; intensity: number }> = [];
    const surgeRoll = rand();
    if (surgeRoll < 0.34) {
      surgeWindows.push({
        start: Math.floor(35 + rand() * 280),
        duration: Math.floor(8 + rand() * 14),
        intensity: 2.1 + rand() * 2.2,
      });
    }
    if (surgeRoll < 0.11) {
      surgeWindows.push({
        start: Math.floor(220 + rand() * 125),
        duration: Math.floor(6 + rand() * 12),
        intensity: 2.5 + rand() * 2.6,
      });
    }

    let drift = 1.0;
    let cumulative = Math.round(base * (40 + rand() * 30));

    for (let t = 0; t < DAYS; t++) {
      const idx = offsetBase + t;
      const phase = ((t + hemiShift) / 365) * 2 * Math.PI - ((disease.peakMonth - 1) / 12) * 2 * Math.PI;
      const seasonal = 1 + disease.seasonality * Math.cos(phase);
      const weeklyEffect = 1 + 0.11 * Math.sin(((t % 7) / 7) * 2 * Math.PI);
      drift = Math.max(0.65, Math.min(1.5, drift * 0.92 + 0.08 + normalRandom(rand) * 0.045));

      let surgeFactor = 1.0;
      let isSurge = 0;
      for (const sw of surgeWindows) {
        if (t >= sw.start && t < sw.start + sw.duration) {
          const rel = (t - sw.start) / Math.max(1, sw.duration - 1);
          const bell = Math.sin(rel * Math.PI);
          surgeFactor = Math.max(surgeFactor, 1 + (sw.intensity - 1) * (0.35 + 0.65 * bell));
          if (bell > 0.45) isSurge = 1;
        }
      }

      const rawMean = Math.max(0, base * seasonal * weeklyEffect * drift * surgeFactor);
      const noise = normalRandom(rand) * Math.max(1, Math.sqrt(rawMean) * 1.15);
      const nc = Math.max(0, Math.round(rawMean + noise));
      const dCount = Math.max(0, Math.round(nc * disease.cfr * (0.8 + rand() * 0.4)));
      const rCount = Math.max(0, Math.round(nc * disease.recoveryRate * (0.85 + rand() * 0.25)));

      cumulative += nc;
      newCases[idx] = nc;
      totalCases[idx] = cumulative;
      deaths[idx] = dCount;
      recoveries[idx] = rCount;
      injectedAnomaly[idx] = isSurge;
    }

    let rollingSum = 0;
    for (let t = 0; t < DAYS; t++) {
      const idx = offsetBase + t;
      rollingSum += newCases[idx];
      if (t >= 7) rollingSum -= newCases[offsetBase + t - 7];
      const win = Math.min(7, t + 1);
      const avg = rollingSum / win;
      rollingAvg7d[idx] = Number(avg.toFixed(2));

      const prevAvg = t >= 7 ? rollingAvg7d[offsetBase + t - 7] : rollingAvg7d[offsetBase];
      const gr = prevAvg > 0.5 ? ((avg - prevAvg) / prevAvg) * 100 : avg > 0 ? 15 : 0;
      growthRate[idx] = Number(Math.max(-95, Math.min(450, gr)).toFixed(2));
    }

    let mean = 0;
    for (let t = 0; t < DAYS; t++) mean += newCases[offsetBase + t];
    mean /= DAYS;
    let variance = 0;
    for (let t = 0; t < DAYS; t++) {
      const diff = newCases[offsetBase + t] - mean;
      variance += diff * diff;
    }
    const std = Math.sqrt(variance / DAYS) || 1;
    for (let t = 0; t < DAYS; t++) {
      const idx = offsetBase + t;
      const z = (newCases[idx] - mean) / std;
      const gBoost = Math.max(0, growthRate[idx]) / 90;
      const score = 1 / (1 + Math.exp(-(0.62 * z + 0.55 * gBoost - 1.55)));
      pairSeriesAnomalyScore[idx] = Number(score.toFixed(4));
      if (score >= 0.62) {
        anomalyCount += 1;
        if (score > maxAnomalyScore) maxAnomalyScore = score;
      }
    }
  }

  return {
    totalCases,
    newCases,
    deaths,
    recoveries,
    rollingAvg7d,
    growthRate,
    injectedAnomaly,
    pairSeriesAnomalyScore,
    anomalyCount,
    maxAnomalyScore,
  };
}

export interface SyntheticDataset {
  totalCases: Int32Array;
  newCases: Int32Array;
  deaths: Int32Array;
  recoveries: Int32Array;
  rollingAvg7d: Float32Array;
  growthRate: Float32Array;
  injectedAnomaly: Uint8Array;
  dateIndex: Map<string, number>;
  countryIndex: Map<string, number>;
  diseaseIndex: Map<string, number>;
  countryAnomalyScore: Float32Array;
  countryAnomalyCount: Int32Array;
  pairSeriesAnomalyScore: Float32Array;
}

const countrySlices: CountrySlice[] = [];
let cachedDataset: SyntheticDataset | null = null;

function rebuildDatasetView(): SyntheticDataset {
  const C = COUNTRIES.length;
  const total = C * SLICE_LEN;
  const totalCases = new Int32Array(total);
  const newCases = new Int32Array(total);
  const deaths = new Int32Array(total);
  const recoveries = new Int32Array(total);
  const rollingAvg7d = new Float32Array(total);
  const growthRate = new Float32Array(total);
  const injectedAnomaly = new Uint8Array(total);
  const pairSeriesAnomalyScore = new Float32Array(total);
  const countryAnomalyScore = new Float32Array(C);
  const countryAnomalyCount = new Int32Array(C);

  for (let c = 0; c < C; c++) {
    const s = countrySlices[c];
    const dest = c * SLICE_LEN;
    totalCases.set(s.totalCases, dest);
    newCases.set(s.newCases, dest);
    deaths.set(s.deaths, dest);
    recoveries.set(s.recoveries, dest);
    rollingAvg7d.set(s.rollingAvg7d, dest);
    growthRate.set(s.growthRate, dest);
    injectedAnomaly.set(s.injectedAnomaly, dest);
    pairSeriesAnomalyScore.set(s.pairSeriesAnomalyScore, dest);
    countryAnomalyCount[c] = s.anomalyCount;
    countryAnomalyScore[c] = s.maxAnomalyScore;
  }

  const dateIndex = new Map<string, number>();
  DATES.forEach((d, i) => dateIndex.set(d, i));
  const countryIndex = new Map<string, number>();
  COUNTRIES.forEach((c, i) => countryIndex.set(c.name, i));
  const diseaseIndex = new Map<string, number>();
  DISEASES.forEach((d, i) => diseaseIndex.set(d.name, i));

  cachedDataset = {
    totalCases,
    newCases,
    deaths,
    recoveries,
    rollingAvg7d,
    growthRate,
    injectedAnomaly,
    dateIndex,
    countryIndex,
    diseaseIndex,
    countryAnomalyScore,
    countryAnomalyCount,
    pairSeriesAnomalyScore,
  };
  return cachedDataset;
}

export function getDataset(): SyntheticDataset {
  if (cachedDataset) return cachedDataset;
  countrySlices.length = 0;
  for (let c = 0; c < COUNTRIES.length; c++) {
    countrySlices.push(generateCountrySlice(COUNTRIES[c], 20250421 + c * 7919));
  }
  return rebuildDatasetView();
}

function titleCaseCountry(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((w) => (w.length <= 2 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()))
    .join(' ');
}

export function addOrFindCountry(rawName: string): { country: CountryMeta; created: boolean } {
  getDataset();
  const cleaned = rawName.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    throw new Error('Country name cannot be empty.');
  }
  if (cleaned.length > 60) {
    throw new Error('Country name must be 60 characters or fewer.');
  }
  const lower = cleaned.toLowerCase();

  // Check if country already exists (case-insensitive)
  const existing = COUNTRIES.find((c) => c.name.toLowerCase() === lower);
  if (existing) {
    return { country: existing, created: false };
  }

  const known = KNOWN_COUNTRIES[lower];
  const seed = hashString(lower);
  const rand = mulberry32(seed);

  let meta: CountryMeta;
  if (known) {
    meta = {
      name: titleCaseCountry(cleaned),
      ...known,
      isCustom: true,
    };
  } else {
    const code = cleaned
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 3)
      .toUpperCase()
      .padEnd(3, 'X');
    const climatePool: Array<CountryMeta['climate']> = ['temperate', 'tropical', 'arid', 'continental'];
    const regionPool = [
      'Europe',
      'Sub-Saharan Africa',
      'East & Southeast Asia',
      'South America',
      'Middle East & North Africa',
      'North America',
    ];
    meta = {
      name: titleCaseCountry(cleaned),
      isoCode: code,
      isoNum: String(900 + (seed % 98)),
      region: regionPool[seed % regionPool.length],
      lat: Number((-25 + rand() * 75).toFixed(2)),
      lon: Number((-90 + rand() * 210).toFixed(2)),
      populationM: Math.round(12 + rand() * 95),
      climate: climatePool[seed % climatePool.length],
      isCustom: true,
    };
  }

  COUNTRIES.push(meta);
  countrySlices.push(generateCountrySlice(meta, seed ^ 0x9e3779b9));
  rebuildDatasetView();
  return { country: meta, created: true };
}

export function classifyRisk(score: number, growthRate: number): RiskLevel {
  if (score >= 0.72 || (score >= 0.64 && growthRate >= 60)) return 'High';
  if (score >= 0.56 || growthRate >= 35) return 'Moderate';
  return 'Low';
}

export function getRowIndex(c: number, d: number, t: number): number {
  return (c * DISEASES.length + d) * DAYS + t;
}

export function resolveDateBounds(startDate?: string, endDate?: string): [number, number] {
  const ds = getDataset();
  const s = startDate && ds.dateIndex.has(startDate) ? (ds.dateIndex.get(startDate) as number) : 0;
  const e = endDate && ds.dateIndex.has(endDate) ? (ds.dateIndex.get(endDate) as number) : DAYS - 1;
  return s <= e ? [s, e] : [e, s];
}

export function buildDashboardSummary(params: {
  country?: string;
  disease?: string;
  region?: string;
  startDate?: string;
  endDate?: string;
}): DashboardSummary {
  const ds = getDataset();
  const C = COUNTRIES.length;
  const D = DISEASES.length;
  const [tStart, tEnd] = resolveDateBounds(params.startDate, params.endDate);

  const selectedCountries: number[] = [];
  for (let c = 0; c < C; c++) {
    if (
      params.country &&
      params.country !== 'All' &&
      COUNTRIES[c].name.toLowerCase() !== params.country.toLowerCase()
    ) {
      continue;
    }
    if (params.region && params.region !== 'All' && COUNTRIES[c].region !== params.region) continue;
    selectedCountries.push(c);
  }
  const selectedDiseases: number[] = [];
  for (let d = 0; d < D; d++) {
    if (params.disease && params.disease !== 'All' && DISEASES[d].name !== params.disease) continue;
    selectedDiseases.push(d);
  }

  const numDays = tEnd - tStart + 1;
  const dailyNew = new Float64Array(numDays);
  const dailyDeaths = new Float64Array(numDays);
  const dailyRec = new Float64Array(numDays);
  const dailyGrowthSum = new Float64Array(numDays);
  const dailyGrowthCnt = new Int32Array(numDays);

  const disNew = new Float64Array(D);
  const disDeaths = new Float64Array(D);
  const disRec = new Float64Array(D);
  const disGrowthSum = new Float64Array(D);
  const disAnom = new Int32Array(D);

  const countryNew = new Float64Array(C);
  const countryDeaths = new Float64Array(C);
  const countryRec = new Float64Array(C);
  const countryGrowthSum = new Float64Array(C);
  const countryAnom = new Int32Array(C);
  const countryMaxScore = new Float32Array(C);
  const countryTopDisIdx = new Int32Array(C);
  const countryTopDisVal = new Float64Array(C);

  const regionMap = new Map<string, { newCases: number; deaths: number; countries: Set<string>; anomalies: number }>();

  let totalNewCases = 0;
  let totalDeaths = 0;
  let totalRecoveries = 0;
  let activeAnomalySignals = 0;
  let highRiskSignals = 0;

  for (const c of selectedCountries) {
    const cMeta = COUNTRIES[c];
    if (!regionMap.has(cMeta.region)) {
      regionMap.set(cMeta.region, { newCases: 0, deaths: 0, countries: new Set(), anomalies: 0 });
    }
    const regEntry = regionMap.get(cMeta.region)!;
    regEntry.countries.add(cMeta.name);

    for (const d of selectedDiseases) {
      let pairTotal = 0;
      const offset = (c * D + d) * DAYS;
      for (let t = tStart; t <= tEnd; t++) {
        const idx = offset + t;
        const nc = ds.newCases[idx];
        const dc = ds.deaths[idx];
        const rc = ds.recoveries[idx];
        const gr = ds.growthRate[idx];
        const sc = ds.pairSeriesAnomalyScore[idx];
        const rel = t - tStart;

        totalNewCases += nc;
        totalDeaths += dc;
        totalRecoveries += rc;
        pairTotal += nc;

        dailyNew[rel] += nc;
        dailyDeaths[rel] += dc;
        dailyRec[rel] += rc;
        dailyGrowthSum[rel] += gr;
        dailyGrowthCnt[rel] += 1;

        disNew[d] += nc;
        disDeaths[d] += dc;
        disRec[d] += rc;
        disGrowthSum[d] += gr;

        countryNew[c] += nc;
        countryDeaths[c] += dc;
        countryRec[c] += rc;
        countryGrowthSum[c] += gr;

        regEntry.newCases += nc;
        regEntry.deaths += dc;

        if (sc >= 0.62) {
          activeAnomalySignals += 1;
          disAnom[d] += 1;
          countryAnom[c] += 1;
          regEntry.anomalies += 1;
          if (classifyRisk(sc, gr) === 'High') {
            highRiskSignals += 1;
          }
        }
        if (sc > countryMaxScore[c]) countryMaxScore[c] = sc;
      }

      if (pairTotal > countryTopDisVal[c]) {
        countryTopDisVal[c] = pairTotal;
        countryTopDisIdx[c] = d;
      }
    }
  }

  const dailyTrend: DashboardSummary['dailyTrend'] = [];
  let winSum = 0;
  for (let i = 0; i < numDays; i++) {
    winSum += dailyNew[i];
    if (i >= 7) winSum -= dailyNew[i - 7];
    const winLen = Math.min(7, i + 1);
    dailyTrend.push({
      date: DATES[tStart + i],
      newCases: Math.round(dailyNew[i]),
      rollingAvg7d: Number((winSum / winLen).toFixed(1)),
      deaths: Math.round(dailyDeaths[i]),
      recoveries: Math.round(dailyRec[i]),
      growthRate: dailyGrowthCnt[i] > 0 ? Number((dailyGrowthSum[i] / dailyGrowthCnt[i]).toFixed(2)) : 0,
    });
  }

  const weeklyTrend: DashboardSummary['weeklyTrend'] = [];
  for (let i = 0; i < numDays; i += 7) {
    let wCases = 0;
    let wDeaths = 0;
    let wRec = 0;
    const end = Math.min(numDays, i + 7);
    for (let j = i; j < end; j++) {
      wCases += dailyNew[j];
      wDeaths += dailyDeaths[j];
      wRec += dailyRec[j];
    }
    weeklyTrend.push({
      week: DATES[tStart + i].slice(5),
      newCases: Math.round(wCases),
      deaths: Math.round(wDeaths),
      recoveries: Math.round(wRec),
    });
  }

  const disDenom = Math.max(1, selectedCountries.length * numDays);
  const byDisease = selectedDiseases
    .map((d) => ({
      disease: DISEASES[d].name,
      newCases: Math.round(disNew[d]),
      deaths: Math.round(disDeaths[d]),
      recoveries: Math.round(disRec[d]),
      avgGrowth: Number((disGrowthSum[d] / disDenom).toFixed(2)),
      anomalies: disAnom[d],
    }))
    .sort((a, b) => b.newCases - a.newCases);

  const countryDenom = Math.max(1, selectedDiseases.length * numDays);
  const byCountry = selectedCountries
    .map((c) => {
      const m = COUNTRIES[c];
      const maxS = Number(countryMaxScore[c].toFixed(3));
      const anomCnt = countryAnom[c];
      const riskLevel: RiskLevel =
        anomCnt >= 45 || maxS >= 0.86 ? 'High' : anomCnt >= 18 || maxS >= 0.68 ? 'Moderate' : 'Low';
      return {
        country: m.name,
        region: m.region,
        isoNum: m.isoNum,
        isoCode: m.isoCode,
        lat: m.lat,
        lon: m.lon,
        newCases: Math.round(countryNew[c]),
        deaths: Math.round(countryDeaths[c]),
        recoveries: Math.round(countryRec[c]),
        avgGrowth: Number((countryGrowthSum[c] / countryDenom).toFixed(2)),
        anomalyCount: anomCnt,
        maxAnomalyScore: maxS,
        topDisease: DISEASES[countryTopDisIdx[c]].name,
        riskLevel,
      };
    })
    .sort((a, b) => b.newCases - a.newCases);

  const byRegion = Array.from(regionMap.entries())
    .map(([region, v]) => ({
      region,
      newCases: Math.round(v.newCases),
      deaths: Math.round(v.deaths),
      countries: v.countries.size,
      anomalies: v.anomalies,
    }))
    .sort((a, b) => b.newCases - a.newCases);

  return {
    kpis: {
      totalCountries: selectedCountries.length,
      totalDiseases: selectedDiseases.length,
      totalReportedCases: Math.round(totalNewCases),
      activeAnomalySignals,
      highRiskSignals,
      averageDailyCases: Math.round(totalNewCases / Math.max(1, numDays)),
      totalDeaths: Math.round(totalDeaths),
      totalRecoveries: Math.round(totalRecoveries),
      recordCount: selectedCountries.length * selectedDiseases.length * numDays,
    },
    dailyTrend,
    weeklyTrend,
    byDisease,
    byCountry,
    byRegion,
    dateRange: { start: DATES[tStart], end: DATES[tEnd] },
  };
}

export function buildComparison(countries: string[], diseases: string[]): ComparisonResponse {
  const ds = getDataset();
  const D = DISEASES.length;
  const cIndices = countries
    .map((n) => COUNTRIES.findIndex((c) => c.name.toLowerCase() === n.toLowerCase()))
    .filter((v) => v >= 0);
  const dIndices =
    diseases.length > 0
      ? diseases.map((n) => ds.diseaseIndex.get(n)).filter((v): v is number => v !== undefined)
      : DISEASES.map((_, i) => i);

  const summaries: ComparisonResponse['summaries'] = [];
  const dailyMaps: number[][] = cIndices.map(() => new Array(DAYS).fill(0));
  const growthMaps: number[][] = cIndices.map(() => new Array(DAYS).fill(0));
  const diseaseTotals: Map<string, Record<string, number>> = new Map();

  for (const d of dIndices) {
    diseaseTotals.set(DISEASES[d].name, {});
  }

  cIndices.forEach((c, ci) => {
    const cMeta = COUNTRIES[c];
    let totalNew = 0;
    let totalDeaths = 0;
    let totalRec = 0;
    let growthSum = 0;
    let anomCount = 0;
    let topD = DISEASES[dIndices[0]].name;
    let topDVal = -1;

    for (const d of dIndices) {
      const offset = (c * D + d) * DAYS;
      let dSum = 0;
      for (let t = 0; t < DAYS; t++) {
        const idx = offset + t;
        const nc = ds.newCases[idx];
        totalNew += nc;
        dSum += nc;
        totalDeaths += ds.deaths[idx];
        totalRec += ds.recoveries[idx];
        growthSum += ds.growthRate[idx];
        dailyMaps[ci][t] += nc;
        growthMaps[ci][t] += ds.growthRate[idx] / Math.max(1, dIndices.length);
        if (ds.pairSeriesAnomalyScore[idx] >= 0.62) anomCount += 1;
      }
      if (dSum > topDVal) {
        topDVal = dSum;
        topD = DISEASES[d].name;
      }
      const dm = diseaseTotals.get(DISEASES[d].name);
      if (dm) dm[cMeta.name] = Math.round(dSum);
    }

    summaries.push({
      country: cMeta.name,
      region: cMeta.region,
      totalNewCases: Math.round(totalNew),
      avgDailyCases: Math.round(totalNew / DAYS),
      deaths: Math.round(totalDeaths),
      recoveries: Math.round(totalRec),
      avgGrowthRate: Number((growthSum / Math.max(1, dIndices.length * DAYS)).toFixed(2)),
      anomalyCount: anomCount,
      topDisease: topD,
    });
  });

  const dailySeries: Array<Record<string, number | string>> = [];
  const growthSeries: Array<Record<string, number | string>> = [];
  for (let t = 0; t < DAYS; t += 7) {
    const dp: Record<string, number | string> = { date: DATES[t] };
    const gp: Record<string, number | string> = { date: DATES[t] };
    const end = Math.min(DAYS, t + 7);
    const len = end - t;
    cIndices.forEach((c, ci) => {
      let s = 0;
      let g = 0;
      for (let k = t; k < end; k++) {
        s += dailyMaps[ci][k];
        g += growthMaps[ci][k];
      }
      dp[COUNTRIES[c].name] = Math.round(s / len);
      gp[COUNTRIES[c].name] = Number((g / len).toFixed(2));
    });
    dailySeries.push(dp);
    growthSeries.push(gp);
  }

  const diseaseDistribution = dIndices.map((d) => {
    const name = DISEASES[d].name;
    return {
      disease: name,
      ...(diseaseTotals.get(name) ?? {}),
    };
  });

  return {
    countries: cIndices.map((c) => COUNTRIES[c].name),
    diseases: dIndices.map((d) => DISEASES[d].name),
    summaries,
    dailySeries,
    growthSeries,
    diseaseDistribution,
  };
}

export function queryExplorer(params: {
  search?: string;
  country?: string;
  disease?: string;
  region?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}): ExplorerResponse {
  const ds = getDataset();
  const C = COUNTRIES.length;
  const D = DISEASES.length;
  const [tStart, tEnd] = resolveDateBounds(params.startDate, params.endDate);
  const q = (params.search || '').trim().toLowerCase();
  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(100, Math.max(10, params.pageSize || 25));

  const matches: number[] = [];
  let sumNew = 0;
  let sumDeaths = 0;
  let sumRec = 0;
  let maxNew = 0;

  for (let c = 0; c < C; c++) {
    const cMeta = COUNTRIES[c];
    if (
      params.country &&
      params.country !== 'All' &&
      cMeta.name.toLowerCase() !== params.country.toLowerCase()
    ) {
      continue;
    }
    if (params.region && params.region !== 'All' && cMeta.region !== params.region) continue;
    for (let d = 0; d < D; d++) {
      const dMeta = DISEASES[d];
      if (params.disease && params.disease !== 'All' && dMeta.name !== params.disease) continue;
      const textHit =
        !q ||
        cMeta.name.toLowerCase().includes(q) ||
        cMeta.region.toLowerCase().includes(q) ||
        dMeta.name.toLowerCase().includes(q);
      const offset = (c * D + d) * DAYS;
      for (let t = tStart; t <= tEnd; t++) {
        if (!textHit && !DATES[t].includes(q)) continue;
        const idx = offset + t;
        matches.push(idx);
        const nc = ds.newCases[idx];
        sumNew += nc;
        sumDeaths += ds.deaths[idx];
        sumRec += ds.recoveries[idx];
        if (nc > maxNew) maxNew = nc;
      }
    }
  }

  const sortBy = params.sortBy || 'date';
  const dir = params.sortDir === 'asc' ? 1 : -1;
  matches.sort((a, b) => {
    switch (sortBy) {
      case 'newCases':
        return (ds.newCases[a] - ds.newCases[b]) * dir;
      case 'totalCases':
        return (ds.totalCases[a] - ds.totalCases[b]) * dir;
      case 'deaths':
        return (ds.deaths[a] - ds.deaths[b]) * dir;
      case 'recoveries':
        return (ds.recoveries[a] - ds.recoveries[b]) * dir;
      case 'rollingAvg7d':
        return (ds.rollingAvg7d[a] - ds.rollingAvg7d[b]) * dir;
      case 'growthRate':
        return (ds.growthRate[a] - ds.growthRate[b]) * dir;
      case 'country': {
        const ca = Math.floor(a / (D * DAYS));
        const cb = Math.floor(b / (D * DAYS));
        return COUNTRIES[ca].name.localeCompare(COUNTRIES[cb].name) * dir;
      }
      case 'disease': {
        const da = Math.floor((a % (D * DAYS)) / DAYS);
        const db = Math.floor((b % (D * DAYS)) / DAYS);
        return DISEASES[da].name.localeCompare(DISEASES[db].name) * dir;
      }
      default: {
        const ta = a % DAYS;
        const tb = b % DAYS;
        return (ta - tb) * dir;
      }
    }
  });

  const totalRows = matches.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageIndices = matches.slice(startIdx, startIdx + pageSize);

  const rows: DailyRecord[] = pageIndices.map((idx) => {
    const c = Math.floor(idx / (D * DAYS));
    const rem = idx % (D * DAYS);
    const d = Math.floor(rem / DAYS);
    const t = rem % DAYS;
    return {
      date: DATES[t],
      country: COUNTRIES[c].name,
      region: COUNTRIES[c].region,
      disease: DISEASES[d].name,
      totalCases: ds.totalCases[idx],
      newCases: ds.newCases[idx],
      deaths: ds.deaths[idx],
      recoveries: ds.recoveries[idx],
      rollingAvg7d: ds.rollingAvg7d[idx],
      growthRate: ds.growthRate[idx],
    };
  });

  return {
    page: safePage,
    pageSize,
    totalRows,
    totalPages,
    rows,
    summary: {
      sumNewCases: sumNew,
      avgNewCases: totalRows > 0 ? Number((sumNew / totalRows).toFixed(1)) : 0,
      sumDeaths,
      sumRecoveries: sumRec,
      maxNewCases: maxNew,
      minDate: DATES[tStart],
      maxDate: DATES[tEnd],
    },
  };
}

export function generateCsvChunk(params: {
  country?: string;
  disease?: string;
  region?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
}): string {
  const ds = getDataset();
  const C = COUNTRIES.length;
  const D = DISEASES.length;
  const [tStart, tEnd] = resolveDateBounds(params.startDate, params.endDate);
  const lines: string[] = [
    'Date,Country,Region,Disease,Total_Cases,New_Cases,Deaths,Recoveries,Rolling_Avg_7d,Growth_Rate',
  ];
  const limit = params.limit ?? getTotalRows();
  let count = 0;

  for (let c = 0; c < C; c++) {
    const cMeta = COUNTRIES[c];
    if (
      params.country &&
      params.country !== 'All' &&
      cMeta.name.toLowerCase() !== params.country.toLowerCase()
    ) {
      continue;
    }
    if (params.region && params.region !== 'All' && cMeta.region !== params.region) continue;
    for (let d = 0; d < D; d++) {
      const dMeta = DISEASES[d];
      if (params.disease && params.disease !== 'All' && dMeta.name !== params.disease) continue;
      const offset = (c * D + d) * DAYS;
      for (let t = tStart; t <= tEnd; t++) {
        const idx = offset + t;
        lines.push(
          `${DATES[t]},${cMeta.name},${cMeta.region},${dMeta.name},${ds.totalCases[idx]},${ds.newCases[idx]},${ds.deaths[idx]},${ds.recoveries[idx]},${ds.rollingAvg7d[idx]},${ds.growthRate[idx]}`
        );
        count++;
        if (count >= limit) return lines.join('\n');
      }
    }
  }
  return lines.join('\n');
}
