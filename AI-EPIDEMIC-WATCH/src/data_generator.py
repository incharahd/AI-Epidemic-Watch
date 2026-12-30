"""Synthetic epidemiological dataset generator (30 countries x 15 diseases x 365 days).

All generated values are strictly synthetic for academic development and testing.
Never present generated records as actual public-health surveillance reports.
"""
from __future__ import annotations

from pathlib import Path
import numpy as np
import pandas as pd

COUNTRIES = [
    ("United States", "USA", "North America", 39.8, -98.5, 334, "temperate"),
    ("Canada", "CAN", "North America", 56.1, -106.3, 40, "continental"),
    ("Mexico", "MEX", "North America", 23.6, -102.5, 128, "tropical"),
    ("Brazil", "BRA", "South America", -14.2, -51.9, 215, "tropical"),
    ("Argentina", "ARG", "South America", -38.4, -63.6, 46, "temperate"),
    ("Colombia", "COL", "South America", 4.6, -74.3, 52, "tropical"),
    ("Peru", "PER", "South America", -9.2, -75.0, 34, "tropical"),
    ("United Kingdom", "GBR", "Europe", 55.4, -3.4, 68, "temperate"),
    ("Germany", "DEU", "Europe", 51.2, 10.4, 84, "temperate"),
    ("France", "FRA", "Europe", 46.2, 2.2, 65, "temperate"),
    ("Italy", "ITA", "Europe", 41.9, 12.6, 59, "temperate"),
    ("Spain", "ESP", "Europe", 40.5, -3.7, 48, "temperate"),
    ("Ukraine", "UKR", "Europe", 48.4, 31.2, 37, "continental"),
    ("Nigeria", "NGA", "Sub-Saharan Africa", 9.1, 8.7, 223, "tropical"),
    ("South Africa", "ZAF", "Sub-Saharan Africa", -30.6, 22.9, 60, "temperate"),
    ("Kenya", "KEN", "Sub-Saharan Africa", -0.02, 37.9, 55, "tropical"),
    ("Ethiopia", "ETH", "Sub-Saharan Africa", 9.1, 40.5, 126, "tropical"),
    ("DR Congo", "COD", "Sub-Saharan Africa", -4.0, 21.8, 102, "tropical"),
    ("Ghana", "GHA", "Sub-Saharan Africa", 7.9, -1.0, 34, "tropical"),
    ("Egypt", "EGY", "Middle East & North Africa", 26.8, 30.8, 112, "arid"),
    ("Saudi Arabia", "SAU", "Middle East & North Africa", 23.9, 45.1, 36, "arid"),
    ("India", "IND", "South Asia", 20.6, 79.0, 1428, "tropical"),
    ("Pakistan", "PAK", "South Asia", 30.4, 69.3, 240, "arid"),
    ("Bangladesh", "BGD", "South Asia", 23.7, 90.4, 173, "tropical"),
    ("China", "CHN", "East & Southeast Asia", 35.9, 104.2, 1425, "temperate"),
    ("Japan", "JPN", "East & Southeast Asia", 36.2, 138.3, 123, "temperate"),
    ("Indonesia", "IDN", "East & Southeast Asia", -0.8, 113.9, 277, "tropical"),
    ("Thailand", "THA", "East & Southeast Asia", 15.9, 100.9, 72, "tropical"),
    ("Philippines", "PHL", "East & Southeast Asia", 12.9, 121.8, 117, "tropical"),
    ("Australia", "AUS", "Oceania", -25.3, 133.8, 26, "temperate"),
]

DISEASES = [
    ("COVID-19", "Respiratory", 185, 0.011, 0.94, 1, 0.35),
    ("Dengue", "Vector-borne", 145, 0.004, 0.96, 8, 0.62),
    ("Malaria", "Vector-borne", 210, 0.006, 0.93, 7, 0.55),
    ("Cholera", "Waterborne", 58, 0.016, 0.95, 8, 0.50),
    ("Ebola", "Hemorrhagic", 3, 0.420, 0.55, 5, 0.20),
    ("Measles", "Viral", 46, 0.008, 0.96, 3, 0.42),
    ("Influenza", "Respiratory", 240, 0.002, 0.98, 1, 0.68),
    ("Tuberculosis", "Bacterial", 120, 0.045, 0.85, 6, 0.14),
    ("Mpox", "Viral", 14, 0.018, 0.93, 6, 0.25),
    ("Zika", "Vector-borne", 22, 0.001, 0.98, 9, 0.58),
    ("Chikungunya", "Vector-borne", 34, 0.0015, 0.97, 9, 0.56),
    ("Yellow fever", "Vector-borne", 9, 0.075, 0.88, 4, 0.40),
    ("Polio", "Viral", 2, 0.050, 0.91, 8, 0.30),
    ("Typhoid", "Waterborne", 78, 0.009, 0.95, 7, 0.38),
    ("Meningitis", "Bacterial", 18, 0.085, 0.87, 2, 0.44),
]

COUNTRY_COORDS = {name: {"iso": iso, "region": reg, "lat": lat, "lon": lon} for name, iso, reg, lat, lon, _, _ in COUNTRIES}


