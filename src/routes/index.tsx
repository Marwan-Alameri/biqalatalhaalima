import { createFileRoute } from "@tanstack/react-router";
import StoreApp from "@/components/StoreApp";
import { getPublicSEO } from "@/lib/seo.functions";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  loader: () => getPublicSEO(),
  head: ({ loaderData }) => ({
    links: [{rel:"canonical",href:"https://biqalatalhaalima.lovable.app/"}],
    scripts: [{type:"application/ld+json",children:JSON.stringify({"@context":"https://schema.org","@type":["LocalBusiness","Store"],name:"بقالة الحالمة",url:"https://biqalatalhaalima.lovable.app/",currenciesAccepted:"YER",paymentAccepted:"حاسب، بنك الكريمي",address:{"@type":"PostalAddress",addressLocality:"تعز",addressCountry:"YE"},areaServed:"تعز",...(loaderData?.['opening_hours']?{openingHours:loaderData['opening_hours']}:{})})}],
    meta: [
      {name:"keywords",content:"بقالة الحالمة، بقالة إلكترونية تعز، توصيل مواد غذائية تعز، تجزئة، خضار وفواكه، منصة تكسيب"},
      {property:"og:url",content:"https://biqalatalhaalima.lovable.app/"},
      ...(loaderData?.['google_site_verification']?[{name:"google-site-verification",content:loaderData['google_site_verification']}]:[]),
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
