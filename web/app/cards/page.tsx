import type { Metadata } from "next";
import CardsApp from "./CardsApp";

export const metadata: Metadata = {
  title: { absolute: "Hedge Cards — which card should I use?" },
  description: "Pick the cards you carry, search any store, and see which one earns the most. Free, private, no card numbers.",
  openGraph: {
    title: "Hedge Cards",
    description: "Which credit card should I use here? Free, private, no card numbers.",
  },
};

export default function CardsPage() {
  return <CardsApp />;
}
