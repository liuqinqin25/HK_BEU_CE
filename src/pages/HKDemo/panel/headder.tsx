import type { ComponentProps } from "react";
import styled from "styled-components";

const TitleWrapper = styled.div`
  position: relative;
  width: 100%;
  height: 85px;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 5;
`;

const MainTitle = styled.div`
  position: absolute;
  left: 32px;
  top: 18px;
  z-index: 10;
  font-size: 35px;
  font-weight: 900;
  letter-spacing: 1.5px;
  color: #4f7cff;
  text-shadow: 0 0 12px rgba(48, 97, 219, 0.9);
  pointer-events: none;
`;

export default function Headder(props: ComponentProps<typeof TitleWrapper>) {
  return (
    <TitleWrapper {...props}>
      <MainTitle>Hong Kong Building Energy Use and Carbon Emission</MainTitle>
    </TitleWrapper>
  );
}