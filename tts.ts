export async function playQueue(texts: string[], onStart?:()=>void, onDone?:()=>void){
  const synth = window.speechSynthesis;
  if(!synth) throw new Error('TTS not supported');
  onStart && onStart();
  for(const t of texts){
    await speak(t);
  }
  onDone && onDone();
}

function speak(text:string){
  return new Promise<void>((resolve)=>{
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 1.0;
    u.onend = ()=>resolve();
    speechSynthesis.speak(u);
  });
}
