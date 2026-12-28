import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {finiteGLSL} from '../src/render/finite.js';
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
try{
  const p=await b.newPage();
  const result=await p.evaluate(code=>{
    const canvas=document.createElement('canvas');
    canvas.width=8;canvas.height=1;
    const gl=canvas.getContext('webgl2');
    const program=gl.createProgram();
    const shader=(type,src)=>{
      const s=gl.createShader(type);
      gl.shaderSource(s,'#version 300 es\n'+src);
      gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);
    };
    shader(gl.VERTEX_SHADER,`void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`);
    shader(gl.FRAGMENT_SHADER,`precision highp float;
      precision highp int;
      uniform sampler2D source;
      out vec4 pixel;
      ${code}
      void main(){
        vec4 val=texelFetch(source,ivec2(gl_FragCoord.xy),0);
        pixel=vec4(float(invalidPixel(val.rgb)),float(invalidPixel(val)),float(any(isnan(val))||any(isinf(val))),1.);
      }`);
    gl.linkProgram(program);
    const log=gl.getProgramInfoLog(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(log);
    gl.useProgram(program);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    const data=new Float32Array([0,-0,0,1,1e30,-1e30,4,1,0,Infinity,0,0,-Infinity,0,0,1,
      0,0,NaN,1,0,0,0,NaN,0,0,0,-Infinity,1,-1,.001,.002]);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,8,1,0,gl.RGBA,gl.FLOAT,data);
    gl.drawArrays(gl.TRIANGLES,0,3);
    const bytes=new Uint8Array(32);
    gl.readPixels(0,0,8,1,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    return [0,1,2].map(k=>Array.from(bytes.filter((_,j)=>j%4===k),v=>v/255).join(''));
  },finiteGLSL);
  console.log('RGB / RGBA / 原判定',result);
  assert.deepEqual(result.slice(0,2),['00111000','00111110']);
}finally{await b.close()}
