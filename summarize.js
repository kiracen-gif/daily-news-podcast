const axios = require('axios');
const SUMMARY_MODEL = process.env.SUMMARY_MODEL || 'none';

function mapDeepseekModel(tag){
  const t = (tag||'').toLowerCase();
  if(t==='r1') return 'deepseek-reasoner';
  if(t==='chat') return 'deepseek-chat';
  return t;
}

async function summarizeList(items, lang='zh'){
  if(SUMMARY_MODEL==='none'){
    return items.map(i=>({ ...i, summary: (i.contentSnippet||i.title||'').slice(0, 160) }));
  }

  const prompts = items.map((i,idx)=>`【${idx+1}】${i.title}\n${i.contentSnippet||''}`).join('\n');

  const sys = lang==='zh'
    ? '你是专业的男新闻播音员，语气沉稳、清晰、权威。用中文为每条新闻写 30-60 字摘要，不带主观看法，不夸张，避免标题党，适合口播。'
    : 'You are a professional male news anchor. Summarize each item in 20-30 English words, clear and authoritative, without opinions.';

  if(SUMMARY_MODEL.startsWith('openai')){
    const model = SUMMARY_MODEL.split(':')[1]||'gpt-4o-mini';
    const r = await axios.post('https://api.openai.com/v1/chat/completions',{
      model,
      messages:[{role:'system',content:sys},{role:'user',content:prompts}]
    },{ headers:{ Authorization:`Bearer ${process.env.OPENAI_API_KEY}` }});
    const text = r.data.choices?.[0]?.message?.content||'';
    const lines = text.split(/\n+/).map(s=>s.replace(/^\D*?\d+\D*/,'').trim());
    return items.map((it,idx)=>({...it, summary: lines[idx]||it.contentSnippet||''}));
  }

  if(SUMMARY_MODEL.startsWith('deepseek')){
    const tag = (SUMMARY_MODEL.split(':')[1]||'r1');
    const model = mapDeepseekModel(tag);
    const r = await axios.post('https://api.deepseek.com/chat/completions',{
      model,
      messages:[{role:'system',content:sys},{role:'user',content:prompts}]
    },{ headers:{ Authorization:`Bearer ${process.env.DEEPSEEK_API_KEY}` }});
    const text = r.data.choices?.[0]?.message?.content||'';
    const lines = text.split(/\n+/).map(s=>s.replace(/^\D*?\d+\D*/,'').trim());
    return items.map((it,idx)=>({...it, summary: lines[idx]||it.contentSnippet||''}));
  }

  return items;
}

module.exports = { summarizeList };
