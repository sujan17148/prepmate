import HeroSection from "../components/hero";
export default function HomePage() {
  return (
    <div
      style={{
        background:
          "radial-gradient(125% 125% at 50% 90%, #fff 40%, var(--primary) 100%)",
      }}
    >
      <div className="max-w-6xl mx-auto">
        <HeroSection />
      </div>
    </div>
  );
}
