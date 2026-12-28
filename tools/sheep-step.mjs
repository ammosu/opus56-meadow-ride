import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {sheepVertex,strideLength} from '../src/world/sheep.js';
import {smooth} from '../src/core/noise.js';

const n=160;
const samples=[.55,1.1,2.4,5.4,7].map(pace=>{
  const trot=smooth(.78,1.85,pace),run=smooth(2.6,5.4,pace);
  const stride=strideLength(pace);
  const hz=pace/stride;
  return {pace,trot,run,stride,hz};
});
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
try{
  const p=await browser.newPage();
  // 直接從遊戲的頂點著色器讀回一整個步態週期的四隻蹄，不以螢幕像素估距。
  const traces=await p.evaluate(({shader,samples,n})=>{
    const gl=document.createElement('canvas').getContext('webgl2');
    const program=gl.createProgram();
    function compile(type,source){
      const s=gl.createShader(type);
      gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+source);
      gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);
    }
    compile(gl.VERTEX_SHADER,'in vec3 position,normal;uniform mat4 viewMatrix,projectionMatrix;uniform float uTime;'+shader);
    compile(gl.FRAGMENT_SHADER,'out vec4 c;void main(){c=vec4(1.);}');
    gl.transformFeedbackVaryings(program,['vW'],gl.INTERLEAVED_ATTRIBS);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const data=[];
    for(const {pace,trot,run,stride,hz} of samples)for(let i=0;i<=n;i++){
      const ph=2*Math.PI*i/n;
      for(let j=0;j<4;j++){
        const x=j%2?.112:-.112,z=j<2?-.27:.29;
        data.push(x,0,z,j+1,0,0,-pace*i/n/hz,0,ph,0,stride,1,0,.37,trot,run);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    let offset=0;
    for(const [key,count] of Object.entries({position:3,aP:1,iA:4,iB:4,iHead:4})){
      const a=gl.getAttribLocation(program,key);
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a,count,gl.FLOAT,false,64,offset*4);
      offset+=count;
    }
    // 以 24% 的斜坡檢查踏點，前後腳高度分別採樣於 -0.27、0.29 公尺。
    gl.vertexAttrib4f(gl.getAttribLocation(program,'iSlope'),-.0648,-.0648,.0696,.0696);
    const result=new Float32Array(data.length/16*3);
    const tf=gl.createBuffer();
    gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,tf);
    gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,result.byteLength,gl.STREAM_READ);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,tf);
    gl.enable(gl.RASTERIZER_DISCARD);
    gl.beginTransformFeedback(gl.POINTS);
    gl.drawArrays(gl.POINTS,0,result.length/3);
    gl.endTransformFeedback();
    gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,result);
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL');
    return [...result];
  },{shader:sheepVertex,samples,n});
  let worst=0;
  for(const [k,{pace}] of samples.entries()){
    const peaks=[],contacts=[];
    let slip=0;
    for(let leg=0;leg<4;leg++){
      let high=0,peak=0,contact=0,start;
      for(let i=0;i<=n;i++){
        const a=(k*(n+1)+i)*12+leg*3;
        const z=traces[a+2],y=traces[a+1]-.24*(z+samples[k].stride*i/n);
        assert(y>=-1e-6&&Number.isFinite(z),String(y));
        if(y>high){high=y;peak=i}
        if(y<.0001){
          contact++;
          start??=z;
          slip=Math.max(slip,Math.abs(z-start));
        }else start=undefined;
      }
      peaks.push(peak);contacts.push(contact);
    }
    console.log({pace,peaks,contacts,slipMm:Math.round(slip*1000)});
    assert(contacts.every(k=>k>n*.25&&k<n*.69));
    worst=Math.max(worst,slip);
    if(pace===.55)assert.equal(new Set(peaks).size,4);
    if(pace===2.4)assert.equal(new Set(peaks).size,2);
  }
  assert(worst<.001);
}finally{await browser.close()}
