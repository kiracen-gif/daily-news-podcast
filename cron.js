require('dotenv').config({ path: __dirname + '/env.example', override: false });
const cron = require('node-cron');
const axios = require('axios');
const moment = require('moment-timezone');

const TZ = process.env.TIMEZONE || 'Asia/Shanghai';

cron.schedule('* * * * *', async ()=>{
  const now = moment().tz(TZ);
  if(now.hour()===8 && now.minute()===0){
    try{
      await axios.post(`http://localhost:${process.env.PORT||8787}/api/admin/push-now`, {}, {
        headers:{ 'x-admin-token': process.env.ADMIN_TOKEN }
      });
      console.log(`[push] sent @ ${now.format()}`);
    }catch(e){
      console.error('push error', e.message);
    }
  }
},{ timezone: TZ });
