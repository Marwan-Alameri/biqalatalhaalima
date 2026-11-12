import { createFileRoute } from "@tanstack/react-router";
// @ts-expect-error JSX module without types
import GroceryApp from "@/components/GroceryApp.jsx";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "بقالة الحالمة | تسوق أونلاين" },
      { name: "description", content: "اطلب مواد البقالة والتموين وأغراض الأطفال واستلمها عبر واتساب." },
      { property: "og:title", content: "بقالة الحالمة" },
      { property: "og:description", content: "اطلب مواد البقالة واستلمها عبر واتساب." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <GroceryApp />,
});
