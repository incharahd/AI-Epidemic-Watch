# Contributing to AI-EPIDEMIC WATCH

Thank you for your interest in improving **AI-EPIDEMIC WATCH – Global Epidemiological & Public Health Outbreak Monitor**.

## How to Contribute

1. Fork the repository and create a feature branch:
   ```bash
   git checkout -b feature/your-improvement
   ```
2. Create a Python virtual environment and install dependencies:
   ```bash
   python -m venv venv
   # Windows PowerShell
   venv\Scripts\activate
   # macOS / Linux
   source venv/bin/activate
   python -m pip install -r requirements.txt
   ```
3. Make sure your changes pass basic syntax verification:
   ```bash
   python -m compileall app.py train_models.py src pages
   ```
4. Never commit real secrets, `.env` files, personal health data, or unlabelled synthetic data presented as real public-health surveillance.
5. Open a pull request describing what changed and how you tested it.

## Coding Standards
- Keep functions focused, typed, and documented with concise docstrings.
- Preserve chronological train/test splits for all time-series forecasting models to avoid data leakage.
- Label all anomalies clearly as statistical signals for investigation, not confirmed outbreaks.
