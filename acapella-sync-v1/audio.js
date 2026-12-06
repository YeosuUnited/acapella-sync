// Schedule against the estimated output-device clock, not a JavaScript timeout.
export class AudioEngine{
  constructor(){this.ctx=null;this.gain=null;this.source=null;this.manual=0;this.volume=.8;this.test=null;}
  async unlock(){if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('이 브라우저는 Web Audio를 지원하지 않습니다.');this.ctx=new C({latencyHint:'interactive'});this.gain=this.ctx.createGain();this.gain.gain.value=this.volume;this.gain.connect(this.ctx.destination);}if(this.ctx.state!=='running')await this.ctx.resume();if(this.ctx.state!=='running')throw Error('오디오가 활성화되지 않았습니다. 다시 눌러 주세요.');}
  async decode(bytes){if(!this.ctx)throw Error('오디오를 먼저 활성화해 주세요.');return this.ctx.decodeAudioData(bytes);}
  setVolume(v){this.volume=v;if(this.gain)this.gain.gain.setTargetAtTime(v,this.ctx.currentTime,.015);}
  latency(){if(!this.ctx)return 0;return (Number(this.ctx.baseLatency)||0)+(Number(this.ctx.outputLatency)||0);}
  outputTime(targetPerf){const c=this.ctx;try{const t=c.getOutputTimestamp?.();if(t&&t.performanceTime>0&&Number.isFinite(t.contextTime)&&Math.abs(performance.now()-t.performanceTime)<1000)return t.contextTime+(targetPerf-t.performanceTime)/1000;}catch{}return c.currentTime+(targetPerf-performance.now())/1000-this.latency();}
  stop(when){const s=this.source;if(!s)return;try{s.stop(when===undefined?0:Math.max(this.ctx.currentTime,when));}catch{}if(when===undefined)this.source=null;}
  play(buffer,command,serverNow){if(!buffer||this.ctx?.state!=='running')return false;const c=this.ctx;const target=performance.now()+command.at-serverNow+this.manual;let when=this.outputTime(target);let offset=Number(command.position)||0;const earliest=c.currentTime+.025;if(when<earliest){offset+=earliest-when;when=earliest;}if(offset>=buffer.duration){this.stop();return false;}this.stop();const s=c.createBufferSource();s.buffer=buffer;s.connect(this.gain);s.onended=()=>{if(this.source===s)this.source=null;try{s.disconnect();}catch{}};s.start(when,offset);this.source=s;return true;}
  pauseAt(at,serverNow){if(!this.ctx)return;const when=this.outputTime(performance.now()+at-serverNow+this.manual);this.stop(when);}
  clicks(){if(this.test)return this.test;const c=this.ctx,n=c.sampleRate,b=c.createBuffer(1,n*12,n),d=b.getChannelData(0);for(let beat=0;beat<12;beat++){for(let i=0;i<Math.floor(n*.045);i++){const t=i/n;d[beat*n+i]=.45*Math.sin(2*Math.PI*1300*t)*Math.exp(-t*115);}}this.test=b;return b;}
}
