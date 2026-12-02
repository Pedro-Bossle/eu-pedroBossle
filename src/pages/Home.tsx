import { lazy, Suspense } from "react";
import DeferredMount from "../components/DeferredMount";
import Hero from "../components/Hero";

const Projects = lazy(() => import("../components/Projects"));
const Models = lazy(() => import("../components/Models"));
const WhyWebsite = lazy(() => import("../components/WhyWebsite"));
const HireMe = lazy(() => import("../components/HireMe"));
const Packages = lazy(() => import("../components/sales/Packages"));
const Process = lazy(() => import("../components/sales/Process"));
const Diagnostico = lazy(() => import("../components/sales/Diagnostico"));
const Calculator = lazy(() => import("../components/sales/Calculator"));
const Testimonials = lazy(() => import("../components/sales/Testimonials"));
const Faq = lazy(() => import("../components/sales/Faq"));

function Home() {
  return (
    <>
      <Hero />
      <DeferredMount rootMargin="120px 0px">
        <Suspense fallback={null}>
          <WhyWebsite />
          <Projects />
          <Packages />
          <Process />
          <Models />
          <Diagnostico />
          <Calculator />
          <Testimonials />
          <Faq />
          <HireMe />
        </Suspense>
      </DeferredMount>
    </>
  );
}

export default Home;
