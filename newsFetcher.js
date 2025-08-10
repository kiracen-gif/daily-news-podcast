const Parser = require('rss-parser');
const parser = new Parser({ timeout: 15000 });

const SOURCES = {
  international: [
    'https://feeds.bbci.co.uk/news/world/rss.xml',
    'https://www.reuters.com/world/rss',
    'http://rss.cnn.com/rss/edition_world.rss',
  ],
  china: [
    'https://www.thepaper.cn/rss_news.jsp?nodeid=25635',
    'https://feeds.caixin.com/feeds/china',
    'https://www.globaltimes.cn/rss/china.xml',
  ],
  business: [
    'https://www.21jingji.com/rss.html',
    'https://feeds.a.dj.com/rss/RSSMarketsMain.xml',
    'https://www.reuters.com/markets/rss',
  ],
  tech: [
    'https://www.36kr.com/feed',
    'https://www.huxiu.com/rss/2.xml',
    'https://www.theverge.com/rss/index.xml',
    'https://www.engadget.com/rss.xml',
  ],
  sports: [
    'https://www.espn.com/espn/rss/news',
    'http://sports.cctv.com/data/rss/',
    'https://feeds.bbci.co.uk/sport/rss.xml?edition=uk',
  ]
};

function dedupe(items){
  const seen = new Set();
  return items.filter(i=>{
    const key = (i.link||'').replace(/\?.*/, '').toLowerCase();
    if(seen.has(key)) return false; seen.add(key); return true;
  });
}

async function fetchCategory(urls, limit=12){
  const all = [];
  for(const url of urls){
    try{
      const feed = await parser.parseURL(url);
      for(const item of feed.items||[]){
        all.push({
          title: item.title,
          link: item.link,
          isoDate: item.isoDate || item.pubDate,
          source: feed.title,
          contentSnippet: item.contentSnippet || '',
        });
      }
    }catch(e){
      console.error('RSS error', url, e.message);
    }
  }
  const sorted = all.sort((a,b)=>new Date(b.isoDate||0)-new Date(a.isoDate||0));
  return dedupe(sorted).slice(0, limit);
}

async function fetchAll(){
  const result = {};
  for(const [cat, urls] of Object.entries(SOURCES)){
    result[cat] = await fetchCategory(urls);
  }
  return result;
}

module.exports = { fetchAll };
