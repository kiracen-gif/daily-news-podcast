require('dotenv').config({ path: __dirname + '/env.example', override: false });
const express = require('express');
const cors = require('cors');
const body = require('body-parser');
const webpush = require('web-push');
const { fetchAll } = require('./newsFetcher');
const { summarizeList } = require('./summarize');
const db = require('./db');

const app = express();
app.use(cors());
app.use(body.json());

webpush.setVapidDetails('mailto:admin@example.com', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);

app.get('/api/vapid', (req,res)=>{
  res.json({ publicKey: process.env.VAPID_PUBLIC_KEY });
});

app.post('/api/subscribe', (req,res)=>{
  const sub = req.body;
  db.addSubscription(sub);
  res.json({ ok: true });
});

app.get('/api/news', async (req,res)=>{
  const lang = (req.query.lang||'zh').toLowerCase();
  const data = await fetchAll();
  for(const k of Object.keys(data)){
    data[k] = await summarizeList(data[k], lang);
  }
  res.json({ data });
});

app.post('/api/admin/push-now', async (req,res)=>{
  if(req.headers['x-admin-token'] !== process.env.ADMIN_TOKEN) return res.status(401).json({error:'unauthorized'});

  const payload = JSON.stringify({
    title: process.env.PUSH_TITLE || '早报来了',
    body: '点开收听今天的要闻播报',
    url: '/'
  });

  const subs = db.allSubscriptions();
  let ok=0, fail=0;
  await Promise.all(subs.map(async s=>{
    try{
      await webpush.sendNotification({ endpoint:s.endpoint, keys:{ p256dh:s.p256dh, auth:s.auth }}, payload);
      ok++;
    }catch(e){
      fail++; if(e.statusCode===410) db.remove(s.endpoint);
    }
  }));
  res.json({ ok, fail });
});

const port = process.env.PORT || 8787;
app.listen(port, ()=>console.log('API on '+port));
