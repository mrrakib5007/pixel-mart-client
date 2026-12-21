import Banner from "@/components/Home/Banner";
import FeaturedProducts from "@/components/Home/FeaturedProducts";
import TrendingProducts from "@/components/Home/TrendingProducts";

export default function Home() {
  return (
    <main>
      <Banner />
      <FeaturedProducts />
      <TrendingProducts />
    </main>
  );
}
