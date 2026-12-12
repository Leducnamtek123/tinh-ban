import { Vector3 } from "three";
import { chartDesk, paperScale, sealDesk } from "./landing";
import { unit, pageHeight, pageWidth } from "./scroll-paper";

export const sealPoint: [number, number] = [650, 410];
export const deskContact = sealDesk.clone().add(new Vector3(0.12, 0.019, 0.08));
export const chartContact = chartDesk
  .clone()
  .add(
    new Vector3(
      (sealPoint[0] - pageWidth / 2) * unit * paperScale,
      0.018,
      (sealPoint[1] - pageHeight / 2) * unit * paperScale,
    ),
  );
export const besideChart = chartDesk
  .clone()
  .add(new Vector3(-1.56, 0.004, -0.47));
