import { useEffect, useRef, useState } from "react";
import useRafInterval from "@/hooks/useRafInterval";
import Chart from "@/components/chart";
import { BarChart, type BarSeriesOption } from "echarts/charts";
import {
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  type DataZoomComponentOption,
  type GridComponentOption,
  type LegendComponentOption,
  type TooltipComponentOption,
} from "echarts/components";
import type { ComposeOption, EChartsType } from "echarts/core";

type BarOption = ComposeOption<
  | BarSeriesOption
  | TooltipComponentOption
  | GridComponentOption
  | LegendComponentOption
  | DataZoomComponentOption
>;

type MonthlyCarbonItem = {
  month: string;
  scope2: number;
  scope1: number;
  total: number;
};

const colors = ["#3061DB", "#91CFD4", "#BDCFFF"];

function parseCSV(text: string): MonthlyCarbonItem[] {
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
      scope2: Number(row.Scope2_ktCO2),
      scope1: Number(row.Scope1_ktCO2),
      total: Number(row.TotalCarbon_ktCO2),
    };
  });
}

export default function Chart3() {
  const chartRef = useRef<EChartsType>(null);
  const xLength = useRef(0);
  const [data, setData] = useState<MonthlyCarbonItem[]>([]);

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
    <Chart<BarOption>
      ref={chartRef}
      use={[
        BarChart,
        TooltipComponent,
        GridComponent,
        LegendComponent,
        DataZoomComponent,
      ]}
      option={{
        tooltip: {
          trigger: "axis",
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          borderColor: colors[2],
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
          data: ["Total CO₂", "Scope 2 CO₂", "Scope 1 CO₂"],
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
          name: "ktCO₂",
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
            name: "Total CO₂",
            type: "bar",
            barWidth: 14,
            itemStyle: { color: colors[0] },
            data: data.map((d) => d.total),
          },
          {
            name: "Scope 2 CO₂",
            type: "bar",
            barWidth: 14,
            itemStyle: { color: colors[2] },
            data: data.map((d) => d.scope2),
          },
          {
            name: "Scope 1 CO₂",
            type: "bar",
            barWidth: 14,
            itemStyle: { color: colors[1] },
            data: data.map((d) => d.scope1),
          },
        ],
      }}
    />
  );
}