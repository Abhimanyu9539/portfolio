import {
  certificates,
  education,
  experience,
  pipeline,
  principles,
  projects,
  skills,
} from "../content";
import { site } from "../site.config";

/**
 * Everything the hero's search can find: the page itself, cut into passages.
 *
 * Built from the same two data files the sections render from, so the index
 * can never describe a page that isn't there. Each passage keeps the anchor of
 * the place it came from, which is where "Go to source" scrolls.
 *
 * `keywords` is indexed but never shown — it lets a project's stack match a
 * query without the stack being pasted into the prose. `group` is what the 3D
 * layout pulls together: passages from one project sit in one cluster.
 */

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const projectAnchor = (project) => `project-${project.id}`;
export const roleAnchor = (job) => `role-${slug(job.company)}`;

function build() {
  const out = [];
  const add = (passage) => out.push({ ...passage, index: out.length });

  // The headline and lede are deliberately not indexed: they sit right above
  // the search box, and a result whose "Go to source" scrolls nowhere is not
  // an answer. The proof line links down to the stats it summarises.
  add({
    id: "about-proof",
    group: "about",
    source: site.name,
    facet: "In production",
    text: site.proof,
    href: "#stats",
  });

  for (const project of projects) {
    const href = `#${projectAnchor(project)}`;
    const keywords = [project.context, ...project.tech, ...(project.flow ?? [])].join(" ");
    const group = `project:${project.id}`;
    add({ id: `${project.id}:problem`, group, source: project.title, facet: "The problem", text: project.problem, keywords, href });
    add({ id: `${project.id}:built`, group, source: project.title, facet: "What I built", text: project.built, keywords, href });
    add({
      id: `${project.id}:result`,
      group,
      source: project.title,
      facet: "What changed",
      text: project.result,
      keywords: `${keywords} ${project.outcome.label}`,
      href,
    });
  }

  for (const job of experience) {
    const href = `#${roleAnchor(job)}`;
    const source = `${job.role}, ${job.company}`;
    const group = `role:${slug(job.company)}`;
    const keywords = job.stack.join(" ");
    if (job.focus) {
      add({ id: `${group}:focus`, group, source, facet: job.period, text: job.focus, keywords, href });
    }
    job.bullets.forEach((bullet, i) => {
      add({ id: `${group}:${i}`, group, source, facet: job.period, text: bullet, keywords, href });
    });
  }

  for (const group of skills) {
    add({
      id: `skills:${slug(group.name)}`,
      group: "skills",
      source: "Skills",
      facet: group.name,
      text: `${group.items.join(", ")}.`,
      href: "#skills",
    });
  }

  for (const stage of pipeline.stages) {
    add({
      id: `pipeline:${stage.id}`,
      group: "pipeline",
      source: "Pipeline walkthrough",
      facet: stage.name,
      text: stage.caption,
      keywords: (stage.queries ?? []).join(" "),
      href: "#pipeline",
    });
  }

  for (const principle of principles) {
    add({
      id: `approach:${principle.id}`,
      group: "approach",
      source: "How I work",
      facet: principle.title,
      text: principle.body,
      href: "#approach",
    });
  }

  for (const entry of education) {
    add({
      id: `education:${slug(entry.school)}`,
      group: "credentials",
      source: "Education",
      facet: entry.award,
      text: `${entry.award}, ${entry.school}.`,
      href: "#credentials",
    });
  }

  for (const cert of certificates) {
    add({
      id: `cert:${slug(cert.name)}`,
      group: "credentials",
      source: "Certifications",
      facet: cert.name,
      text: `${cert.name}, ${cert.issuer}, ${cert.when}.`,
      href: "#credentials",
    });
  }

  add({
    id: "contact",
    group: "about",
    source: "Contact",
    facet: site.availability,
    text: `${site.contactHeadline} Email ${site.email}, or find me on LinkedIn and GitHub. Based in ${site.location}.`,
    keywords: "hire hiring contact email reach available job role",
    href: "#contact",
  });

  return out;
}

export const passages = build();