def _affinity_factor(country: tuple, disease: tuple) -> float:
    name, _, region, _, _, pop_m, climate = country
    d_name, category, *_ = disease
    pop_scale = (pop_m / 80.0) ** 0.48
    mod = 1.0
    if category == "Vector-borne":
        mod = {"tropical": 1.95, "arid": 0.35, "continental": 0.18}.get(climate, 0.32)
    elif category == "Waterborne":
        if region in ("South Asia", "Sub-Saharan Africa"):
            mod = 1.75
        elif region == "South America":
            mod = 1.1
        elif region in ("Europe", "North America", "Oceania"):
            mod = 0.22
        else:
            mod = 0.70
    elif d_name == "Ebola":
        mod = 3.2 if name == "DR Congo" else (0.65 if region == "Sub-Saharan Africa" else 0.03)
    elif d_name == "Polio":
        mod = 2.6 if name in ("Pakistan", "Nigeria") else (0.5 if region in ("South Asia", "Sub-Saharan Africa") else 0.04)
    elif d_name == "Yellow fever":
        mod = 1.8 if region in ("Sub-Saharan Africa", "South America") else 0.05
    elif d_name == "Meningitis":
        mod = 2.1 if region == "Sub-Saharan Africa" else 0.45
    elif d_name == "Influenza":
        mod = 1.4 if climate in ("temperate", "continental") else 0.9
    elif d_name == "Tuberculosis":
        mod = 1.75 if region in ("South Asia", "Sub-Saharan Africa") else 0.40
    return max(0.02, pop_scale * mod)


def generate_dataset(
    output_path: str = "data/disease_data.csv",
    days: int = 365,
    start_date: str = "2025-01-01",
    seed: int = 20250421,
) -> pd.DataFrame:
    """Generate and save the synthetic epidemiological dataset."""
    rng = np.random.default_rng(seed)
    dates = pd.date_range(start=start_date, periods=days, freq="D")
    t_arr = np.arange(days)
    records: list[pd.DataFrame] = []

    for country in COUNTRIES:
        c_name, _, region, lat, *_ = country
        hemi_shift = 182 if lat < 0 else 0

        for disease in DISEASES:
            d_name, _, base_cases, cfr, rec_rate, peak_month, seasonality = disease
            base = base_cases * _affinity_factor(country, disease)

            phase = ((t_arr + hemi_shift) / 365.0) * 2 * np.pi - ((peak_month - 1) / 12.0) * 2 * np.pi
            seasonal = 1.0 + seasonality * np.cos(phase)
            weekly = 1.0 + 0.11 * np.sin(((t_arr % 7) / 7.0) * 2 * np.pi)

            # Random drifting autocorrelation
            drift = np.ones(days)
            for t in range(1, days):
                drift[t] = np.clip(drift[t - 1] * 0.92 + 0.08 + rng.normal(0, 0.045), 0.65, 1.50)

            # Inject synthetic surge windows so anomaly detection has realistic spikes
            surge = np.ones(days)
            roll = rng.random()
            if roll < 0.34:
                s0 = int(rng.integers(35, 315))
                dur = int(rng.integers(8, 22))
                intensity = float(rng.uniform(2.1, 4.3))
                rel = np.linspace(0, np.pi, dur)
                end = min(days, s0 + dur)
                surge[s0:end] = np.maximum(surge[s0:end], 1 + (intensity - 1) * (0.35 + 0.65 * np.sin(rel[: end - s0])))
            if roll < 0.11:
                s1 = int(rng.integers(220, 345))
                dur = int(rng.integers(6, 18))
                intensity = float(rng.uniform(2.5, 5.1))
                rel = np.linspace(0, np.pi, dur)
                end = min(days, s1 + dur)
                surge[s1:end] = np.maximum(surge[s1:end], 1 + (intensity - 1) * (0.35 + 0.65 * np.sin(rel[: end - s1])))

            raw_mean = np.maximum(0.0, base * seasonal * weekly * drift * surge)
            noise = rng.normal(0.0, np.maximum(1.0, np.sqrt(raw_mean) * 1.15))
            new_cases = np.maximum(0, np.round(raw_mean + noise)).astype(int)
            deaths = np.maximum(0, np.round(new_cases * cfr * rng.uniform(0.8, 1.2, size=days))).astype(int)
            recoveries = np.maximum(0, np.round(new_cases * rec_rate * rng.uniform(0.85, 1.10, size=days))).astype(int)

            initial_cum = int(round(base * rng.uniform(40, 70)))
            total_cases = initial_cum + np.cumsum(new_cases)

            rolling_7d = pd.Series(new_cases).rolling(window=7, min_periods=1).mean().round(2)
            prev_7d = rolling_7d.shift(7).fillna(rolling_7d.iloc[0])
            growth = np.where(prev_7d > 0.5, ((rolling_7d - prev_7d) / prev_7d) * 100.0, np.where(rolling_7d > 0, 15.0, 0.0))
            growth = np.clip(growth, -95.0, 450.0).round(2)

            records.append(
                pd.DataFrame(
                    {
                        "Date": dates.strftime("%Y-%m-%d"),
                        "Country": c_name,
                        "Region": region,
                        "Disease": d_name,
                        "Total_Cases": total_cases,
                        "New_Cases": new_cases,
                        "Deaths": deaths,
                        "Recoveries": recoveries,
                        "Rolling_Avg_7d": rolling_7d.values,
                        "Growth_Rate": growth,
                    }
                )
            )

    df = pd.concat(records, ignore_index=True)
    out = Path(output_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(out, index=False)
    return df


if __name__ == "__main__":
    generated = generate_dataset()
    print(f"Generated synthetic dataset: {len(generated):,} rows -> data/disease_data.csv")
