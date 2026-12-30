"""Model Insights and Evaluation page."""
import streamlit as st
import pandas as pd
import plotly.express as px

from src.preprocessing import load_and_clean_data
from src.anomaly_detection import train_and_detect_anomalies
from src.prediction import train_and_forecast
from src.visualization import style_figure

st.set_page_config(page_title="Model Insights | AI-EPIDEMIC WATCH", layout="wide")
st.title("Model Insights")
st.caption("Evaluation metrics, diagnostics, and algorithmic explanations for Isolation Forest and Random Forest")


@st.cache_data
def get_data() -> pd.DataFrame:
    return load_and_clean_data("data/disease_data.csv")


df = get_data()
country = st.selectbox("Benchmark Country", sorted(df["Country"].unique()), index=sorted(df["Country"].unique()).index("India"))
disease = st.selectbox("Benchmark Disease", sorted(df["Disease"].unique()), index=sorted(df["Disease"].unique()).index("Dengue"))

sub = df[(df["Country"] == country) & (df["Disease"] == disease)]
iso_df, _, _ = train_and_detect_anomalies(sub, contamination=0.05, n_estimators=100, save_model_path=None)
rf_res = train_and_forecast(df, country=country, disease=disease, horizon=14, n_estimators=100, save_model_path=None)

c1, c2, c3, c4 = st.columns(4)
c1.metric("Detected Anomalies", int(iso_df["Is_Anomaly"].sum()))
c2.metric("RF MAE", f"{rf_res['metrics']['mae']:.2f}")
c3.metric("RF RMSE", f"{rf_res['metrics']['rmse']:.2f}")
c4.metric("RF R²", f"{rf_res['metrics']['r2']:.4f}")

l, r = st.columns(2)
with l:
    fig_h = px.histogram(iso_df, x="Anomaly_Score", color="Is_Anomaly", nbins=25, title="Isolation Forest Score Distribution")
    st.plotly_chart(style_figure(fig_h, 340), use_container_width=True)
with r:
    fig_s = px.scatter(rf_res["test"], x="New_Cases", y="Predicted", title="Actual vs Predicted (Chronological Test Set)")
    st.plotly_chart(style_figure(fig_s, 340), use_container_width=True)

fig_imp = px.bar(
    rf_res["feature_importance"].sort_values("Importance", ascending=True),
    x="Importance", y="Feature", orientation="h", title="Random Forest Feature Importance",
    color_discrete_sequence=["#14b8a6"],
)
st.plotly_chart(style_figure(fig_imp, 320), use_container_width=True)

st.subheader("How Both Algorithms Work")
st.markdown(
    "**Isolation Forest**: Builds an ensemble of random partitioning trees. Unusual spikes sit far from normal "
    "observations, so they require fewer splits (shorter average path length) to isolate.\n\n"
    "**Random Forest Regression**: Aggregates multiple bootstrapped decision trees trained on past lagged counts, "
    "rolling averages, growth rates, and seasonal sine/cosine encodings using a strict chronological split."
)
