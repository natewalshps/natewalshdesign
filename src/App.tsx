import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom"
import { AnimatePresence, MotionConfig } from "motion/react"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { PageTransition } from "@/components/layout/PageTransition"
import { Home } from "@/pages/Home"
import { Work } from "@/pages/Work"
import { CaseStudy } from "@/pages/CaseStudy"
import { PrivateCaseStudy } from "@/pages/PrivateCaseStudy"
import { About } from "@/pages/About"
import { Contact } from "@/pages/Contact"

/** Header is fixed, so every page but Home (whose hero sits under it) needs to
 *  clear it. Pages cross-fade on navigation: the old page exits first, then
 *  scroll resets to the top and the new page enters. */
function Shell() {
  const location = useLocation()
  const { pathname } = location

  return (
      <div className="flex min-h-svh flex-col">
        <Header />
        <main className="flex-1">
          <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
            <PageTransition key={pathname} className={pathname === "/" ? undefined : "pt-[86px]"}>
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/work" element={<Work />} />
                <Route path="/work/:slug" element={<CaseStudy />} />
                <Route path="/work/private/:slug" element={<PrivateCaseStudy />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
              </Routes>
            </PageTransition>
          </AnimatePresence>
        </main>
        <Footer />
      </div>
  )
}

/** reducedMotion="user": any motion component, including ones pulled in from
 *  the SmoothUI registry, drops transform/layout animation when the visitor
 *  asks for reduced motion — a safety net under the per-component checks. */
function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App
