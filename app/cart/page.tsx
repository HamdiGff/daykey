import type { Metadata } from "next";
import { Cart } from "@/components/Cart";
export const metadata: Metadata = { title: "Cart" };
export default function Page() { return <div className="wrap page"><h1>Your cart</h1><Cart /></div>; }
