import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { useConfigStore } from "../stores";

type DistrictItem = {
  district: string;
  beu: number;
  electricity: number;
  gas: number;
  scope2: number;
  scope1: number;
};

const Wrapper = styled.div`
  width: 100%;
  height: 100%;
  padding: 2px 0;
  box-sizing: border-box;
`;

const Row = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

const Label = styled.div`
  color: rgba(255, 255, 255, 0.88);
  font-size: 15px;
`;

const Value = styled.div`
  color: #a9c7ff;
  font-weight: 700;
  font-size: 15px;
  text-align: right;
  white-space: nowrap;
`;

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
      beu: Number(row.BEU),
      electricity: Number(row.Elec_Gwh),
      gas: Number(row.Gas_Gwh),
      scope2: Number(row.Scope2_KtCO2),
      scope1: Number(row.Scope1_KtCO2),
    };
  });
}

export default function Chart4() {
  const selectedDistrict = useConfigStore(
    (state) => state.selectedDistrict
  );

  const [data, setData] = useState<DistrictItem[]>([]);

  useEffect(() => {
    fetch(
      `${import.meta.env.BASE_URL}data/HK_district_annual_BEU_Carbon.csv`
    )
      .then((res) => res.text())
      .then((text) => {
        setData(parseCSV(text));
      });
  }, []);

  const districtData = useMemo(() => {
    return data.find((d) => d.district === selectedDistrict);
  }, [data, selectedDistrict]);

  return (
    <Wrapper>
      <Row>
        <Label>District</Label>
        <Value>{districtData?.district ?? ""}</Value>
      </Row>

      <Row>
        <Label>BEU</Label>
        <Value>
          {districtData
            ? `${districtData.beu.toFixed(2)} GWh`
            : ""}
        </Value>
      </Row>

      <Row>
        <Label>Electricity</Label>
        <Value>
          {districtData
            ? `${districtData.electricity.toFixed(2)} GWh`
            : ""}
        </Value>
      </Row>

      <Row>
        <Label>Gas</Label>
        <Value>
          {districtData
            ? `${districtData.gas.toFixed(2)} GWh`
            : ""}
        </Value>
      </Row>

      <Row>
        <Label>Scope 2 Carbon</Label>
        <Value>
          {districtData
            ? `${districtData.scope2.toFixed(3)} ktCO₂`
            : ""}
        </Value>
      </Row>

      <Row>
        <Label>Scope 1 Carbon</Label>
        <Value>
          {districtData
            ? `${districtData.scope1.toFixed(3)} ktCO₂`
            : ""}
        </Value>
      </Row>
    </Wrapper>
  );
}