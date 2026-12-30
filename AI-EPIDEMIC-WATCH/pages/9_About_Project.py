"""About Project and full academic documentation page."""
import streamlit as st

st.set_page_config(page_title="About Project | AI-EPIDEMIC WATCH", layout="wide")
st.title("About AI-EPIDEMIC WATCH")
st.caption("Global Epidemiological & Public Health Outbreak Monitor · College AI/ML Mini-Project")

st.markdown(
    """
    ### 1. Problem Statement & Objectives
    Public health teams monitor hundreds of overlapping regional disease series simultaneously. Manual threshold
    reviews miss subtle multivariate shifts while producing excessive false alarms on seasonal waves.
    **AI-EPIDEMIC WATCH** demonstrates how unsupervised anomaly detection (**Isolation Forest**) and supervised
    time-series forecasting (**Random Forest Regression**) can be combined into a unified surveillance dashboard.

    ### 2. Existing vs Proposed System
    - **Existing manual tracking**: Static spreadsheets, delayed reporting, no automated anomaly explanations.
    - **Proposed platform**: Automated synthetic multi-region ingestion, rolling feature engineering, Isolation
      Forest outlier scoring, chronological Random Forest forecasting, and transparent risk stratification.

    ### 3. Dataset Specification (Synthetic)
    - **30 countries** spanning 8 global regions
    - **15 infectious diseases** (COVID-19, Dengue, Malaria, Cholera, Ebola, Measles, Influenza, Tuberculosis,
      Mpox, Zika, Chikungunya, Yellow fever, Polio, Typhoid, Meningitis)
    - **365 daily records** per country-disease pair (**164,250 total rows**)
    - Clearly labelled as **synthetic academic data** — never presented as live public-health reports.

    ### 4. Limitations & Future Enhancements
    - Simulated data cannot replace validated WHO/CDC surveillance feeds.
    - Future work: live API ingestion, XGBoost/LSTM comparative benchmarks, spatial graph models, and automated alert digests.
    """
)
