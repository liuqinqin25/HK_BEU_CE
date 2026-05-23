import { useEffect, useRef, useState } from "react";
import useRafInterval from "@/hooks/useRafInterval";
import Chart from "@/components/chart";
import type { ComposeOption, EChartsType } from "echarts/core";
import { LineChart, type LineSeriesOption } from "echarts/charts";
import {
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  MarkPointComponent,
  TooltipComponent,
  type DataZoomComponentOption,
  type GridComponentOption,
  type LegendComponentOption,
  type MarkPointComponentOption,
  type TooltipComponentOption,
} from "echarts/components";

type LineOption = ComposeOption<
  | LineSeriesOption
  | TooltipComponentOption
  | GridComponentOption
  | LegendComponentOption
  | DataZoomComponentOption
  | MarkPointComponentOption
>;

type MonthlyItem = {
  month: string;
  electricity: number;
  gas: number;
  beu: number;
};

const colors = ["#3061DB", "#BDCFFF", "#91CFD4"];

function parseCSV(text: string): MonthlyItem[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  const headers = lines[0].split(",").map((h) => h.trim());

  return lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim());
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = values[i];
    });

    return {
      month: row.Month,
      electricity: Number(row.Electricity_GWh),
      gas: Number(row.Gas_GWh),
      beu: Number(row.BEU_GWh),
    };
  });
}

export default function Chart2() {
  const chartRef = useRef<EChartsType>(null);
  const xLength = useRef(0);
  const [data, setData] = useState<MonthlyItem[]>([]);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/Total_HK_monthly_trend.csv`)
      .then((res) => res.text())
      .then((text) => {
        setData(parseCSV(text));
      });
  }, []);

  useRafInterval(() => {
    if (chartRef.current && data.length > 6) {
      chartRef.current.dispatchAction({
        type: "dataZoom",
        startValue: xLength.current,
        endValue: xLength.current + 5,
      });
      xLength.current = (xLength.current + 1) % (data.length - 5);
    }
  }, 2000);

  return (
    <Chart<LineOption>
      ref={chartRef}
      use={[
        LineChart,
        TooltipComponent,
        GridComponent,
        LegendComponent,
        DataZoomComponent,
        MarkPointComponent,
      ]}
      option={{
        tooltip: {
          trigger: "axis",
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          borderColor: colors[1],
          borderWidth: 1,
          borderRadius: 8,
          textStyle: {
            color: "rgba(255, 255, 255, 0.85)",
          },
        },
        legend: {
          right: 8,
          top: 0,
          textStyle: {
            color: "rgba(255, 255, 255, 0.75)",
          },
          data: ["Total BEU", "Electricity", "Gas"],
        },
        grid: {
          top: 38,
          bottom: 20,
          left: 10,
          right: 12,
          containLabel: true,
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: data.map((d) => d.month),
          axisLine: {
            lineStyle: { color: "rgba(255, 255, 255, 0.15)" },
          },
          axisLabel: {
            color: "rgba(255, 255, 255, 0.65)",
          },
          axisTick: { show: false },
        },
        yAxis: {
          type: "value",
          name: "GWh",
          nameTextStyle: {
            color: "rgba(255, 255, 255, 0.65)",
          },
          axisLabel: {
            color: "rgba(255, 255, 255, 0.65)",
          },
          splitLine: {
            lineStyle: { color: "rgba(255, 255, 255, 0.08)" },
          },
        },
        dataZoom: {
          type: "slider",
          show: false,
          realtime: true,
          startValue: 0,
          endValue: 5,
        },
        series: [
          {
            name: "Total BEU",
            type: "line",
            smooth: true,
            symbol: "circle",
            symbolSize: 5,
            itemStyle: { color: colors[0] },
            lineStyle: { width: 3 },
            areaStyle: {
              opacity: 0.25,
            },
            data: data.map((d) => d.beu),
          },
          {
            name: "Electricity",
            type: "line",
            smooth: true,
            symbol: "none",
            itemStyle: { color: colors[1] },
            lineStyle: { width: 2 },
            data: data.map((d) => d.electricity),
          },
          {
            name: "Gas",
            type: "line",
            smooth: true,
            symbol: "none",
            itemStyle: { color: colors[2] },
            lineStyle: { width: 2 },
            data: data.map((d) => d.gas),
          },
        ],
      }}
    />
  );
}