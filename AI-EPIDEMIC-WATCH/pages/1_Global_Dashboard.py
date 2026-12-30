"""Global Dashboard page."""
import streamlit as st
import pandas as pd
import plotly.express as px

from src.preprocessing import load_and_clean_data, filter_dataframe
from src.visualization import plot_case_trends, style_figure

st.set_page_config(page_title="Global Dashboard | AI-EPIDEMIC WATCH", layout="wide")
st.title("Global Dashboard")
st.caption("Synthetic development dataset · Interactive KPIs, trends, and regional breakdown")


@st.cache_data
def get_data() -> pd.DataFrame:
    return load_and_clean_data("data/disease_data.csv")


df = get_data()

with st.sidebar:
    st.header("Filters")
    region_sel = st.multiselect("Region", sorted(df["Region"].unique()))
    country_sel = st.multiselect("Country", sorted(df["Country"].unique()))
    disease_sel = st.multiselect("Disease", sorted(df["Disease"].unique()))
    min_d, max_d = df["Date"].min().date(), df["Date"].max().date()
    date_sel = st.date_input("Date Range", value=(min_d, max_d), min_value=min_d, max_value=max_d)

filtered = filter_dataframe(df, country_sel or None, disease_sel or None, region_sel or None, date_sel if len(date_sel) == 2 else None)

if filtered.empty:
    st.warning("No records match the selected filters.")
    st.stop()

k1, k2, k3, k4, k5, k6 = st.columns(6)
k1.metric("Countries", filtered["Country"].nunique())
k2.metric("Diseases", filtered["Disease"].nunique())
k3.metric("Reported Cases", f"{int(filtered['New_Cases'].sum()):,}")
k4.metric("Avg Daily Cases", f"{int(filtered.groupby('Date')['New_Cases'].sum().mean()):,}")
k5.metric("Deaths", f"{int(filtered['Deaths'].sum()):,}")
k6.metric("Avg Growth %", f"{filtered['Growth_Rate'].mean():.1f}%")

daily = filtered.groupby("Date", as_index=False).agg(
    New_Cases=("New_Cases", "sum"),
    Deaths=("Deaths", "sum"),
    Growth_Rate=("Growth_Rate", "mean"),
)
daily["Rolling_Avg_7d"] = daily["New_Cases"].rolling(7, min_periods=1).mean()
st.plotly_chart(plot_case_trends(daily), use_container_width=True)

c1, c2 = st.columns(2)
with c1:
    by_dis = filtered.groupby("Disease", as_index=False)["New_Cases"].sum().sort_values("New_Cases", ascending=True)
    fig_d = px.bar(by_dis, x="New_Cases", y="Disease", orientation="h", title="Disease-wise Comparison", color_discrete_sequence=["#22d3ee"])
    st.plotly_chart(style_figure(fig_d, 420), use_container_width=True)
with c2:
    by_reg = filtered.groupby("Region", as_index=False)["New_Cases"].sum()
    fig_r = px.pie(by_reg, names="Region", values="New_Cases", hole=0.55, title="Regional Outbreak Distribution")
    st.plotly_chart(style_figure(fig_r, 420), use_container_width=True)

top_countries = filtered.groupby("Country", as_index=False)["New_Cases"].sum().sort_values("New_Cases", ascending=False).head(15)
fig_c = px.bar(top_countries, x="Country", y="New_Cases", title="Top 15 Countries by Reported Cases", color_discrete_sequence=["#14b8a6"])
st.plotly_chart(style_figure(fig_c, 360), use_container_width=True)
