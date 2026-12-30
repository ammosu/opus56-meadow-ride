import * as T from 'three';

// 河濱的小白鷺：黑喙、黑腿、黃趾。零件編號與動作沿用共用的頂點著色器：
// 0 身體、1 腿、5 頸與頭、6／7 左右翅。頭朝 -z，腳底在 y=0、z=.03。
const white=[.80,.79,.74],soft=[.69,.69,.66],black=[.034,.033,.035],yellow=[.66,.47,.07];

// far 給十公尺外的鳥使用：輪廓與動作相同，省去眼睛、飾羽和趾的面數。
function build(far=false){
  const p=[],n=[],c=[],k=[],index=[],X=new T.Vector3(1,0,0);
  // 沿中心線放樣。半徑分左右與上下，兩端收成一點。
  const tube=(points,radii,sides,tint,id,smooth=0,fine=false)=>{
    if(far){
      if(fine)return;
      sides=Math.max(3,Math.round(sides*.5));smooth=Math.ceil(smooth*.5);
    }
    let path=points.map(q=>new T.Vector3(...q)),size=radii.map(r=>Array.isArray(r)?r:[r,r]);
    if(smooth){
      const curve=new T.CatmullRomCurve3(path),last=radii.length-1;
      path=[];const from=size;size=[];
      for(let i=0;i<=smooth;i++){
        const t=i/smooth*last,j=Math.min(last-1,Math.floor(t)),f=t-j;
        path.push(curve.getPoint(i/smooth));
        size.push([0,1].map(a=>from[j][a]+(from[j+1][a]-from[j][a])*f));
      }
    }
    const o=p.length/3,m=path.length;
    path.forEach((q,i)=>{
      const t=path[Math.min(m-1,i+1)].clone().sub(path[Math.max(0,i-1)]).normalize();
      const side=X.clone().addScaledVector(t,-t.x).normalize(),up=t.clone().cross(side);
      for(let j=0;j<sides;j++){
        const a=j/sides*Math.PI*2,x=Math.cos(a),y=Math.sin(a),[rx,ry]=size[i];
        const v=q.clone().addScaledVector(side,x*rx).addScaledVector(up,y*ry);
        const w=side.clone().multiplyScalar(x/Math.max(rx,.001)).addScaledVector(up,y/Math.max(ry,.001)).normalize();
        p.push(v.x,v.y,v.z);n.push(w.x,w.y,w.z);k.push(id);
        c.push(...(typeof tint==='function'?tint(i/(m-1),x,y):tint));
        if(i){
          const b=o+i*sides+j,d=o+i*sides+(j+1)%sides;
          index.push(b-sides,d-sides,b,b,d-sides,d);
        }
      }
    });
    // 兩端以扇形封口。
    for(const [ring,flip] of [[0,true],[m-1,false]])for(let j=1;j<sides-1;j++){
      const a=o+ring*sides;
      index.push(a,...(flip?[a+j+1,a+j]:[a+j,a+j+1]));
    }
  };
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

  tube([[0,.578,-.172],[0,.562,-.137],[0,.54,-.07],[0,.507,.02],[0,.47,.11],[0,.438,.19],[0,.411,.265],[0,.392,.325]],
    [.01,[.042,.049],[.065,.076],[.071,.081],[.058,.062],[.037,.032],[.026,.012],[.012,.003]],14,
    (t,x,y)=>mix(white,soft,Math.max(0,.5-.5*y)*.7),0,15);
  // 收攏的翼貼在體側，末端越過尾羽根部。深淺交替成幾列覆羽。
  for(const s of [-1,1])tube([[s*.045,.55,-.1],[s*.056,.532,-.03],[s*.056,.503,.06],[s*.044,.468,.155],[s*.026,.432,.24],[s*.01,.407,.3]],
    [.006,[.018,.044],[.02,.057],[.017,.047],[.011,.026],[.003,.004]],9,
    t=>mix(white,soft,t>.3?.3+.7*Math.max(0,Math.sin(t*34)):.25),0,14);
  // 背上的蓑羽散在尾端兩側。
  for(let i=-2;i<=2;i++)tube([[i*.014,.572,-.03],[i*.019,.522,.13],[i*.027,.455,.27],[i*.037,.418+.006*Math.abs(i),.372]],
    [.004,.0065,.004,.0008],3,white,0,5,true);

  // 頸部從胸前先向前鼓，再向後收，最後接上頭。
  tube([[0,.538,-.105],[0,.582,-.172],[0,.638,-.203],[0,.698,-.189],[0,.753,-.16],[0,.808,-.147],[0,.858,-.158],[0,.892,-.19]],
    [[.044,.05],[.036,.041],[.028,.032],[.0225,.025],[.019,.021],[.0172,.019],[.017,.018],[.0165,.019]],10,white,5,18);
  tube([[0,.884,-.17],[0,.896,-.188],[0,.905,-.214],[0,.905,-.24],[0,.9,-.262],[0,.897,-.275]],
    [.005,[.0165,.018],[.0205,.0215],[.019,.0195],[.0125,.0135],[.008,.009]],10,(t,x,y)=>t>.88?[.36,.36,.16]:white,5,9);
  tube([[0,.898,-.266],[0,.894,-.31],[0,.888,-.352],[0,.881,-.392]],[[.0078,.0095],[.0052,.0066],[.0034,.0042],.0008],7,black,5);
  for(const s of [-1,1]){
    tube([[s*.0135,.9085,-.2445],[s*.0195,.909,-.2455],[s*.0205,.909,-.2455]],[.0062,.0055,.003],7,[.75,.56,.12],5,0,true);
    tube([[s*.0195,.909,-.246],[s*.0215,.909,-.246]],[.0032,.0024],6,[.008,.008,.008],5,0,true);
    // 繁殖期枕後垂下兩根細長飾羽。
    tube([[s*.004,.905,-.19],[s*.007,.888,-.15],[s*.011,.85,-.118],[s*.014,.806,-.103]],[.003,.0027,.002,.0006],3,white,5,0,true);
    tube([[s*.012,.585,-.2],[s*.016,.535,-.196],[s*.018,.478,-.165]],[.006,.0045,.0008],3,white,0,0,true);

    const x=s*.029;
    tube([[x,.47,.035],[x,.42,.046],[x,.365,.054]],[.024,.0165,.0072],7,white,1);
    tube([[x,.385,.052],[x,.25,.067],[x,.236,.068],[x,.222,.067],[x,.012,.031]],[.0062,.0058,.0088,.006,.0052],6,black,1);
    // 三趾向前、一趾向後，末端略垂，能扣住圓形扶手。
    for(const [a,len] of [[-.5,.058],[0,.068],[.5,.058],[Math.PI,.04]]){
      const dx=Math.sin(a)*len,dz=-Math.cos(a)*len;
      tube([[x,.014,.031],[x+dx*.55,.008,.031+dz*.55],[x+dx,-.006,.031+dz]],[.0062,.0048,.002],5,yellow,1,0,true);
    }
  }

  // 展開的翼。翼面略拱，外側飛羽一根根分開。收翼時著色器把整片壓成一條線。
  for(const [id,s] of [[6,-1],[7,1]]){
    const put=(x,y,z,tint)=>{p.push(s*(.05+x),y,z);n.push(0,1,0);c.push(...tint);k.push(id);return p.length/3-1};
    const count=7;
    let before;
    for(let i=0;i<=count;i++){
      const t=i/count,x=.46*t,front=-.1-.045*Math.sin(t*2.5),back=.135+.012*Math.sin(i*2.6)-.02*t;
      const row=[put(x,.556,front,white),put(x,.566,front+.065,white),put(x,.551,back,soft)];
      if(before)for(let j=0;j<2;j++)index.push(before[j],before[j+1],row[j],row[j],before[j+1],row[j+1]);
      before=row;
    }
    for(let i=0;i<6;i++){
      const t=i/5,a=1.38-1.02*t,len=.19+.035*Math.sin(t*3.1),x=.4+.062*t,z=.062-.17*t;
      const dx=Math.cos(a),dz=Math.sin(a),w=.021;
      const q=[put(x-dz*w,.557,z+dx*w,white),put(x+dz*w,.557,z-dx*w,white),
        put(x+dx*len*.72-dz*w,.556,z+dz*len*.72+dx*w,soft),put(x+dx*len*.72+dz*w,.556,z+dz*len*.72-dx*w,soft),
        put(x+dx*len,.553,z+dz*len,soft)];
      index.push(q[0],q[2],q[1],q[1],q[2],q[3],q[2],q[4],q[3]);
    }
  }
  return {p,n,c,k,index};
}
const models=[build(),build(true)];

export function littleEgret(count,far=false){
  const model=models[+far];
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(model.p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(model.n,3));
  g.setAttribute('color',new T.Float32BufferAttribute(model.c,3));
  g.setAttribute('aP',new T.Float32BufferAttribute(model.k,1));
  g.setIndex(model.index);
  for(const name of ['iA','iB'])
    g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage));
  g.instanceCount=count;
  return g;
}

// 保留共用批次的材質與陰影，只換上這一份幾何。
export function dressEgrets(meshes,count,far=false){
  const g=littleEgret(count,far);
  for(const m of new Set(meshes.map(m=>m.geometry)))m.dispose();
  for(const m of meshes)m.geometry=g;
  return meshes;
}
