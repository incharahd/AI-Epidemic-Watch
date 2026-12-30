"""Data loading, validation, and preprocessing helpers."""
from __future__ import annotations

import pandas as pd
import numpy as np

REQUIRED_COLUMNS = [
    "Date",
    "Country",
    "Region",
    "Disease",
    "Total_Cases",
    "New_Cases",
    "Deaths",
    "Recoveries",
    "Rolling_Avg_7d",
    "Growth_Rate",
]


def load_and_clean_data(csv_path: str = "data/disease_data.csv") -> pd.DataFrame:
    """Load epidemiological CSV, validate columns, impute missing values, and sort."""
    df = pd.read_csv(csv_path)
    missing = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing:
        raise ValueError(f"Dataset is missing required columns: {missing}")

    df["Date"] = pd.to_datetime(df["Date"], errors="coerce")
    df = df.dropna(subset=["Date", "Country", "Disease"]).copy()

    numeric_cols = ["Total_Cases", "New_Cases", "Deaths", "Recoveries", "Rolling_Avg_7d", "Growth_Rate"]
    for col in numeric_cols:
        df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0)

    df["New_Cases"] = df["New_Cases"].clip(lower=0).astype(int)
    df["Deaths"] = df["Deaths"].clip(lower=0).astype(int)
    df["Recoveries"] = df["Recoveries"].clip(lower=0).astype(int)
    df["Total_Cases"] = df["Total_Cases"].clip(lower=0).astype(int)
    df["Growth_Rate"] = df["Growth_Rate"].replace([np.inf, -np.inf], 0).clip(-95, 450)

    df = df.sort_values(["Country", "Disease", "Date"]).reset_index(drop=True)
    return df


def filter_dataframe(
    df: pd.DataFrame,
    countries: list[str] | None = None,
    diseases: list[str] | None = None,
    regions: list[str] | None = None,
    date_range: tuple | None = None,
) -> pd.DataFrame:
    """Apply interactive UI filters cleanly without mutating the source frame."""
    out = df
    if countries:
        out = out[out["Country"].isin(countries)]
    if diseases:
        out = out[out["Disease"].isin(diseases)]
    if regions:
        out = out[out["Region"].isin(regions)]
    if date_range and len(date_range) == 2:
        start, end = pd.to_datetime(date_range[0]), pd.to_datetime(date_range[1])
        out = out[(out["Date"] >= start) & (out["Date"] <= end)]
    return out
