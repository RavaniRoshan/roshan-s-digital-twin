import { Link } from "react-router-dom";
import { Shell } from "@/components/Shell";
import { Block, SectionLabel } from "@/components/Rows";

// Only the fault block exists on this route, so the section nav is suppressed;
// a nav whose anchors all resolve to nothing is worse than no nav.
export function NotFound() {
  return (
    <Shell brandAsH1={false} nav={false}>
      <Block id="fault">
        <SectionLabel>fault · 404</SectionLabel>
        <h1 className="serif text-2xl leading-tight tracking-tight">null reference.</h1>
        <p className="mt-3 text-sm leading-relaxed o-2">
          That route resolves to nothing. Check the hiring brief, the full repository archive, or
          the engineering notes.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to="/"
            className="flat inline-block px-3 py-2 text-sm transition-colors hover:border-chroma/50"
          >
            return to overview
          </Link>
          <Link
            to="/work"
            className="flat inline-block px-3 py-2 text-sm transition-colors hover:border-chroma/50"
          >
            work archive
          </Link>
          <Link
            to="/writing"
            className="flat inline-block px-3 py-2 text-sm transition-colors hover:border-chroma/50"
          >
            writing
          </Link>
        </div>
      </Block>
    </Shell>
  );
}
