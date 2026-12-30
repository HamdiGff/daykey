import type { Metadata } from "next";
import { PriceTable } from "@/components/PriceTable";
import { Rooms } from "@/components/Rooms";
export const metadata: Metadata = { title: "Tools and prices" };
export default function Tools() {
  return (
    <div className="wrap page">
      <h1>Tools and prices</h1>
      <Rooms />
      <h2 className="gap">Compare every key length</h2>
      <PriceTable />
    </div>
  );
}
