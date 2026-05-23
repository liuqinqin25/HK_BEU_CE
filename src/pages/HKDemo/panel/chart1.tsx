import { useEffect, useState } from "react";
import styled from "styled-components";

type AnnualItem = {
  metric: string;
  value: string;
  unit: string;
};

const Wrapper = styled.div`
  width: 100%;
  height: 100%;
  padding: 4px 0;
  box-sizing: border-box;
`;


const Row = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 11px;
  font-size: 14px;
`;

const Label = styled.div`
  color: rgba(255, 255, 255, 0.86);
`;

const Value = styled.div`
  color: #ffffff;
  font-weight: 700;
  text-shadow: 0 0 8px rgba(48, 97, 219, 0.85);
`;

function parseCSV(text: string): AnnualItem[] {
  const lines = text.trim().split(/\r?\n/);
  return lines.slice(1).map((line) => {
    const [metric, value, unit] = line.split(",");
    return {
      metric: metric.trim(),
      value: Number(value).toFixed(metric.includes("Carbon") ? 3 : 2),
      unit: unit.trim(),
    };
  });
}

export default function Chart1() {
  const [data, setData] = useState<AnnualItem[]>([]);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/Total_HK_annual_summary.csv`)
      .then((res) => res.text())
      .then((text) => {
        setData(parseCSV(text));
      });
  }, []);

  return (
    <Wrapper>
      {data.map((item) => (
        <Row key={item.metric}>
          <Label>{item.metric}</Label>
          <Value>
            {item.value} {item.unit}
          </Value>
        </Row>
      ))}
    </Wrapper>
  );
}