
import { Hero } from "@/components/home/Hero";
import { FeaturedCollection } from "@/components/home/FeaturedCollection";
import { ProcessAndValues } from "@/components/home/ProcessAndValues";
import { ServicesBenefits } from "@/components/home/ServicesBenefits";
import { Testimonials } from "@/components/home/Testimonials";
import { AppDownload } from "@/components/home/AppDownload";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { auth } from "@/auth";
import { Suspense } from "react";
import { FeaturedCollectionSkeleton } from "@/components/skeletons/FeaturedCollectionSkeleton";

export default async function Home() {
  const session = await auth();

  return (
    <main className="min-h-screen bg-slate-950">
      <Navbar transparent />

      <Hero isLoggedIn={!!session} />

      <Suspense fallback={<FeaturedCollectionSkeleton />}>
        <FeaturedCollection isLoggedIn={!!session} />
      </Suspense>

      <ProcessAndValues />

      <ServicesBenefits />

      <Testimonials />

      <AppDownload />

      <Footer />

    </main>
  );
}
