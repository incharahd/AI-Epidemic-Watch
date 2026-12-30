"""Isolation Forest anomaly detection and explainable signal classification."""
from __future__ import annotations

from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

from src.feature_engineering import add_anomaly_features

MODEL_FEATURES = ["Z_Score", "Growth_Rate", "Ratio_To_7d", "Death_Ratio"]


def classify_risk(score: float, growth_rate: float, z_score: float) -> tuple[str, str, str]:
    """Transparent, explainable rules assigning investigation priority."""
    if score >= 0.70 or (z_score >= 3.0 and growth_rate >= 45.0):
        return "High", "Sharp Case Spike", "Immediate Review"
    if score >= 0.58 or growth_rate >= 35.0:
        return "Moderate", "Sustained Surge", "Elevated Watch"
    return "Low", "Mild Outlier", "Routine Monitoring"


def explain_row(row: pd.Series) -> str:
    reasons: list[str] = []
    if row["Z_Score"] >= 1.8:
        reasons.append(f"{row['Z_Score']:.1f} sigma above period mean")
    if row["Ratio_To_7d"] >= 1.35:
        reasons.append(f"{row['Ratio_To_7d']:.2f}x the 7-day rolling baseline")
    if abs(row["Growth_Rate"]) >= 20:
        sign = "+" if row["Growth_Rate"] >= 0 else ""
        reasons.append(f"{sign}{row['Growth_Rate']:.1f}% week-over-week growth")
    if not reasons:
        reasons.append("unusual multivariate feature combination isolated early")
    return "Flagged as investigation signal: " + ", ".join(reasons) + "."


def train_and_detect_anomalies(
    df: pd.DataFrame,
    contamination: float = 0.05,
    n_estimators: int = 120,
    random_state: int = 42,
    save_model_path: str | None = "models/anomaly_model.pkl",
) -> tuple[pd.DataFrame, IsolationForest, StandardScaler]:
    """Fit Isolation Forest and classify observations as signals for investigation."""
    feat_df = add_anomaly_features(df)
    X_raw = feat_df[MODEL_FEATURES].replace([np.inf, -np.inf], 0).fillna(0).values

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X_raw)

    model = IsolationForest(
        n_estimators=n_estimators,
        contamination=contamination,
        random_state=random_state,
        n_jobs=-1,
    )
    preds = model.fit_predict(X_scaled)
    # Transform sklearn decision_function into normalized [0, 1] score (higher = more anomalous)
    raw_scores = -model.score_samples(X_scaled)
    min_s, max_s = float(raw_scores.min()), float(raw_scores.max())
    norm_scores = (raw_scores - min_s) / max(1e-6, max_s - min_s)

    feat_df["Anomaly_Score"] = np.round(norm_scores, 4)
    feat_df["Is_Anomaly"] = (preds == -1) & (feat_df["Z_Score"] >= 0.35)

    risk_info = feat_df.apply(
        lambda r: classify_risk(r["Anomaly_Score"], r["Growth_Rate"], r["Z_Score"]),
        axis=1,
    )
    feat_df["Risk_Level"] = [x[0] for x in risk_info]
    feat_df["Signal_Class"] = [x[1] for x in risk_info]
    feat_df["Recommended_Priority"] = [x[2] for x in risk_info]
    feat_df["Explanation"] = feat_df.apply(explain_row, axis=1)

    if save_model_path:
        path = Path(save_model_path)
        path.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump({"model": model, "scaler": scaler, "features": MODEL_FEATURES}, path)

    return feat_df, model, scaler
