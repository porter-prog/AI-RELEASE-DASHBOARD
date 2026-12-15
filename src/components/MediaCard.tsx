import { useState } from "react";
import type { MediaItem } from "../types";
import { fmtDate, hostOf } from "../lib/util";
import { ExtLink, Pill } from "./ui";

const X_RE = /^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter|fixupx|fxtwitter|vxtwitter)\.com\/([^/?#]+)\/status\/(\d+)/i;
const YT_RE = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/i;

export function toFixupx(url: string): string | null {
  const m = url.match(X_RE);
  return m ? `https://fixupx.com/${m[1]}/status/${m[2]}` : null;
}

interface Tweet {
  text: string; author: string; handle: string; avatar?: string; photos: string[]; videos: string[]; likes?: number; replies?: number; retweets?: number; created?: string;
}

export function MediaCard({ item }: { item: MediaItem }) {
  const [tweet, setTweet] = useState<Tweet | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [yt, setYt] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const xm = item.url.match(X_RE);
  const ytm = item.url.match(YT_RE);
  const fix = toFixupx(item.url);
  const host = hostOf(item.url);

  const loadTweet = async () => {
    if (!xm) return;
    setState("loading");
    try {
      const r = await fetch(`https://api.fxtwitter.com/${xm[1]}/status/${xm[2]}`);
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      const t = j.tweet;
      setTweet({
        text: t.text, author: t.author?.name, handle: t.author?.screen_name, avatar: t.author?.avatar_url,
        photos: (t.media?.photos ?? []).map((p: any) => p.url), videos: (t.media?.videos ?? []).map((v: any) => v.url),
        likes: t.likes, replies: t.replies, retweets: t.retweets, created: t.created_at,
      });
      setState("idle");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="rounded-xl border border-white/8 bg-slate-950/50 p-3">
      <div className="flex items-start gap-2">
        <img src={`https://www.google.com/s2/favicons?domain=${host}&sz=64`} alt="" className="mt-0.5 h-5 w-5 rounded" loading="lazy" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-medium text-slate-100">{item.title}</span>
            <Pill tone={item.type === "x" ? "slate" : item.type === "reddit" ? "amber" : item.type === "youtube" ? "red" : "indigo"}>{item.type}</Pill>
          </div>
          {item.note && <p className="mt-0.5 text-xs text-slate-400">{item.note}</p>}
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px]">
            <ExtLink href={item.url}>открыть оригинал</ExtLink>
            {fix && <ExtLink href={fix}>fixupx</ExtLink>}
            <span className="text-slate-500">источник: {item.source ?? host}{item.date ? ` · ${fmtDate(item.date)}` : ""}</span>
          </div>
        </div>
      </div>

      {xm && !tweet && (
        <button onClick={loadTweet} disabled={state === "loading"} className="mt-2 w-full rounded-lg bg-white/6 py-1.5 text-xs hover:bg-white/12">
          {state === "loading" ? "Загрузка…" : state === "error" ? "Не удалось загрузить — повторить (или откройте ссылку)" : "▶ Показать превью твита (fixupx / fxtwitter)"}
        </button>
      )}
      {tweet && (
        <div className="mt-2 rounded-lg bg-slate-900 p-3 text-xs">
          <div className="flex items-center gap-2">{tweet.avatar && <img src={tweet.avatar} alt="" className="h-7 w-7 rounded-full" />}<div><div className="font-semibold text-slate-100">{tweet.author}</div><div className="text-slate-500">@{tweet.handle}</div></div></div>
          <p className="mt-2 whitespace-pre-wrap text-slate-200">{tweet.text}</p>
          {tweet.photos.map((u) => <a key={u} href={u} target="_blank" rel="noopener noreferrer"><img src={u} alt="" className="mt-2 max-h-72 rounded-lg" loading="lazy" /></a>)}
          {tweet.videos.map((u) => <video key={u} src={u} controls className="mt-2 max-h-72 w-full rounded-lg" />)}
          <div className="mt-2 flex gap-3 text-[11px] text-slate-500"><span>💬 {tweet.replies ?? 0}</span><span>🔁 {tweet.retweets ?? 0}</span><span>❤ {tweet.likes ?? 0}</span>{tweet.created && <span>{tweet.created}</span>}</div>
        </div>
      )}

      {item.type === "youtube" && !ytm && (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-2 rounded-lg bg-white/6 px-3 py-2 text-xs text-slate-200 hover:bg-white/12">
          <span>▶️</span><span>Открыть поиск на YouTube</span>
        </a>
      )}
      {item.type === "youtube" && ytm && (
        <div className="mt-2">
          <div className="aspect-video overflow-hidden rounded-lg bg-black">
            {yt ? <iframe className="h-full w-full" src={`https://www.youtube.com/embed/${ytm[1]}?rel=0`} allow="encrypted-media; picture-in-picture" allowFullScreen title={item.title} /> :
              <button onClick={() => setYt(true)} className="relative block h-full w-full"><img src={`https://img.youtube.com/vi/${ytm[1]}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" loading="lazy" /><span className="absolute inset-0 flex items-center justify-center text-4xl">▶️</span></button>}
          </div>
          <a href={`https://www.youtube.com/watch?v=${ytm[1]}`} target="_blank" rel="noopener noreferrer" className="mt-1 block text-center text-[11px] text-indigo-300 hover:underline">открыть на YouTube</a>
        </div>
      )}
      {item.type === "image" && (imgError ? (
        <div className="mt-2 rounded-lg border border-white/8 bg-white/4 p-3 text-[11px] text-slate-400">Картинка недоступна — <ExtLink href={item.url}>открыть источник</ExtLink></div>
      ) : <a href={item.url} target="_blank" rel="noopener noreferrer"><img src={item.url} alt={item.title} className="mt-2 max-h-80 rounded-lg" loading="lazy" referrerPolicy="no-referrer" onError={() => setImgError(true)} /></a>)}
      {item.type === "video" && (videoError ? (
        <div className="mt-2 rounded-lg border border-white/8 bg-white/4 p-3 text-[11px] text-slate-400">Видео недоступно — <ExtLink href={item.url}>открыть источник</ExtLink></div>
      ) : <video src={item.url} controls className="mt-2 max-h-80 w-full rounded-lg" onError={() => setVideoError(true)} />)}
    </div>
  );
}
