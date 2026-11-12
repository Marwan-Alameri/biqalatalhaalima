import { createFileRoute } from "@tanstack/react-router";
import StoreApp from "@/components/StoreApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "بقالة الحالمة | تسوق أونلاين في تعز" },
      {
        name: "description",
        content: "اطلب مواد البقالة والتموين وأغراض الأطفال في تعز مع توصيل مجاني. بدعم وتشغيل منصة تكسيب للحلول الرقمية.",
      },
      { property: "og:title", content: "بقالة الحالمة" },
      { property: "og:description", content: "اطلب مقاضي البيت في تعز مع توصيل مجاني." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <StoreApp />,
});
