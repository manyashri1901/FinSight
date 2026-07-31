import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import HeroSection from "@/components/landing/hero-section";
import Features from "@/components/landing/features";
import HowItWorks from "@/components/landing/how-it-works";
import Testimonials from "@/components/landing/testimonials";
import Pricing from "@/components/landing/pricing";
import CTASection from "@/components/landing/cta-section";


export default function Home(){

return(
<main>

<Navbar />

<HeroSection />

<Features />

<HowItWorks />

<Testimonials />

<Pricing />

<CTASection />

<Footer />

</main>
)

}
