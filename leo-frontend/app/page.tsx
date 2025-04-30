import { Hero } from '@/components/ui/landing/hero';
import { Navbar } from '@/components/ui/landing/navbar';
import { Features } from '@/components/ui/landing/features';
import { ExtendedFeatures } from '@/components/ui/landing/extended-features';
import Introducing from '@/components/ui/landing/introducing';
import { Pricing } from '@/components/ui/landing/pricing';
import { CTA } from '@/components/ui/landing/cta';
import { Footer } from '@/components/ui/landing/footer';
export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Introducing />
      <Features />
      <Pricing />
      <CTA />
      <Footer />
    </main>
  );
}
