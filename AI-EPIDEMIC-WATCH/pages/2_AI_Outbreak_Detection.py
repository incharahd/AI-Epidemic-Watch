"""AI Outbreak Detection page using Scikit-learn Isolation Forest."""
import streamlit as st
import pandas as pd

from src.preprocessing import load_and_clean_data
from src.anomaly_detection import train_and_detect_anomalies
from src.visualization import plot_anomalies

st.set_page_config(page_title="AI Outbreak Detection | AI-EPIDEMIC WATCH", layout="wide")
st.title("AI Outbreak Detection")
st.caption("Scikit-learn Isolation Forest · Detected anomalies are signals for investigation, not confirmed outbreaks.")


@st.cache_data
def get_data() -> pd.DataFrame:
    return load_and_clean_data("data/disease_data.csv")


df = get_data()

c1, c2, c3, c4 = st.columns(4)
country = c1.selectbox("Country", sorted(df["Country"].unique()), index=sorted(df["Country"].unique()).index("India"))
disease = c2.selectbox("Disease", sorted(df["Disease"].unique()), index=sorted(df["Disease"].unique()).index("Dengue"))
contamination = c3.slider("Contamination Rate", 0.01, 0.20, 0.05, 0.01)
n_estimators = c4.slider("Isolation Trees", 50, 250, 120, 10)

subset = df[(df["Country"] == country) & (df["Disease"] == disease)].copy()
with st.spinner("Training Isolation Forest..."):
    scored_df, _, _ = train_and_detect_anomalies(
        subset,
        contamination=contamination,
        n_estimators=n_estimators,
        save_model_path=None,
    )

anomalies = scored_df[scored_df["Is_Anomaly"]].sort_values("Anomaly_Score", ascending=False)
m1, m2, m3, m4 = st.columns(4)
m1.metric("Records Evaluated", len(scored_df))
m2.metric("Signals Flagged", len(anomalies))
m3.metric("High-Risk Signals", int((anomalies["Risk_Level"] == "High").sum()))
m4.metric("Peak Anomaly Score", f"{scored_df['Anomaly_Score'].max():.3f}")

st.plotly_chart(plot_anomalies(scored_df, title=f"{country} — {disease}: Isolation Forest Signals"), use_container_width=True)

st.subheader("Flagged Signals for Investigation")
display_cols = ["Date", "Country", "Disease", "New_Cases", "Rolling_Avg_7d", "Growth_Rate", "Anomaly_Score", "Risk_Level", "Signal_Class", "Explanation"]
st.dataframe(anomalies[display_cols], use_container_width=True, hide_index=True)
