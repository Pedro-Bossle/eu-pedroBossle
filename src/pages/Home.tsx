import { lazy, Suspense } from "react";
import DeferredMount from "../components/DeferredMount";
import Hero from "../components/Hero";
import { useAudience } from "../lib/audience";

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
const Stack = lazy(() => import("../components/Stack"));
const RecruiterHero = lazy(() => import("../components/recruiter/RecruiterHero"));
const Experience = lazy(() => import("../components/recruiter/Experience"));

function Home() {
  const audience = useAudience();
  if (audience === "recruiter")
    return (
      <Suspense fallback={<div className="min-h-[calc(100vh-50px)]" />}>
        <RecruiterHero />
        <Projects />
        <div className="band">
          <Experience />
        </div>
        <Stack />
      </Suspense>
    );
  return (
    <>
      <Hero />
      <DeferredMount rootMargin="120px 0px">
        <Suspense fallback={null}>
          <WhyWebsite />
          <Projects />
          <div className="band">
            <Packages />
          </div>
          <Process />
          <Models />
          <div className="band band-dots">
            <Diagnostico />
          </div>
          <Calculator />
          <Testimonials />
          <div className="band">
            <Faq />
          </div>
          <HireMe />
        </Suspense>
      </DeferredMount>
    </>
  );
}

export default Home;
