import type { Metadata } from "next";
import { PaymentList } from "./payment-list";

export const metadata: Metadata = { title: "Payments | Wellnest" };

export default function PaymentsPage() {
  return <PaymentList />;
}
