import { useEffect, useMemo, useState } from "react";
import SeamVirtualScroll from "@/components/seamVirtualScroll";

type BuildingEnergyItem = {
  rank: number;
  type: string;
  beu: string;
};

function parseCSV(text: string): BuildingEnergyItem[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  const headers = lines[0].split(",").map((h) => h.trim());

  const raw = lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim());
    const row: Record<string, string> = {};

    headers.forEach((h, i) => {
      row[h] = values[i];
    });

    return {
      type: row["Building Type"],
      beuValue: Number(row.BEU_Gwh),
    };
  });

  return raw
    .sort((a, b) => b.beuValue - a.beuValue)
    .map((item, index) => ({
      rank: index + 1,
      type: item.type,
      beu: `${item.beuValue.toFixed(2)} GWh`,
    }));
}

export default function Chart6() {
  const [data, setData] = useState<BuildingEnergyItem[]>([]);

  useEffect(() => {
    fetch(
      `${import.meta.env.BASE_URL}data/Energy use by differenct buildings.csv`
    )
      .then((res) => res.text())
      .then((text) => {
        setData(parseCSV(text));
      });
  }, []);

  const tableData = useMemo(
    () =>
      data.map((item) => ({
        value1: item.rank,
        value2: item.type,
        value3: item.beu,
      })),
    [data]
  );

  return (
    <SeamVirtualScroll
      rowHeight={42}
      styles={{
        header: {
          color: "rgba(255, 255, 255, 0.65)",
          fontSize: 13,
        },
        body: {
          color: "#BDCFFF",
          fontSize: 13,
        },
      }}
      column={[
        {
          title: "Rank",
          dataIndex: "value1",
          noScroll: true,
        },
        {
          title: "Building Type",
          dataIndex: "value2",
          align: "center",
          noScroll: true,
        },
        {
          title: "BEU",
          dataIndex: "value3",
          align: "right",
          noScroll: true,
        },
      ]}
      data={tableData}
    />
  );
}