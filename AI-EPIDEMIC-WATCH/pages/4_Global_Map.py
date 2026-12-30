"""Global Outbreak Map page."""
import streamlit as st
import pandas as pd

from src.preprocessing import load_and_clean_data
from src.data_generator import COUNTRY_COORDS
from src.visualization import plot_world_map

st.set_page_config(page_title="Global Map | AI-EPIDEMIC WATCH", layout="wide")
st.title("Global Outbreak Map")
st.caption("Interactive world surveillance map across all 30 monitored countries (synthetic data)")


@st.cache_data
def get_data() -> pd.DataFrame:
    return load_and_clean_data("data/disease_data.csv")


df = get_data()
disease_filter = st.selectbox("Disease Filter", ["All"] + sorted(df["Disease"].unique()))
sub = df if disease_filter == "All" else df[df["Disease"] == disease_filter]

rows = []
for country, grp in sub.groupby("Country"):
    mean_v = grp["New_Cases"].mean()
    std_v = grp["New_Cases"].std() or 1.0
    anom_cnt = int(((grp["New_Cases"] - mean_v) / std_v >= 2.2).sum())
    top_d = grp.groupby("Disease")["New_Cases"].sum().idxmax()
    risk = "High" if anom_cnt >= 20 else ("Moderate" if anom_cnt >= 8 else "Low")
    meta = COUNTRY_COORDS[country]
    rows.append(
        {
            "Country": country,
            "ISO": meta["iso"],
            "Region": meta["region"],
            "Total_Cases": int(grp["New_Cases"].sum()),
            "Anomaly_Count": anom_cnt,
            "Top_Disease": top_d,
            "Risk_Level": risk,
        }
    )

summary = pd.DataFrame(rows)
st.plotly_chart(plot_world_map(summary), use_container_width=True)

selected = st.selectbox("Inspect Country Details", sorted(summary["Country"].tolist()))
info = summary[summary["Country"] == selected].iloc[0]
c1, c2, c3, c4 = st.columns(4)
c1.metric("Country", info["Country"])
c2.metric("Total Cases", f"{info['Total_Cases']:,}")
c3.metric("Signal Count", int(info["Anomaly_Count"]))
c4.metric("Risk Tier", info["Risk_Level"])
