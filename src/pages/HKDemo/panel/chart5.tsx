import { useEffect, useMemo, useState } from "react";
import { RadarChart, type RadarSeriesOption } from "echarts/charts";
import Chart from "@/components/chart";
import type { ComposeOption } from "echarts/core";
import {
  TooltipComponent,
  type TooltipComponentOption,
} from "echarts/components";

type RadarOption = ComposeOption<RadarSeriesOption | TooltipComponentOption>;

type DistrictItem = {
  district: string;
  electricity: number;
};

function parseCSV(text: string): DistrictItem[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  const headers = lines[0].split(",").map((h) => h.trim());

  return lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim());
    const row: Record<string, string> = {};

    headers.forEach((h, i) => {
      row[h] = values[i];
    });

    return {
      district: row.ENAME,
      electricity: Number(row.Elec_Gwh),
    };
  });
}

export default function Chart5() {
  const [data, setData] = useState<DistrictItem[]>([]);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/HK_district_annual_BEU_Carbon.csv`)
      .then((res) => res.text())
      .then((text) => setData(parseCSV(text)));
  }, []);

  const top5 = useMemo(() => {
    return [...data]
      .sort((a, b) => b.electricity - a.electricity)
      .slice(0, 5);
  }, [data]);

  const maxValue = useMemo(() => {
    if (top5.length === 0) return 1000;
    return Math.ceil(Math.max(...top5.map((d) => d.electricity)) / 500) * 500;
  }, [top5]);

  return (
    <Chart<RadarOption>
      use={[RadarChart, TooltipComponent]}
      option={{
        tooltip: {
          trigger: "item",
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          borderColor: "#789EFF",
          borderWidth: 1,
          borderRadius: 8,
          textStyle: {
            color: "rgba(255, 255, 255, 0.85)",
          },
          formatter: () => {
            return top5
              .map(
                (d) =>
                  `${d.district}: ${d.electricity.toFixed(2)} GWh`
              )
              .join("<br/>");
          },
        },
        radar: {
          center: ["50%", "52%"],
          radius: "70%",
          indicator: top5.map((d) => ({
            name: d.district,
            max: maxValue,
          })),
          axisName: {
            color: "#BCDCFF",
            fontSize: 12,
          },
          splitLine: {
            lineStyle: {
              color: "rgba(189, 207, 255, 0.18)",
            },
          },
          splitArea: {
            areaStyle: {
              color: [
                "rgba(48, 97, 219, 0.06)",
                "rgba(48, 97, 219, 0.12)",
              ],
            },
          },
          axisLine: {
            lineStyle: {
              color: "rgba(189, 207, 255, 0.18)",
            },
          },
        },
        series: [
          {
            type: "radar",
            data: [
              {
                value: top5.map((d) => d.electricity),
                name: "Electricity Use",
              },
            ],
            symbolSize: 6,
            label: {
              show: true,
              color: "#bdcfff",
              formatter: (params: any) =>
                Number(params.value).toFixed(0),
            },
            lineStyle: {
              width: 2,
              color: "#BDCFFF",
            },
            areaStyle: {
              color: "#3061DB",
              opacity: 0.45,
            },
            itemStyle: {
              color: "#BDCFFF",
            },
          },
        ],
      }}
    />
  );
}