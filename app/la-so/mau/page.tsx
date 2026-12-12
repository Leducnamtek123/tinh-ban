import { ChartReader } from "@/components/chart-reader";
import { example } from "@/lib/types";
import { sampleChart } from "@/lib/sample";
export const metadata = { title: "Lá số mẫu" };
export default function Sample() {
  return <ChartReader chart={sampleChart()} birth={example} sample />;
}
