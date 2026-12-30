"""Disease Prediction Centre using Random Forest Regression."""
import streamlit as st
import pandas as pd
import plotly.graph_objects as go
import plotly.express as px

from src.preprocessing import load_and_clean_data
from src.prediction import train_and_forecast
from src.visualization import style_figure

st.set_page_config(page_title="Prediction Centre | AI-EPIDEMIC WATCH", layout="wide")
st.title("Disease Prediction Centre")
st.caption("Random Forest Regression · Strict chronological 80/20 train/test split to prevent data leakage")


@st.cache_data
def get_data() -> pd.DataFrame:
    return load_and_clean_data("data/disease_data.csv")


df = get_data()

c1, c2, c3, c4 = st.columns(4)
country = c1.selectbox("Country", sorted(df["Country"].unique()), index=sorted(df["Country"].unique()).index("India"))
disease = c2.selectbox("Disease", sorted(df["Disease"].unique()), index=sorted(df["Disease"].unique()).index("Dengue"))
horizon = c3.slider("Forecast Horizon (days)", 7, 30, 14, 1)
n_trees = c4.slider("Trees (n_estimators)", 40, 250, 120, 20)

with st.spinner("Training Random Forest Regressor..."):
    result = train_and_forecast(df, country=country, disease=disease, horizon=horizon, n_estimators=n_trees, save_model_path=None)

m = result["metrics"]
k1, k2, k3, k4 = st.columns(4)
k1.metric("MAE", f"{m['mae']:.2f}")
k2.metric("RMSE", f"{m['rmse']:.2f}")
k3.metric("R² Score", f"{m['r2']:.4f}")
k4.metric("Chronological Split", str(pd.to_datetime(result["split_date"]).date()))

fig = go.Figure()
train_tail = result["train"].tail(60)
fig.add_trace(go.Scatter(x=train_tail["Date"], y=train_tail["New_Cases"], name="Train Actual", line=dict(color="#64748b", width=1.8)))
fig.add_trace(go.Scatter(x=result["test"]["Date"], y=result["test"]["New_Cases"], name="Test Actual", line=dict(color="#38bdf8", width=2.2)))
fig.add_trace(go.Scatter(x=result["test"]["Date"], y=result["test"]["Predicted"], name="Test Predicted", line=dict(color="#14b8a6", dash="dash", width=2.2)))
fc = result["forecast"]
fig.add_trace(go.Scatter(x=fc["Date"], y=fc["Predicted"], name="Future Forecast", line=dict(color="#f59e0b", width=2.6)))
fig.add_trace(go.Scatter(x=fc["Date"], y=fc["Upper_Bound"], line=dict(width=0), showlegend=False))
fig.add_trace(go.Scatter(x=fc["Date"], y=fc["Lower_Bound"], fill="tonexty", fillcolor="rgba(245,158,11,0.16)", line=dict(width=0), name="Uncertainty Band"))
fig.update_layout(title=f"{country} — {disease}: Historical, Held-Out Test, and {horizon}-Day Forecast")
st.plotly_chart(style_figure(fig, 440), use_container_width=True)

st.subheader("Feature Importance")
imp = result["feature_importance"].sort_values("Importance", ascending=True)
fig_imp = px.bar(imp, x="Importance", y="Feature", orientation="h", color_discrete_sequence=["#22d3ee"])
st.plotly_chart(style_figure(fig_imp, 320), use_container_width=True)
