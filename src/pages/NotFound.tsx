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
        <h1 className="text-sm leading-relaxed font-semibold">null reference.</h1>
        <p className="mt-3 text-sm leading-relaxed o-2">
          That route resolves to nothing. The single column only has the index.
        </p>
        <Link
          to="/"
          className="flat mt-5 inline-block px-3 py-2 text-sm transition-colors hover:border-chroma/50"
        >
          return to index
        </Link>
      </Block>
    </Shell>
  );
}
