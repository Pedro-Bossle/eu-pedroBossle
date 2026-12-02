import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { ReactLenis } from "lenis/react";
import Nav from "../Nav";
import Footer from "../Footer";
import ScrollToTop from "../ScrollToTop";
import Seo from "../Seo";
import WhatsAppFab from "../sales/WhatsAppFab";
import { loadAnalytics } from "../../lib/track";

const SectionFade = lazy(() => import("../SectionFade"));

function Layout({ children }: { children: ReactNode }) {
  useEffect(() => {
    loadAnalytics();
  }, []);
  return (
    <ReactLenis root options={{ autoRaf: true, anchors: true }}>
      <div>
        <Seo />
        <Nav />
        <main>{children}</main>
        <Footer />
        <WhatsAppFab />
        <ScrollToTop />
        <Suspense fallback={null}>
          <SectionFade />
        </Suspense>
      </div>
    </ReactLenis>
  );
}

export default Layout;
