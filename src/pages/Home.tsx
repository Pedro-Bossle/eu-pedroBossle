import { lazyRetry } from "../lib/lazyRetry";
import { Suspense } from "react";
import DeferredMount from "../components/DeferredMount";
import Hero from "../components/Hero";
import { useAudience } from "../lib/audience";

const Projects = lazyRetry(() => import("../components/Projects"));
const Models = lazyRetry(() => import("../components/Models"));
const WhyWebsite = lazyRetry(() => import("../components/WhyWebsite"));
const HireMe = lazyRetry(() => import("../components/HireMe"));
const Process = lazyRetry(() => import("../components/sales/Process"));
const Diagnostico = lazyRetry(() => import("../components/sales/Diagnostico"));
const Testimonials = lazyRetry(() => import("../components/sales/Testimonials"));
const Faq = lazyRetry(() => import("../components/sales/Faq"));
const Stack = lazyRetry(() => import("../components/Stack"));
const RecruiterHero = lazyRetry(() => import("../components/recruiter/RecruiterHero"));
const Experience = lazyRetry(() => import("../components/recruiter/Experience"));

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
            <Process />
          </div>
          <Models />
          <div className="band band-dots">
            <Diagnostico />
          </div>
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
