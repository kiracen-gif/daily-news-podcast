import { useEffect, useState } from 'react'
import { subscribePush, fetchNews } from './api'
import { playQueue } from './tts'

const CATS = [
  { key: 'international', label: '国际' },
  { key: 'china', label: '国内' },
  { key: 'business', label: '财经' },
  { key: 'tech', label: '科技' },
  { key: 'sports', label: '体育' },
] as const

type CatKey = typeof CATS[number]['key']

export default function App(){
  const [data, setData] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [lang, setLang] = useState<'zh'|'en'>('zh');
  const [tab, setTab] = useState<CatKey>('international');

  useEffect(()=>{ load(); },[lang]);

  async function load(){
    setLoading(true);
    const d = await fetchNews(lang);
    setData(d);
    setLoading(false);
  }

  async function onSubscribe(){
    await subscribePush();
    alert('已开启推送：每天 08:00（北京时间）');
  }

  async function onPlayAll(){
    const list:string[] = [];
    for(const [cat, items] of Object.entries(data)){
      list.push(`【${cat}】`);
      items.forEach(i=> list.push(i.title + (i.summary? '。' + i.summary : '')));
    }
    setSpeaking(true);
    await playQueue(list, undefined, ()=>setSpeaking(false));
  }

  const items = (data?.[tab] || []) as any[];

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <div className="max-w-3xl mx-auto p-5">
        <header className="mb-4">
          <h1 className="text-2xl font-bold">📻 每日新闻播客</h1>
          <p className="text-sm text-gray-600">每天 08:00（北京时间）推送 · 一键播放要闻</p>
        </header>

        <div className="flex gap-2 mb-4">
          <button className="flex-1 h-12 rounded-xl bg-black text-white font-medium disabled:opacity-60" onClick={onPlayAll} disabled={speaking || loading}>{speaking ? '播放中…' : '▶︎ 播放今日要闻'}</button>
          <button className="px-4 h-12 rounded-xl border" onClick={onSubscribe}>开启推送</button>
          <select className="px-3 h-12 rounded-xl border" value={lang} onChange={e=>setLang(e.target.value as any)}>
            <option value="zh">中文</option>
            <option value="en">English</option>
          </select>
        </div>

        <nav className="flex gap-2 overflow-x-auto no-scrollbar mb-3">
          {CATS.map(c=> (
            <button key={c.key} onClick={()=>setTab(c.key as CatKey)} className={`px-3 py-2 rounded-lg border text-sm whitespace-nowrap ${tab===c.key?'bg-gray-900 text-white border-gray-900':'bg-white'}`}>{c.label}</button>
          ))}
        </nav>

        {loading ? (
          <p className="text-gray-500">加载中…</p>
        ) : (
          <ul className="divide-y">
            {items.map((it,idx)=> (
              <li key={idx} className="py-3">
                <a className="font-medium hover:underline" href={it.link} target="_blank" rel="noreferrer">{it.title}</a>
                <div className="text-sm text-gray-600 mt-1 line-clamp-2">{it.summary || it.contentSnippet}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
