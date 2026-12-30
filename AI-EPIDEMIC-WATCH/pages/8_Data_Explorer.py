"""Data Explorer page with search, sorting, filters, pagination, and CSV export."""
import streamlit as st
import pandas as pd

from src.preprocessing import load_and_clean_data, filter_dataframe

st.set_page_config(page_title="Data Explorer | AI-EPIDEMIC WATCH", layout="wide")
st.title("Data Explorer")
st.caption("Search, filter, sort, paginate, and export the synthetic epidemiological dataset")


@st.cache_data
def get_data() -> pd.DataFrame:
    return load_and_clean_data("data/disease_data.csv")


df = get_data()

c1, c2, c3, c4 = st.columns(4)
search = c1.text_input("Search (Country, Region, Disease, Date)")
country = c2.selectbox("Country", ["All"] + sorted(df["Country"].unique()))
disease = c3.selectbox("Disease", ["All"] + sorted(df["Disease"].unique()))
sort_col = c4.selectbox("Sort By", ["Date", "New_Cases", "Total_Cases", "Deaths", "Growth_Rate"])

filtered = filter_dataframe(
    df,
    countries=None if country == "All" else [country],
    diseases=None if disease == "All" else [disease],
)
if search.strip():
    q = search.strip().lower()
    mask = (
        filtered["Country"].str.lower().str.contains(q)
        | filtered["Region"].str.lower().str.contains(q)
        | filtered["Disease"].str.lower().str.contains(q)
        | filtered["Date"].astype(str).str.contains(q)
    )
    filtered = filtered[mask]

filtered = filtered.sort_values(sort_col, ascending=False)

page_size = 50
total_pages = max(1, (len(filtered) + page_size - 1) // page_size)
page = st.number_input("Page", min_value=1, max_value=total_pages, value=1, step=1)
start = (page - 1) * page_size
st.caption(f"Showing rows {start + 1:,}–{min(len(filtered), start + page_size):,} of {len(filtered):,} matching records")
st.dataframe(filtered.iloc[start : start + page_size], use_container_width=True, hide_index=True)

csv_data = filtered.to_csv(index=False).encode("utf-8")
st.download_button("Download Filtered CSV", data=csv_data, file_name="epidemic_watch_filtered.csv", mime="text/csv")
