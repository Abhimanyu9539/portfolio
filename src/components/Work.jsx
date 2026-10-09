import { Fragment, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import SectionHeading from "./SectionHeading";
import ProjectCard from "./ProjectCard";
import Lightbox from "./Lightbox";
import { projects } from "../content";
import { projectAnchor } from "../retrieval/corpus";
import { worldStore } from "../state/worldStore";

/** L2: four projects, four attention heads. Cards deal over each other as you scroll. */
export default function Work() {
  const [zoomed, setZoomed] = useState(null);
  const deckRef = useRef(null);

  // One scroll subscription for the whole deck; each card reads its own slice.
  const { scrollYProgress } = useScroll({ target: deckRef, offset: ["start start", "end end"] });

  // The head lit in the world follows the card on top. Derived from the deck's
  // progress, so it is right scrolling up as well as down; never React state.
  // The last card never pins (the deck ends under it), so progress reaches 1
  // as it settles: n - 1 steps, nudged 0.1 early so each switch lands as the
  // next card covers the previous one (floor(p * n) switched up to 0.25 early).
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const head = Math.min(projects.length - 1, Math.max(0, Math.floor(p * (projects.length - 1) + 0.1)));
    if (head !== worldStore.get().head) worldStore.set({ head });
  });

  return (
    <section id="work" className="relative py-28 md:py-40">
      <SectionHeading
        id="work"
        title="Four systems, shipped"
        summary="Each one starts with the problem it solved and ends with what actually changed. Keep scrolling to deal through them."
      />

      <div ref={deckRef} className="mx-auto mt-14 max-w-[1200px] px-6">
        {projects.map((project, i) => (
          <Fragment key={project.id}>
            {/* The search links here. A marker in normal flow, because a sticky
                card's own position stops moving once it is pinned. */}
            <div id={projectAnchor(project)} aria-hidden="true" className="scroll-mt-24" />
            <ProjectCard
              project={project}
              index={i}
              total={projects.length}
              progress={scrollYProgress}
              onZoom={setZoomed}
            />
          </Fragment>
        ))}
      </div>

      <Lightbox
        image={zoomed?.diagram}
        alt={zoomed ? `${zoomed.title} architecture diagram` : ""}
        onClose={() => setZoomed(null)}
      />
    </section>
  );
}
