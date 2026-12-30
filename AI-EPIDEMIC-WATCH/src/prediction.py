"""Random Forest Regression with strict chronological train/test splits."""
from __future__ import annotations

from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor

from src.feature_engineering import FORECAST_FEATURES, build_forecast_features
from src.evaluation import regression_metrics


def train_and_forecast(
    df: pd.DataFrame,
    country: str,
    disease: str,
    horizon: int = 14,
    n_estimators: int = 120,
    max_depth: int = 8,
    train_ratio: float = 0.80,
    random_state: int = 42,
    save_model_path: str | None = "models/prediction_model.pkl",
) -> dict:
    """Train RandomForestRegressor chronologically and produce future forecasts."""
    subset = df[(df["Country"] == country) & (df["Disease"] == disease)].sort_values("Date").copy()
    if len(subset) < 40:
        raise ValueError(f"Insufficient records for {country} - {disease} (need >= 40 days).")

    feat_df = build_forecast_features(subset)
    split_idx = int(len(feat_df) * train_ratio)

    train_df = feat_df.iloc[:split_idx]
    test_df = feat_df.iloc[split_idx:]

    X_train, y_train = train_df[FORECAST_FEATURES].values, train_df["New_Cases"].values
    X_test, y_test = test_df[FORECAST_FEATURES].values, test_df["New_Cases"].values

    model = RandomForestRegressor(
        n_estimators=n_estimators,
        max_depth=max_depth,
        min_samples_split=4,
        random_state=random_state,
        n_jobs=-1,
    )
    model.fit(X_train, y_train)

    y_pred = np.maximum(0.0, model.predict(X_test))
    metrics = regression_metrics(y_test, y_pred)

    # Recursive multi-step forecast beyond the final observed date
    history = list(subset["New_Cases"].astype(float).values)
    last_date = pd.to_datetime(subset["Date"].max())
    future_rows: list[dict] = []

    for step in range(1, horizon + 1):
        f_date = last_date + pd.Timedelta(days=step)
        doy = f_date.dayofyear
        lag_1 = history[-1]
        lag_7 = history[-7] if len(history) >= 7 else lag_1
        lag_14 = history[-14] if len(history) >= 14 else lag_7
        roll_7 = float(np.mean(history[-7:]))
        roll_14 = float(np.mean(history[-14:]))
        prev_7 = float(np.mean(history[-14:-7])) if len(history) >= 14 else roll_14
        growth = ((roll_7 - prev_7) / prev_7 * 100.0) if prev_7 > 0.5 else 0.0

        row = np.array([[
            lag_1, lag_7, lag_14, roll_7, roll_14, growth,
            np.sin(2 * np.pi * doy / 365.0),
            np.cos(2 * np.pi * doy / 365.0),
            f_date.dayofweek,
        ]])
        tree_preds = np.array([t.predict(row)[0] for t in model.estimators_])
        mean_pred = max(0.0, float(tree_preds.mean()))
        std_pred = max(float(tree_preds.std()), metrics["rmse"] * (0.5 + 0.06 * step))

        history.append(mean_pred)
        future_rows.append(
            {
                "Date": f_date,
                "Predicted": round(mean_pred, 1),
                "Lower_Bound": round(max(0.0, mean_pred - 1.28 * std_pred), 1),
                "Upper_Bound": round(mean_pred + 1.28 * std_pred, 1),
            }
        )

    importance_df = (
        pd.DataFrame({"Feature": FORECAST_FEATURES, "Importance": model.feature_importances_})
        .sort_values("Importance", ascending=False)
        .reset_index(drop=True)
    )

    if save_model_path:
        path = Path(save_model_path)
        path.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump({"model": model, "features": FORECAST_FEATURES, "country": country, "disease": disease}, path)

    test_results = test_df[["Date", "New_Cases"]].copy()
    test_results["Predicted"] = np.round(y_pred, 1)
    test_results["Residual"] = np.round(test_results["New_Cases"] - test_results["Predicted"], 1)

    return {
        "model": model,
        "metrics": metrics,
        "train": train_df[["Date", "New_Cases"]].copy(),
        "test": test_results,
        "forecast": pd.DataFrame(future_rows),
        "feature_importance": importance_df,
        "split_date": test_df["Date"].min(),
    }
