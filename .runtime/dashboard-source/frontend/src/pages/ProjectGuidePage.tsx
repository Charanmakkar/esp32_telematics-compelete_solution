import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronRight, Search } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { WorkspaceHero } from "../components/WorkspaceHero";
import { recordInteraction } from "../services/activity";
import chapters from "virtual:project-guide";
import "../styles/guide.css";

const index = chapters.map(chapter => ({ ...chapter,
  search: (chapter.title + " " + chapter.html.replace(/<[^>]*>/g, " ")).toLowerCase() }));
const groups = [...new Set(index.map(chapter => chapter.group))];

export function ProjectGuidePage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const [query, setQuery] = useState("");
  const selected = index.find(chapter => chapter.slug === params.get("chapter")) ?? index[0];
  const previousChapter = useRef("");
  useEffect(() => {
    if (previousChapter.current !== selected.slug) {
      previousChapter.current = selected.slug;
      void recordInteraction("guide_chapter", { page: "/guide", chapter: selected.slug });
    }
  }, [selected.slug]);
  const results = index.filter(chapter => chapter.search.includes(query.trim().toLowerCase()));
  useEffect(() => {
    if (!hash) return;
    let anchor = hash.slice(1);
    try { anchor = decodeURIComponent(anchor); } catch { return; }
    document.getElementById(anchor)?.scrollIntoView?.();
  }, [hash, selected.slug]);
  return <div className="guide-page">
    <WorkspaceHero title="Project guide" icon={BookOpen} art="gateway"
      description="Operating instructions, engineering references and dated bench results for NavSphere." />
    <div className="guide-layout">
      <aside className="guide-index">
        <label htmlFor="guide-search"><Search size={16} /> Search the guide</label>
        <input id="guide-search" type="search" value={query} onChange={event => setQuery(event.target.value)}
          placeholder="Search chapters and contents" />
        <nav aria-label="Project guide chapters">
          {groups.map(group => {
            const items = results.filter(chapter => chapter.group === group);
            return items.length > 0 && <section key={group}><h2>{group}</h2>
              {items.map(chapter => <Link key={chapter.slug} to={"/guide?chapter=" + chapter.slug + "#guide-article"}
                aria-current={chapter === selected ? "page" : undefined}>{chapter.title}<ChevronRight size={14} /></Link>)}
            </section>;
          })}
          {results.length === 0 && <p role="status">No chapters match this search.</p>}
        </nav>
      </aside>
      <article id="guide-article" className="guide-article" aria-label={selected.title}
        onClick={event => {
          if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          const anchor = (event.target as Element).closest("a");
          if (anchor && anchor.origin === window.location.origin && anchor.pathname === "/guide") {
            event.preventDefault();
            navigate(anchor.pathname + anchor.search + (anchor.hash || "#guide-article"));
          }
        }}
        dangerouslySetInnerHTML={{ __html: selected.html }} />
    </div>
  </div>;
}
