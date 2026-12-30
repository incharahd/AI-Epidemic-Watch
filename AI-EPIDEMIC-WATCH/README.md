# AI-EPIDEMIC WATCH
## Global Epidemiological & Public Health Outbreak Monitor

[![Python Check](https://github.com/YOUR_USERNAME/AI-EPIDEMIC-WATCH/actions/workflows/python-check.yml/badge.svg)](https://github.com/YOUR_USERNAME/AI-EPIDEMIC-WATCH/actions/workflows/python-check.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-14b8a6.svg)](LICENSE)

> **Synthetic Data Disclaimer:** This project uses a clearly labelled, deterministically generated **synthetic dataset** (30 countries × 15 diseases × 365 days = **164,250 records**) strictly for college-level AI/ML education, development, and demonstration. Detected anomalies are statistical **signals for investigation**, never confirmed outbreaks or medically validated predictions.

---

## Project Overview

**AI-EPIDEMIC WATCH** is an end-to-end epidemiological analytics and machine-learning platform built with **Python, Streamlit, Pandas, NumPy, Scikit-learn, Plotly, and PyDeck**.

### Key Modules
1. **Home (`app.py`)** — Overview, dataset summary KPIs, and navigation guide.
2. **Global Dashboard (`pages/1_Global_Dashboard.py`)** — Multi-filter KPIs, daily trends, 7-day rolling average, disease/country/regional distributions.
3. **AI Outbreak Detection (`pages/2_AI_Outbreak_Detection.py`)** — Real Scikit-learn `IsolationForest` anomaly scoring with explainable signal classifications.
4. **Disease Prediction Centre (`pages/3_Prediction_Centre.py`)** — Real Scikit-learn `RandomForestRegressor` with strict chronological 80/20 train/test split, MAE, RMSE, R², and recursive future forecasts.
5. **Global Outbreak Map (`pages/4_Global_Map.py`)** — Interactive Plotly geographic scatter map of all 30 monitored countries colored by risk tier.
6. **Country Comparison (`pages/5_Country_Comparison.py`)** — Side-by-side multi-country and multi-disease comparisons.
7. **Early Warning Centre (`pages/6_Early_Warning.py`)** — Transparent rule-based alert queue (Low, Moderate, High risk) with CSV download.
8. **Model Insights (`pages/7_Model_Insights.py`)** — Isolation Forest score distributions, Random Forest Actual vs Predicted scatter, and Feature Importance.
9. **Data Explorer (`pages/8_Data_Explorer.py`)** — Searchable, sortable, paginated dataset viewer with CSV export.
10. **About Project (`pages/9_About_Project.py`)** — Full academic documentation (objectives, architecture, limitations, future enhancements).

---

## Project Structure

```text
AI-EPIDEMIC-WATCH/
├── app.py
├── train_models.py
├── requirements.txt
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── .gitignore
├── .env.example
├── data/
│   └── disease_data.csv
├── models/
│   ├── anomaly_model.pkl
│   └── prediction_model.pkl
├── src/
│   ├── __init__.py
│   ├── data_generator.py
│   ├── preprocessing.py
│   ├── feature_engineering.py
│   ├── anomaly_detection.py
│   ├── prediction.py
│   ├── evaluation.py
│   └── visualization.py
├── pages/
│   ├── 1_Global_Dashboard.py
│   ├── 2_AI_Outbreak_Detection.py
│   ├── 3_Prediction_Centre.py
│   ├── 4_Global_Map.py
│   ├── 5_Country_Comparison.py
│   ├── 6_Early_Warning.py
│   ├── 7_Model_Insights.py
│   ├── 8_Data_Explorer.py
│   └── 9_About_Project.py
├── screenshots/
│   └── README.md
└── .github/
    └── workflows/
        └── python-check.yml
```

---

## Windows & VS Code Installation Guide

1. Extract the downloaded ZIP (or clone from GitHub) and open the `AI-EPIDEMIC-WATCH` folder in **VS Code**.
2. Open a **PowerShell** terminal inside VS Code (`Ctrl + \``).
3. Run these commands:

```powershell
python -m venv venv
venv\Scripts\activate
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

4. Your browser will open automatically at `http://localhost:8501`.

### Regenerate Synthetic Data & Retrain Models
```powershell
python train_models.py
```
This regenerates `data/disease_data.csv` (164,250 rows) and saves trained `models/anomaly_model.pkl` and `models/prediction_model.pkl`.

### Troubleshooting
- **`python` is not recognized:** Reinstall Python 3.10+ from python.org and tick **"Add Python to PATH"**.
- **PowerShell script execution disabled:** Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, then re-run `venv\Scripts\activate`.
- **Module not found:** Ensure `(venv)` is visible in the terminal prompt before running `python -m pip install -r requirements.txt`.

---

## GitHub Upload Instructions (Windows PowerShell)

1. Go to GitHub and create a new empty repository named `AI-EPIDEMIC-WATCH`.
2. Copy the HTTPS repository URL (for example: `https://github.com/username/AI-EPIDEMIC-WATCH.git`).
3. Inside your project folder in PowerShell, run:

```powershell
git init
git add .
git commit -m "Initial commit - AI Epidemic Watch"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your copied URL. To push future edits:

```powershell
git add .
git commit -m "Describe your update"
git push
```

---

## System Architecture

```text
Synthetic Generator (data_generator.py)
        │
        ▼
  data/disease_data.csv (164,250 rows)
        │
        ▼
Preprocessing & Feature Engineering (preprocessing.py / feature_engineering.py)
        │
        ├──▶ Isolation Forest (anomaly_detection.py) ──▶ models/anomaly_model.pkl
        │                                                    └── Early Warning Signals
        │
        └──▶ Random Forest Regressor (prediction.py) ──▶ models/prediction_model.pkl
                                                             └── MAE, RMSE, R² & Forecasts
        │
        ▼
Interactive Streamlit + Plotly Multi-Page Dashboard
```

## License
Distributed under the [MIT License](LICENSE).
