"""Feature engineering for anomaly detection and time-series forecasting."""
from __future__ import annotations

import numpy as np
import pandas as pd

FORECAST_FEATURES = [
    "lag_1",
    "lag_7",
    "lag_14",
    "rolling_7",
    "rolling_14",
    "growth_rate",
    "sin_doy",
    "cos_doy",
    "day_of_week",
]


def add_anomaly_features(df: pd.DataFrame) -> pd.DataFrame:
    """Compute standardized z-score, ratio to 7d baseline, and death ratio."""
    out = df.sort_values(["Country", "Disease", "Date"]).copy()

    stats = out.groupby(["Country", "Disease"])["New_Cases"].agg(["mean", "std"]).reset_index()
    stats["std"] = stats["std"].replace(0, 1.0).fillna(1.0)
    out = out.merge(stats, on=["Country", "Disease"], how="left")

    out["Z_Score"] = ((out["New_Cases"] - out["mean"]) / out["std"]).round(3)
    out["Ratio_To_7d"] = np.where(
        out["Rolling_Avg_7d"] > 0.5,
        out["New_Cases"] / out["Rolling_Avg_7d"],
        1.0,
    ).round(3)
    out["Death_Ratio"] = np.where(
        out["New_Cases"] > 0,
        out["Deaths"] / out["New_Cases"],
        0.0,
    ).round(4)

    return out.drop(columns=["mean", "std"])


def build_forecast_features(series_df: pd.DataFrame) -> pd.DataFrame:
    """Construct leak-free lagged features for a single (Country, Disease) time series."""
    out = series_df.sort_values("Date").copy().reset_index(drop=True)
    out["lag_1"] = out["New_Cases"].shift(1)
    out["lag_7"] = out["New_Cases"].shift(7)
    out["lag_14"] = out["New_Cases"].shift(14)
    out["rolling_7"] = out["New_Cases"].shift(1).rolling(7, min_periods=1).mean()
    out["rolling_14"] = out["New_Cases"].shift(1).rolling(14, min_periods=1).mean()
    prev_7 = out["New_Cases"].shift(8).rolling(7, min_periods=1).mean()
    out["growth_rate"] = np.where(prev_7 > 0.5, ((out["rolling_7"] - prev_7) / prev_7) * 100.0, 0.0)

    doy = out["Date"].dt.dayofyear.values
    out["sin_doy"] = np.sin(2 * np.pi * doy / 365.0)
    out["cos_doy"] = np.cos(2 * np.pi * doy / 365.0)
    out["day_of_week"] = out["Date"].dt.dayofweek
    return out.dropna().reset_index(drop=True)
