"""Reusable dark-navy / teal Plotly visualizations."""
from __future__ import annotations

import pandas as pd
import plotly.express as px
import plotly.graph_objects as go

TEMPLATE = "plotly_dark"
PAPER_BG = "rgba(0,0,0,0)"
PLOT_BG = "rgba(9,19,38,0.55)"


def style_figure(fig: go.Figure, height: int = 380) -> go.Figure:
    fig.update_layout(
        template=TEMPLATE,
        paper_bgcolor=PAPER_BG,
        plot_bgcolor=PLOT_BG,
        height=height,
        margin=dict(l=20, r=20, t=40, b=20),
        font=dict(color="#cbd5e1"),
        legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1),
    )
    fig.update_xaxes(gridcolor="rgba(148,163,184,0.12)")
    fig.update_yaxes(gridcolor="rgba(148,163,184,0.12)")
    return fig


def plot_case_trends(daily_df: pd.DataFrame, title: str = "Global Daily Cases & 7-Day Rolling Average") -> go.Figure:
    fig = go.Figure()
    fig.add_trace(
        go.Bar(x=daily_df["Date"], y=daily_df["New_Cases"], name="Daily New Cases", marker_color="rgba(59,130,246,0.45)")
    )
    fig.add_trace(
        go.Scatter(x=daily_df["Date"], y=daily_df["Rolling_Avg_7d"], name="7-Day Rolling Avg", line=dict(color="#22d3ee", width=2.5))
    )
    fig.update_layout(title=title)
    return style_figure(fig)


def plot_anomalies(ts_df: pd.DataFrame, title: str = "Isolation Forest Anomaly Signals") -> go.Figure:
    normal = ts_df[~ts_df["Is_Anomaly"]]
    anom = ts_df[ts_df["Is_Anomaly"]]
    fig = go.Figure()
    fig.add_trace(
        go.Scatter(x=normal["Date"], y=normal["New_Cases"], mode="lines", name="Daily Cases", line=dict(color="#38bdf8", width=1.6))
    )
    fig.add_trace(
        go.Scatter(x=ts_df["Date"], y=ts_df["Rolling_Avg_7d"], mode="lines", name="7d Baseline", line=dict(color="#14b8a6", dash="dash", width=1.5))
    )
    fig.add_trace(
        go.Scatter(
            x=anom["Date"], y=anom["New_Cases"], mode="markers", name="Investigation Signal",
            marker=dict(color="#f43f5e", size=9, line=dict(color="#fff", width=1)),
        )
    )
    fig.update_layout(title=title)
    return style_figure(fig)


def plot_world_map(country_summary: pd.DataFrame) -> go.Figure:
    fig = px.scatter_geo(
        country_summary,
        locations="ISO",
        color="Risk_Level",
        hover_name="Country",
        size="Total_Cases",
        hover_data={"Total_Cases": ":,", "Anomaly_Count": True, "Top_Disease": True, "ISO": False},
        color_discrete_map={"Low": "#14b8a6", "Moderate": "#f59e0b", "High": "#f43f5e"},
        projection="natural earth",
        title="Monitored Countries & Investigation Risk Tiers",
    )
    fig.update_geos(
        bgcolor="rgba(0,0,0,0)",
        landcolor="#0f2342",
        oceancolor="#060d1a",
        showocean=True,
        lakecolor="#060d1a",
        coastlinecolor="rgba(56,189,248,0.28)",
        countrycolor="rgba(148,163,184,0.18)",
    )
    return style_figure(fig, height=500)
