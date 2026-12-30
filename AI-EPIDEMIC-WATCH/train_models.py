"""Convenience CLI to regenerate the synthetic dataset and train both ML models."""
from pathlib import Path

from src.data_generator import generate_dataset
from src.preprocessing import load_and_clean_data
from src.anomaly_detection import train_and_detect_anomalies
from src.prediction import train_and_forecast


def main() -> None:
    data_path = Path("data/disease_data.csv")
    print("[1/3] Generating synthetic epidemiological dataset (30 countries x 15 diseases x 365 days)...")
    generate_dataset(output_path=str(data_path))
    df = load_and_clean_data(str(data_path))
    print(f"      Saved {len(df):,} rows to {data_path}")

    print("[2/3] Training Isolation Forest anomaly detector...")
    scored_df, _, _ = train_and_detect_anomalies(df, contamination=0.05, save_model_path="models/anomaly_model.pkl")
    print(f"      Flagged {int(scored_df['Is_Anomaly'].sum()):,} signals -> models/anomaly_model.pkl")

    print("[3/3] Training Random Forest Regressor (India - Dengue benchmark)...")
    res = train_and_forecast(df, country="India", disease="Dengue", horizon=14, save_model_path="models/prediction_model.pkl")
    print(f"      Metrics: MAE={res['metrics']['mae']} RMSE={res['metrics']['rmse']} R2={res['metrics']['r2']}")
    print("      Saved -> models/prediction_model.pkl")


if __name__ == "__main__":
    main()
