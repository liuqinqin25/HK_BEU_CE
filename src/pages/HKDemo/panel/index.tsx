import { useEffect } from "react";
import styled from "styled-components";
import useMoveTo from "@/hooks/useMoveTo";
import AutoFit from "@/components/autoFit";
import { useConfigStore } from "../stores";

import Headder from "./headder";
import Chart6 from "./chart6";
import Chart2 from "./chart2";
import Chart4 from "./chart4";
import Chart1 from "./chart1";
import Chart5 from "./chart5";
import Chart3 from "./chart3";

const GridWrapper = styled.div`
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1fr 1.15fr 1.15fr 1fr;
  grid-template-rows: repeat(6, minmax(0, 1fr));
  gap: 20px;
  padding: 20px;
`;

const CardOuter = styled.div`
  position: relative;
  min-width: 0;
  min-height: 0;
`;

const CardBorder = styled.svg`
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
`;

const CardWrapper = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
`;

const CardTitle = styled.div`
  position: relative;
  font-size: 15px;
  font-weight: 600;
  color: #e8efff;
  border-bottom: 1px solid rgba(186, 206, 255, 0.33);
  line-height: 46px;
  margin-inline: 20px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &::before {
    content: "";
    position: absolute;
    left: 0;
    bottom: 0;
    width: 50px;
    height: 4px;
    background-color: #bdcfff;
  }

  &::after {
    content: "";
    position: absolute;
    right: 0;
    bottom: 0;
    width: 4px;
    height: 4px;
    border-radius: 2px;
    background-color: #bdcfff;
  }
`;

const CardContent = styled.div`
  flex: 1;
  padding: 14px 18px;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
`;

const Card = ({
  title,
  children,
  ...props
}: React.DetailedHTMLProps<
  React.HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
> & { title: string }) => (
  <CardOuter {...props}>
    <CardBorder
      width="100%"
      height="100%"
      fill="none"
      viewBox="0 0 260 180"
      preserveAspectRatio="none"
    >
      <path
        fill="#3061DB"
        fillRule="evenodd"
        d="M206 10 190 0H9L0 9v171h45l4.5-4h161l4.5 4h45V10h-54Zm53 1h-53.287l-16-10H9.414L1 9.414V179h43.62l4.5-4h161.76l4.5 4H259V11Z"
      />
      <path fill="#789eff" d="m51 178-2 2h162l-2-2H51ZM0 0v7l7-7H0Z" />
      <path stroke="#789eff" strokeWidth={2} d="M1 169v10h10M259 21V11h-10" />
    </CardBorder>

    <CardWrapper>
      <CardTitle title={title}>{title}</CardTitle>
      <CardContent>{children}</CardContent>
    </CardWrapper>
  </CardOuter>
);

export default function Panel() {
  const topBox = useMoveTo("toBottom", 0.6);
  const leftBox = useMoveTo("toRight", 0.8, 0.5);
  const leftBox1 = useMoveTo("toRight", 0.8, 0.6);
  const leftBox2 = useMoveTo("toRight", 0.8, 0.7);
  const rightBox = useMoveTo("toLeft", 0.8, 0.5);
  const rightBox1 = useMoveTo("toLeft", 0.8, 0.6);
  const rightBox2 = useMoveTo("toLeft", 0.8, 0.7);

  useEffect(() => {
    const unMapPlaySub = useConfigStore.subscribe(
      (s) => s.mapPlayComplete,
      (v) => {
        if (v) {
          topBox.restart();
          leftBox.restart();
          leftBox1.restart();
          leftBox2.restart();
          rightBox.restart();
          rightBox1.restart();
          rightBox2.restart();
        }
      }
    );

    return () => {
      unMapPlaySub();
    };
  }, []);

  return (
    <AutoFit>
      <Headder ref={topBox.ref} />
      <GridWrapper>
        <Card
          ref={leftBox.ref}
          style={{ gridArea: "1 / 1 / 3 / 2" }}
          title="Annual Building Energy and CO₂"
        >
          <Chart1 />
        </Card>

        <Card
          ref={leftBox1.ref}
          style={{ gridArea: "3 / 1 / 5 / 2" }}
          title="Monthly Building Energy Trend"
        >
          <Chart2 />
        </Card>

        <Card
          ref={leftBox2.ref}
          style={{ gridArea: "5 / 1 / 7 / 2" }}
          title="Monthly CO₂ Emissions"
        >
          <Chart3 />
        </Card>

        <Card
          ref={rightBox.ref}
          style={{ gridArea: "1 / 4 / 3 / 5" }}
          title="District Energy Use and CO₂ Emissions"
        >
          <Chart4 />
        </Card>

        <Card
          ref={rightBox1.ref}
          style={{ gridArea: "3 / 4 / 5 / 5" }}
          title="Top 5 Districts by Electricity Use"
        >
          <Chart5 />
        </Card>

        <Card
          ref={rightBox2.ref}
          style={{ gridArea: "5 / 4 / 7 / 5" }}
          title="Energy Use by Building Type"
        >
          <Chart6 />
        </Card>
      </GridWrapper>
    </AutoFit>
  );
}