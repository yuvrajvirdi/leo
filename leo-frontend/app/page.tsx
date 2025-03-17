import { Hero } from '@/components/ui/landing/hero';
import { Navbar } from '@/components/ui/landing/navbar';
import { Features } from '@/components/ui/landing/features';
import { ExtendedFeatures } from '@/components/ui/landing/extended-features';
export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Features />
      <ExtendedFeatures />
    </main>
  );
}
