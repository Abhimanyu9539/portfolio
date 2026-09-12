import { useRef, useState } from "react";
import { useScroll } from "motion/react";
import SectionHeading from "./SectionHeading";
import ProjectCard from "./ProjectCard";
import Lightbox from "./Lightbox";
import { projects } from "../content";

export default function Work() {
  const [zoomed, setZoomed] = useState(null);
  const deckRef = useRef(null);

  // One scroll subscription for the whole deck; each card reads its own slice.
  const { scrollYProgress } = useScroll({
    target: deckRef,
    offset: ["start start", "end end"],
  });

  return (
    <section id="work" className="relative py-24 md:py-32">
      <SectionHeading
        title="Four systems, shipped"
        summary="Each one starts with the problem it solved and ends with what actually changed. Keep scrolling to deal through them."
      />

      <div ref={deckRef} className="mx-auto mt-14 max-w-[1200px] px-6">
        {projects.map((project, i) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={i}
            total={projects.length}
            progress={scrollYProgress}
            onZoom={setZoomed}
          />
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
