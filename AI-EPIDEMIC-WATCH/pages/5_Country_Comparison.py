"""Country Comparison page."""
import streamlit as st
import pandas as pd
import plotly.express as px

from src.preprocessing import load_and_clean_data
from src.visualization import style_figure

st.set_page_config(page_title="Country Comparison | AI-EPIDEMIC WATCH", layout="wide")
st.title("Country Comparison")
st.caption("Compare multiple countries and diseases dynamically")


@st.cache_data
def get_data() -> pd.DataFrame:
    return load_and_clean_data("data/disease_data.csv")


df = get_data()
countries = st.multiselect("Select Countries", sorted(df["Country"].unique()), default=["India", "Brazil", "United States", "Nigeria"])
diseases = st.multiselect("Select Diseases (optional)", sorted(df["Disease"].unique()))

if not countries:
    st.info("Select at least one country to compare.")
    st.stop()

sub = df[df["Country"].isin(countries)]
if diseases:
    sub = sub[sub["Disease"].isin(diseases)]

summary = sub.groupby(["Country", "Region"], as_index=False).agg(
    Total_New_Cases=("New_Cases", "sum"),
    Avg_Daily_Cases=("New_Cases", "mean"),
    Deaths=("Deaths", "sum"),
    Avg_Growth_Pct=("Growth_Rate", "mean"),
)
summary["Avg_Daily_Cases"] = summary["Avg_Daily_Cases"].round(1)
summary["Avg_Growth_Pct"] = summary["Avg_Growth_Pct"].round(2)
st.dataframe(summary, use_container_width=True, hide_index=True)

trend = sub.groupby(["Date", "Country"], as_index=False)["New_Cases"].sum()
fig = px.line(trend, x="Date", y="New_Cases", color="Country", title="Daily Reported Cases Comparison")
st.plotly_chart(style_figure(fig, 400), use_container_width=True)

dis_cmp = sub.groupby(["Disease", "Country"], as_index=False)["New_Cases"].sum()
fig2 = px.bar(dis_cmp, x="Disease", y="New_Cases", color="Country", barmode="group", title="Disease Distribution by Country")
st.plotly_chart(style_figure(fig2, 420), use_container_width=True)
