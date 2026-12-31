import { tr } from '../../locale.js';
// 送貨簿上的地圖。只在翻開一頁時用地形高度畫等高線，山頂朝左，石桌朝右。
const W = 440, H = 184, margin = 16;
const round = n => Math.round(n*10)/10;
const svg = (parent, tag, attrs = {}) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);
  parent.append(e);
  return e;
};

function projection(T, points) {
  const [x,z] = T[0], last = T.at(-1);
  const theta = Math.atan2(last[1]-z,last[0]-x), c = Math.cos(theta), s = Math.sin(theta);
  let xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
  for (const [a,b] of [...T,...points]) {
    const X = c*(a-x)+s*(b-z), Y = c*(b-z)-s*(a-x);
    xmin = Math.min(xmin,X); xmax = Math.max(xmax,X);
    ymin = Math.min(ymin,Y); ymax = Math.max(ymax,Y);
  }
  const k = Math.min((W-2*margin)/(xmax-xmin),(H-2*margin)/(ymax-ymin));
  const cx = (W-k*(xmax+xmin))/2, cy = (H-k*(ymax+ymin))/2;
  return {
    to(a,b) { return [round(cx+k*(c*(a-x)+s*(b-z))),round(cy+k*(c*(b-z)-s*(a-x)))]; },
    from(X,Y) { return [x+(c*(X-cx)-s*(Y-cy))/k,z+(s*(X-cx)+c*(Y-cy))/k]; }
  };
}

// 每四十公尺一條，沿格子四邊找同高度的兩點。
function contours(terrain, view) {
  const step = 6, elevations = [];
  let path = '';
  for (let j = 0; j <= Math.ceil(H/step); j++) {
    const row = [];
    for (let i = 0; i <= Math.ceil(W/step); i++) {
      const x = i*step, y = j*step;
      const h = row[i] = terrain.height(...view.from(x,y));
      if (!i || !j) continue;
      const a = elevations[i-1], b = elevations[i], d = row[i-1];
      for (let y0 = Math.ceil(Math.min(a,b,h,d)/40)*40; y0 < Math.max(a,b,h,d); y0 += 40) {
        let start = true;
        const point = (u,v) => {
          path += (start ? 'M' : 'L') + round(u) + ' ' + round(v);
          start = !start;
        };
        if ((a>y0) !== (b>y0)) point(x-step*(b-y0)/(b-a),y-step);
        if ((b>y0) !== (h>y0)) point(x,y-step*(h-y0)/(h-b));
        if ((h>y0) !== (d>y0)) point(x-step*(h-y0)/(h-d),y);
        if ((d>y0) !== (a>y0)) point(x-step,y-step*(d-y0)/(d-a));
      }
    }
    elevations.splice(0,row.length,...row);
  }
  return path;
}

function routeLine(points,view,canSkip) {
  let path = '';
  for (const [x,z,,gap] of points)
    path += (!path || canSkip && gap ? 'M' : 'L') + view.to(x,z).join(' ');
  return path;
}

export function routeMap(parent, terrain, route, trace, select, stops=[]) {
  const T = terrain.routes[route];
  const points = trace?.path || [];
  const view = projection(T,points);
  const m = svg(parent,'svg',{class:'ex-route',viewBox:'0 0 '+W+' '+H,role:'img',
    'aria-label':points.length ? tr("山頂到谷底，實線是車痕，虛線是草徑") : tr("下山草徑")});
  svg(m,'path',{d:contours(terrain,view),class:'ex-contours'});
  svg(m,'path',{d:routeLine(T,view,false),class:'ex-trail'});
  if (points.length) {
    svg(m,'path',{d:routeLine(points,view,true),class:'ex-trace'});
  }
  const [x0,y0] = view.to(...T[0]), [x1,y1] = view.to(...T.at(-1));
  svg(m,'path',{class:'ex-end',d:'M'+x0+' '+y0+'m-7 5 7-12 7 12Z'});
  svg(m,'path',{class:'ex-end',d:'M'+x1+' '+y1+'v-14l11 4-11 4'});
  svg(m,'circle',{cx:x1,cy:y1,r:4,class:'ex-end'});
  for (const [n,stop] of stops.entries()) {
    const [x,y] = view.to(...T[stop.at]), dy = y<40 ? 24 : -24;
    const pin = svg(m,'g',{class:'ex-pin '+stop.status,transform:'translate('+x+' '+y+')'});
    svg(pin,'path',{d:'M0 0V'+dy});
    svg(pin,'circle',{cy:dy,r:11});
    svg(pin,'text',{x:0,y:dy+5,'text-anchor':'middle'}).textContent=n+1;
  }
  const marks = (trace?.marks || []).filter(a=>a.onRoad).map(a=>{
    const [x,y] = view.to(a.x,a.z);
    const group = svg(m,'g',{transform:'translate('+x+' '+y+')',class:'ex-dot'});
    svg(group,'circle',{r:5});
    svg(group,'path',{d:'M-2 -2L2 2M-2 2L2 -2'});
    return {a,x,y,group};
  });
  if (marks.length) m.onclick = e => {
    const local = new DOMPoint(e.clientX,e.clientY).matrixTransform(m.getScreenCTM().inverse());
    let distance = 24, chosen;
    for (const a of marks) {
      const d = Math.hypot(a.x-local.x,a.y-local.y);
      if (d < distance) { distance = d; chosen = a; }
    }
    if (chosen) select(chosen.a);
  };
  return a => {
    for (const mark of marks) {
      mark.group.classList.toggle('at',mark.a === a);
      if (mark.a === a) m.append(mark.group);
    }
  };
}
