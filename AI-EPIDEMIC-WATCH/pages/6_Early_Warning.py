"""Early Warning Centre page."""
import streamlit as st
import pandas as pd

from src.preprocessing import load_and_clean_data
from src.anomaly_detection import train_and_detect_anomalies

st.set_page_config(page_title="Early Warning Centre | AI-EPIDEMIC WATCH", layout="wide")
st.title("Early Warning Centre")
st.caption("Transparent, explainable rules for investigation prioritization. Not medically validated outbreak predictions.")


@st.cache_data
def get_signals() -> pd.DataFrame:
    df = load_and_clean_data("data/disease_data.csv")
    # Run Isolation Forest on latest 90-day surveillance window for responsive UI
    recent = df[df["Date"] >= (df["Date"].max() - pd.Timedelta(days=90))]
    scored, _, _ = train_and_detect_anomalies(recent, contamination=0.05, n_estimators=80, save_model_path=None)
    return scored[scored["Is_Anomaly"]].sort_values("Anomaly_Score", ascending=False)


signals = get_signals()

with st.expander("Transparent Risk Classification Rules", expanded=False):
    st.markdown(
        "- **High Risk Signal**: Anomaly score >= 0.70 OR (Z-score >= 3.0 and growth rate >= +45%). Priority: *Immediate Review*.\n"
        "- **Moderate Risk Signal**: Anomaly score >= 0.58 OR growth rate >= +35%. Priority: *Elevated Watch*.\n"
        "- **Low Risk Signal**: Isolated outlier below moderate thresholds. Priority: *Routine Monitoring*."
    )

tier = st.selectbox("Filter Risk Level", ["All", "High", "Moderate", "Low"])
view = signals if tier == "All" else signals[signals["Risk_Level"] == tier]

c1, c2, c3 = st.columns(3)
c1.metric("High-Risk Signals", int((signals["Risk_Level"] == "High").sum()))
c2.metric("Moderate-Risk Signals", int((signals["Risk_Level"] == "Moderate").sum()))
c3.metric("Low-Risk Signals", int((signals["Risk_Level"] == "Low").sum()))

cols = ["Date", "Country", "Disease", "New_Cases", "Growth_Rate", "Anomaly_Score", "Risk_Level", "Recommended_Priority", "Explanation"]
st.dataframe(view[cols].head(200), use_container_width=True, hide_index=True)

csv_bytes = view[cols].to_csv(index=False).encode("utf-8")
st.download_button("Download Alert Signals CSV", data=csv_bytes, file_name="early_warning_signals.csv", mime="text/csv")
