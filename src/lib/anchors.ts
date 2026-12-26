import { projects } from "../data/profile";

/** Each project's name is an anchor on the home page (#hatch). */
export const slug = (name: string) => name.toLowerCase().replaceAll(" ", "-");

/** A place on the home page that can be linked to. */
export interface Anchor {
  id: string;
  label: string;
  /** The section it sits in, for a project. */
  within?: { id: string; label: string };
}

const PROJECTS = { id: "projects", label: "Projects" };

/** Every section and project, in page order. A test holds this to the page. */
export const anchors: Anchor[] = [
  { id: "about", label: "About" },
  { id: "education", label: "Education" },
  { id: "work", label: "Work" },
  PROJECTS,
  ...projects.map(({ name }) => ({
    id: slug(name),
    label: name,
    within: PROJECTS,
  })),
  { id: "research", label: "Research" },
  { id: "writing", label: "Writing" },
  { id: "certifications", label: "Certifications" },
  { id: "scores", label: "Test Scores" },
  { id: "elsewhere", label: "Elsewhere" },
  { id: "contact", label: "Contact" },
];
