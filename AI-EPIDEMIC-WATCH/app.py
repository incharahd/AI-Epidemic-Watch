"""AI-EPIDEMIC WATCH - Global Epidemiological & Public Health Outbreak Monitor."""
from pathlib import Path
import streamlit as st
import pandas as pd

st.set_page_config(
    page_title="AI-EPIDEMIC WATCH",
    page_icon="🌐",
    layout="wide",
    initial_sidebar_state="expanded",
)

# Dark navy & teal glassmorphism theme styling
st.markdown(
    """
    <style>
    .stApp {
        background: radial-gradient(ellipse at 15% 0%, rgba(14,165,233,0.14), transparent 55%),
                    radial-gradient(ellipse at 85% 0%, rgba(20,184,166,0.10), transparent 50%),
                    #060d1a;
        color: #e2e8f0;
    }
    section[data-testid="stSidebar"] {
        background-color: #091326;
        border-right: 1px solid rgba(148, 163, 184, 0.14);
    }
    .metric-card {
        background: rgba(15, 29, 54, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.16);
        border-radius: 12px;
        padding: 18px 20px;
    }
    .metric-label { font-size: 12px; color: #94a3b8; margin-bottom: 6px; }
    .metric-value { font-size: 28px; font-weight: 700; color: #f8fafc; font-variant-numeric: tabular-nums; }
    .metric-sub { font-size: 12px; color: #22d3ee; margin-top: 4px; }
    .disclaimer {
        background: rgba(245, 158, 11, 0.08);
        border: 1px solid rgba(245, 158, 11, 0.30);
        border-radius: 10px;
        padding: 12px 16px;
        font-size: 13px;
        color: #fde68a;
    }
    </style>
    """,
    unsafe_allow_html=True,
)

DATA_PATH = Path("data/disease_data.csv")


@st.cache_data(show_spinner="Generating synthetic epidemiological dataset...")
def ensure_dataset() -> pd.DataFrame:
    if not DATA_PATH.exists():
        from src.data_generator import generate_dataset
        generate_dataset(output_path=str(DATA_PATH))
    from src.preprocessing import load_and_clean_data
    return load_and_clean_data(str(DATA_PATH))


def main() -> None:
    st.markdown(
        "<div style='font-size:13px;color:#22d3ee;margin-bottom:8px;'>"
        "Global Epidemiological Analytics &middot; Synthetic Academic Dataset &middot; Python & Scikit-learn"
        "</div>",
        unsafe_allow_html=True,
    )
    st.title("AI-EPIDEMIC WATCH")
    st.subheader("Global Epidemiological & Public Health Outbreak Monitor")

    st.markdown(
        """
        <div class="disclaimer">
        <strong>Synthetic Data Notice:</strong> All records in this application are synthetically generated
        for academic development, testing, and demonstration. Detected anomalies are statistical signals
        for investigation and never represent confirmed outbreaks or medically validated predictions.
        </div>
        """,
        unsafe_allow_html=True,
    )

    st.write("")
    df = ensure_dataset()

    c1, c2, c3, c4 = st.columns(4)
    with c1:
        st.markdown(
            f"<div class='metric-card'><div class='metric-label'>Countries Monitored</div>"
            f"<div class='metric-value'>{df['Country'].nunique()}</div>"
            f"<div class='metric-sub'>8 global regions</div></div>",
            unsafe_allow_html=True,
        )
    with c2:
        st.markdown(
            f"<div class='metric-card'><div class='metric-label'>Diseases Tracked</div>"
            f"<div class='metric-value'>{df['Disease'].nunique()}</div>"
            f"<div class='metric-sub'>365 daily intervals</div></div>",
            unsafe_allow_html=True,
        )
    with c3:
        st.markdown(
            f"<div class='metric-card'><div class='metric-label'>Total Records</div>"
            f"<div class='metric-value'>{len(df):,}</div>"
            f"<div class='metric-sub'>CSV & cached pandas</div></div>",
            unsafe_allow_html=True,
        )
    with c4:
        st.markdown(
            f"<div class='metric-card'><div class='metric-label'>Reported New Cases</div>"
            f"<div class='metric-value'>{int(df['New_Cases'].sum()):,}</div>"
            f"<div class='metric-sub'>Synthetic aggregate</div></div>",
            unsafe_allow_html=True,
        )

    st.write("")
    left, right = st.columns(2)
    with left:
        st.markdown("### Core Machine-Learning Pipeline")
        st.markdown(
            "- **Isolation Forest (`src/anomaly_detection.py`)**: Unsupervised ensemble identifying unusual "
            "spikes, rapid growth shifts, and abnormal mortality ratios across country-disease series.\n"
            "- **Random Forest Regression (`src/prediction.py`)**: Chronological 80/20 train/test split forecasting "
            "future case counts using lag features, rolling averages, growth rates, and seasonal harmonics.\n"
            "- **Transparent Early Warnings (`pages/6_Early_Warning.py`)**: Rule-based risk stratification "
            "(Low, Moderate, High) with plain-English signal explanations."
        )
    with right:
        st.markdown("### Navigation Guide")
        st.markdown(
            "Use the sidebar menu to explore all modules:\n"
            "1. **Global Dashboard** — KPIs, trends, filters, rolling averages\n"
            "2. **AI Outbreak Detection** — Interactive Isolation Forest analysis\n"
            "3. **Prediction Centre** — Random Forest forecasting & error metrics\n"
            "4. **Global Map** — Interactive world outbreak visualization\n"
            "5. **Country Comparison**, **Early Warning**, **Model Insights**, **Data Explorer**, and **About Project**"
        )


if __name__ == "__main__":
    main()
