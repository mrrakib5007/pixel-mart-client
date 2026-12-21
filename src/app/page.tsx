import Banner from "@/components/Home/Banner";
import ShopByCategory from "@/components/Home/ShopByCategory";
import FeaturedProducts from "@/components/Home/FeaturedProducts";
import TrendingProducts from "@/components/Home/TrendingProducts";
import FeaturedCreators from "@/components/Home/FeaturedCreators";

export default function Home() {
  return (
    <main>
      <Banner />
      <ShopByCategory />
      <FeaturedProducts />
      <TrendingProducts />
      <FeaturedCreators />
    </main>
  );
}
