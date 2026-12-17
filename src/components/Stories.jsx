import { useEffect } from "react";
import NavBar from "./NavBar";
const images = import.meta.glob("../../content/case-studies/*.jpg", {eager:true, import:"default"});
const storyFiles = import.meta.glob("../../content/case-studies/*.txt", { eager: true, query: "?raw", import: "default" });
const CASE_STUDIES = Object.entries(storyFiles).sort(([a], [b]) => a.localeCompare(b)).map(([id, text]) => {
  const [title, tag, ...paragraphs] = text.trim().split(/\r?\n\s*\r?\n/);
  const slug = id.split("/").pop().slice(0,-4);
  return { id: slug, image: images["../../content/case-studies/"+slug+".jpg"], href: "?story="+encodeURIComponent(slug), title, tag, paragraphs, body: paragraphs[0] };
});


export { CASE_STUDIES };
export function StoryCard({story}) {
  return <a href={story.href} className="group block">
    {story.image && <img src={story.image} alt="" loading="lazy" className="aspect-[2/1] w-full rounded-xl object-cover"/>}
    <p className="mt-4 text-xs font-semibold text-blue-900">{story.tag} · Draft case study</p>
    <h2 className="mt-2 text-xl font-bold leading-snug group-hover:underline">{story.title}</h2>
    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{story.body}</p>
    <span className="mt-3 block text-sm font-semibold text-blue-900">Read the story →</span>
  </a>;
}
export default function Stories({slug}) {
  const story = CASE_STUDIES.find(item => item.id === slug);
  useEffect(() => {document.title = (story?.title || "Insight & Stories")+" · AAL Innovation";}, [story]);
  return <><NavBar activeLink="Insight & Stories" onHome={() => location.assign(location.pathname)} onNavigate={link => location.assign(link === "AI Tools" ? "?start=tools" : "?start=map")} />
    <main className="mx-auto max-w-6xl px-6 py-12">
      {slug === null ? <><h1 className="mb-8 text-4xl font-bold">Insight &amp; Stories</h1><div className="grid gap-10 md:grid-cols-2">{CASE_STUDIES.map(item => <StoryCard key={item.id} story={item}/>)}</div></> :
        <><a href="?stories" className="text-sm font-semibold text-blue-900">← Insight &amp; Stories</a>
        {story ? <article className="mx-auto mt-8 max-w-4xl"><p className="text-sm text-blue-900">{story.tag} · Draft case study</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight md:text-5xl">{story.title}</h1>
          {story.image && <figure className="my-7"><img src={story.image} alt="" className="w-full rounded-xl"/><figcaption className="mt-2 text-xs text-slate-500">Illustrative image</figcaption></figure>}
          <div className="mx-auto mt-8 max-w-[68ch] space-y-5 text-base leading-8">{story.paragraphs.map((p,i) => <p key={i}>{p}</p>)}</div>
        </article> : <h1>Story unavailable</h1>}</>}
    </main></>;
}
