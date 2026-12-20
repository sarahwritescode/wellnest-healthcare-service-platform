import { api } from "@/lib/api";

// Asks our API for a Stripe payment page and sends the browser there.
export async function goToCheckout(appointmentId: string) {
  const { url } = await api<{ url: string }>("/payments/checkout", { method: "POST", body: { appointmentId } });
  window.location.assign(url);
}
