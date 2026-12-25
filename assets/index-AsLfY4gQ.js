(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var To=1e3,Ec=1001,el=1002,dl=1003,i=1004,a=1005,o=1006,s=1007,c=1008,l=1009,u=1010,d=1011,f=1012,p=1013,m=1014,h=1015,g=1016,_=1017,v=1018,y=1020,b=35902,x=35899,S=1021,C=1022,w=1023,T=1026,E=1027,D=1028,O=1029,k=1030,A=1031,j=1033,ee=33776,M=33777,N=33778,te=33779,ne=35840,P=35841,F=35842,re=35843,ie=36196,I=37492,L=37496,ae=37488,oe=37489,se=37490,ce=37491,le=37808,ue=37809,de=37810,fe=37811,pe=37812,me=37813,he=37814,ge=37815,_e=37816,ve=37817,ye=37818,be=37819,xe=37820,Se=37821,Ce=36492,we=36494,Te=36495,Ee=36283,et=36284,tt=36285,nt=36286,rt=2300,it=2301,at=2302,ot=2303,R=2400,st=2401,ct=2402,lt=3200,ut=`srgb`,z=`srgb-linear`,dt=`linear`,ft=`srgb`,pt=7680,mt=35044,ht=35048,gt=`300 es`,_t=2e3;function vt(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var yt={};function bt(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function xt(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function St(...e){e=xt(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function Ct(...e){e=xt(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function wt(...e){let t=e.join(` `);t in yt||(yt[t]=!0,St(...e))}var Tt={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},Et=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},en=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),tn=Math.PI/180,nn=180/Math.PI;function rn(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(en[e&255]+en[e>>8&255]+en[e>>16&255]+en[e>>24&255]+`-`+en[t&255]+en[t>>8&255]+`-`+en[t>>16&15|64]+en[t>>24&255]+`-`+en[n&63|128]+en[n>>8&255]+`-`+en[n>>16&255]+en[n>>24&255]+en[r&255]+en[r>>8&255]+en[r>>16&255]+en[r>>24&255]).toLowerCase()}function an(e,t,n){return Math.max(t,Math.min(n,e))}function on(e,t,n){return(1-n)*e+n*t}function sn(e){return 2**Math.floor(Math.log2(e))}function cn(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}var B=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=an(this.x,e.x,t.x),this.y=an(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=an(this.x,e,t),this.y=an(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(an(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(an(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ln=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:St(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(an(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(dn.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(dn.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=an(this.x,e.x,t.x),this.y=an(this.y,e.y,t.y),this.z=an(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=an(this.x,e,t),this.y=an(this.y,e,t),this.z=an(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(an(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return un.copy(this).projectOnVector(e),this.sub(un)}reflect(e){return this.sub(un.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(an(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},un=new V,dn=new ln,fn=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return wt(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(pn.makeScale(e,t)),this}rotate(e){return wt(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(pn.makeRotation(-e)),this}translate(e,t){return wt(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(pn.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},pn=new fn,mn=new fn().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),hn=new fn().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),gn=function(){let e={enabled:!0,workingColorSpace:z,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=_n(e.r),e.g=_n(e.g),e.b=_n(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=vn(e.r),e.g=vn(e.g),e.b=vn(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?dt:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[z]:{primaries:t,whitePoint:r,transfer:dt,toXYZ:mn,fromXYZ:hn,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:ut},outputColorSpaceConfig:{drawingBufferColorSpace:ut}},[ut]:{primaries:t,whitePoint:r,transfer:ft,toXYZ:mn,fromXYZ:hn,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:ut}}}),e}();function _n(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function vn(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var yn,bn=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{yn===void 0&&(yn=vt(`canvas`)),yn.width=e.width,yn.height=e.height;let t=yn.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=yn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=vt(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=_n(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(_n(t[e]/255)*255):t[e]=_n(t[e]);return{data:t,width:e.width,height:e.height}}return St(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},xn=0,Sn=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xn++}),this.uuid=rn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Cn(r[t].image)):e.push(Cn(r[t]))}else e=Cn(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Cn(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?bn.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(St(`Texture: Unable to serialize Texture.`),{})}var wn=0,Tn=new V,En=class e extends Et{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=Ec,i=Ec,a=o,s=c,u=w,d=l,f=e.DEFAULT_ANISOTROPY,p=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wn++}),this.uuid=rn(),this.name=``,this.source=new Sn(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=s,this.anisotropy=f,this.format=u,this.internalFormat=null,this.type=d,this.offset=new B(0,0),this.repeat=new B(1,1),this.center=new B(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new fn,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=p,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Tn).x}get height(){return this.source.getSize(Tn).y}get depth(){return this.source.getSize(Tn).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){St(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?St(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case To:e.x-=Math.floor(e.x);break;case Ec:e.x=e.x<0?0:1;break;case el:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case To:e.y-=Math.floor(e.y);break;case Ec:e.y=e.y<0?0:1;break;case el:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};En.DEFAULT_IMAGE=null,En.DEFAULT_MAPPING=300,En.DEFAULT_ANISOTROPY=1;var er=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=an(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=an(this.x,e.x,t.x),this.y=an(this.y,e.y,t.y),this.z=an(this.z,e.z,t.z),this.w=an(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=an(this.x,e,t),this.y=an(this.y,e,t),this.z=an(this.z,e,t),this.w=an(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(an(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},tr=class extends Et{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:o,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new er(0,0,e,t),this.scissorTest=!1,this.viewport=new er(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new En({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:o,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Sn(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},nr=class extends tr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},rr=class extends En{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=dl,this.minFilter=dl,this.wrapR=Ec,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},ir=class extends En{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=dl,this.minFilter=dl,this.wrapR=Ec,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},ar=class extends nr{constructor(e=1,t=1,n=1,r={}){super(e,t,r),this.isWebGL3DRenderTarget=!0,this.depth=n,this.texture=new ir(null,e,t,n),this._setTextureOptions(r),this.texture.isRenderTargetTexture=!0}},H=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/or.setFromMatrixColumn(e,0).length(),i=1/or.setFromMatrixColumn(e,1).length(),a=1/or.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(cr,e,lr)}lookAt(e,t,n){let r=this.elements;return fr.subVectors(e,t),fr.lengthSq()===0&&(fr.z=1),fr.normalize(),ur.crossVectors(n,fr),ur.lengthSq()===0&&(Math.abs(n.z)===1?fr.x+=1e-4:fr.z+=1e-4,fr.normalize(),ur.crossVectors(n,fr)),ur.normalize(),dr.crossVectors(fr,ur),r[0]=ur.x,r[4]=dr.x,r[8]=fr.x,r[1]=ur.y,r[5]=dr.y,r[9]=fr.y,r[2]=ur.z,r[6]=dr.z,r[10]=fr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],N=r[7],te=r[11],ne=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*N,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*ee+c*ne,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*N,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*ee+f*ne,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*N,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*ee+g*ne,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*N,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*ee+b*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=or.set(r[0],r[1],r[2]).length(),o=or.set(r[4],r[5],r[6]).length(),s=or.set(r[8],r[9],r[10]).length();i<0&&(a=-a),sr.copy(this);let c=1/a,l=1/o,u=1/s;return sr.elements[0]*=c,sr.elements[1]*=c,sr.elements[2]*=c,sr.elements[4]*=l,sr.elements[5]*=l,sr.elements[6]*=l,sr.elements[8]*=u,sr.elements[9]*=u,sr.elements[10]*=u,t.setFromRotationMatrix(sr),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=_t,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=_t,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},or=new V,sr=new H,cr=new V(0,0,0),lr=new V(1,1,1),ur=new V,dr=new V,fr=new V,pr=new H,mr=new ln,hr=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(an(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-an(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(an(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-an(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(an(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-an(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:St(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return pr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(pr,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return mr.setFromEuler(this),this.setFromQuaternion(mr,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};hr.DEFAULT_ORDER=`XYZ`;var gr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},_r=0,vr=new V,yr=new ln,br=new H,xr=new V,Sr=new V,Cr=new V,wr=new ln,Tr=new V(1,0,0),Er=new V(0,1,0),ei=new V(0,0,1),ti={type:`added`},ni={type:`removed`},ri={type:`childadded`,child:null},ii={type:`childremoved`,child:null},ai=!0,oi=!0,si=class e extends Et{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:_r++}),this.uuid=rn(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new V,n=new hr,r=new ln,i=new V(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new H},normalMatrix:{value:new fn}}),this.matrix=new H,this.matrixWorld=new H,this.matrixAutoUpdate=ai,this.matrixWorldAutoUpdate=oi,this.matrixWorldNeedsUpdate=!1,this.layers=new gr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return yr.setFromAxisAngle(e,t),this.quaternion.multiply(yr),this}rotateOnWorldAxis(e,t){return yr.setFromAxisAngle(e,t),this.quaternion.premultiply(yr),this}rotateX(e){return this.rotateOnAxis(Tr,e)}rotateY(e){return this.rotateOnAxis(Er,e)}rotateZ(e){return this.rotateOnAxis(ei,e)}translateOnAxis(e,t){return vr.copy(e).applyQuaternion(this.quaternion),this.position.add(vr.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Tr,e)}translateY(e){return this.translateOnAxis(Er,e)}translateZ(e){return this.translateOnAxis(ei,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(br.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?xr.copy(e):xr.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Sr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?br.lookAt(Sr,xr,this.up):br.lookAt(xr,Sr,this.up),this.quaternion.setFromRotationMatrix(br),r&&(br.extractRotation(r.matrixWorld),yr.setFromRotationMatrix(br),this.quaternion.premultiply(yr.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?Ct(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ti),ri.child=e,this.dispatchEvent(ri),ri.child=null):Ct(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ni),ii.child=e,this.dispatchEvent(ii),ii.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),br.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),br.multiply(e.parent.matrixWorld)),e.applyMatrix4(br),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ti),ri.child=e,this.dispatchEvent(ri),ri.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Sr,e,Cr),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Sr,wr,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return wt(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ai}static set DEFAULT_MATRIX_AUTO_UPDATE(e){wt(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ai=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return wt(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),oi}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){wt(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),oi=e}};si.DEFAULT_UP=new V(0,1,0);var ci=class extends si{constructor(){super(),this.isGroup=!0,this.type=`Group`}},li={type:`move`},ui=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ci,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ci,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ci,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(li)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ci;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},di={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},fi={h:0,s:0,l:0},pi={h:0,s:0,l:0};function mi(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var hi=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ut){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,gn.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=gn.workingColorSpace){return this.r=e,this.g=t,this.b=n,gn.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=gn.workingColorSpace){if(e=function(e,t){return(e%t+t)%t}(e,1),t=an(t,0,1),n=an(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=mi(i,r,e+1/3),this.g=mi(i,r,e),this.b=mi(i,r,e-1/3)}return gn.colorSpaceToWorking(this,r),this}setStyle(e,t=ut){function n(t){t!==void 0&&parseFloat(t)<1&&St(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:St(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);St(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ut){let n=di[e.toLowerCase()];return n===void 0?St(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_n(e.r),this.g=_n(e.g),this.b=_n(e.b),this}copyLinearToSRGB(e){return this.r=vn(e.r),this.g=vn(e.g),this.b=vn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ut){return gn.workingToColorSpace(gi.copy(this),e),Math.round(an(gi.r*255,0,255))*65536+Math.round(an(gi.g*255,0,255))*256+Math.round(an(gi.b*255,0,255))}getHexString(e=ut){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=gn.workingColorSpace){gn.workingToColorSpace(gi.copy(this),t);let n=gi.r,r=gi.g,i=gi.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=gn.workingColorSpace){return gn.workingToColorSpace(gi.copy(this),t),e.r=gi.r,e.g=gi.g,e.b=gi.b,e}getStyle(e=ut){gn.workingToColorSpace(gi.copy(this),e);let t=gi.r,n=gi.g,r=gi.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(fi),this.setHSL(fi.h+e,fi.s+t,fi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(fi),e.getHSL(pi),fi.s===0&&(fi.h=pi.h),pi.s===0&&(pi.h=fi.h);let n=on(fi.h,pi.h,t),r=on(fi.s,pi.s,t),i=on(fi.l,pi.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},gi=new hi;hi.NAMES=di;var _i=class extends si{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new hr,this.environmentIntensity=1,this.environmentRotation=new hr,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},vi=new V,yi=new V,bi=new V,xi=new V,Si=new V,Ci=new V,wi=new V,Ti=new V,Ei=new V,ea=new V,ta=new er,na=new er,ra=new er,ia=class e{constructor(e=new V,t=new V,n=new V){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),vi.subVectors(e,t),r.cross(vi);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){vi.subVectors(r,t),yi.subVectors(n,t),bi.subVectors(e,t);let a=vi.dot(vi),o=vi.dot(yi),s=vi.dot(bi),c=yi.dot(yi),l=yi.dot(bi),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,xi)!==null&&xi.x>=0&&xi.y>=0&&xi.x+xi.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,xi)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,xi.x),s.addScaledVector(a,xi.y),s.addScaledVector(o,xi.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ta.setScalar(0),na.setScalar(0),ra.setScalar(0),ta.fromBufferAttribute(e,t),na.fromBufferAttribute(e,n),ra.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ta,i.x),a.addScaledVector(na,i.y),a.addScaledVector(ra,i.z),a}static isFrontFacing(e,t,n,r){return vi.subVectors(n,t),yi.subVectors(e,t),vi.cross(yi).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return vi.subVectors(this.c,this.b),yi.subVectors(this.a,this.b),vi.cross(yi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Si.subVectors(r,n),Ci.subVectors(i,n),Ti.subVectors(e,n);let s=Si.dot(Ti),c=Ci.dot(Ti);if(s<=0&&c<=0)return t.copy(n);Ei.subVectors(e,r);let l=Si.dot(Ei),u=Ci.dot(Ei);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Si,a);ea.subVectors(e,i);let f=Si.dot(ea),p=Ci.dot(ea);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Ci,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return wi.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(wi,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Si,a).addScaledVector(Ci,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},aa=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(sa.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(sa.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=sa.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,sa):sa.fromBufferAttribute(r,t),sa.applyMatrix4(e.matrixWorld),this.expandByPoint(sa);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ca.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ca.copy(e.boundingBox)),ca.applyMatrix4(e.matrixWorld),this.union(ca)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,sa),sa.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ha),ga.subVectors(this.max,ha),la.subVectors(e.a,ha),ua.subVectors(e.b,ha),da.subVectors(e.c,ha),!ba(ya,la,ua,da,ga)))return!1;fa.subVectors(ua,la),pa.subVectors(da,ua),ma.subVectors(la,da);let t=[0,-fa.z,fa.y,0,-pa.z,pa.y,0,-ma.z,ma.y,fa.z,0,-fa.x,pa.z,0,-pa.x,ma.z,0,-ma.x,-fa.y,fa.x,0,-pa.y,pa.x,0,-ma.y,ma.x,0];return ba(t,la,ua,da,ga)?(_a.crossVectors(fa,pa),t=[_a.x,_a.y,_a.z],ba(t,la,ua,da,ga)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,sa).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(sa).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(oa[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),oa[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),oa[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),oa[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),oa[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),oa[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),oa[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),oa[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(oa)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},oa=[new V,new V,new V,new V,new V,new V,new V,new V],sa=new V,ca=new aa,la=new V,ua=new V,da=new V,fa=new V,pa=new V,ma=new V,ha=new V,ga=new V,_a=new V,va=new V,ya=[1,0,0,0,1,0,0,0,1];function ba(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){va.fromArray(e,a);let o=i.x*Math.abs(va.x)+i.y*Math.abs(va.y)+i.z*Math.abs(va.z),s=t.dot(va),c=n.dot(va),l=r.dot(va);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var xa=new V,Sa=new B,Ca=0,wa=class extends Et{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ca++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=mt,this.updateRanges=[],this.gpuType=h,this.version=0,this._normalizationScale=e===void 0?void 0:cn(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Sa.fromBufferAttribute(this,t),Sa.applyMatrix3(e),this.setXY(t,Sa.x,Sa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)xa.fromBufferAttribute(this,t),xa.applyMatrix3(e),this.setXYZ(t,xa.x,xa.y,xa.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)xa.fromBufferAttribute(this,t),xa.applyMatrix4(e),this.setXYZ(t,xa.x,xa.y,xa.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)xa.fromBufferAttribute(this,t),xa.applyNormalMatrix(e),this.setXYZ(t,xa.x,xa.y,xa.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)xa.fromBufferAttribute(this,t),xa.transformDirection(e),this.setXYZ(t,xa.x,xa.y,xa.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?function(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=cn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?function(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=cn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}(e,this.array):Math.round(e*t)}},Ta=class extends wa{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Ea=class extends wa{constructor(e,t,n){super(new Uint32Array(e),t,n)}},U=class extends wa{constructor(e,t,n){super(new Float32Array(e),t,n)}},eo=new aa,to=new V,no=new V,ro=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?eo.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;to.subVectors(e,this.center);let t=to.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(to,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(no.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(to.copy(e.center).add(no)),this.expandByPoint(to.copy(e.center).sub(no)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},io=0,ao=new H,oo=new si,so=new V,co=new aa,lo=new aa,uo=new V,fo=new V,po=new V,mo=class e extends Et{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:io++}),this.uuid=rn(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?Ea:Ta)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new fn().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ao.makeRotationFromQuaternion(e),this.applyMatrix4(ao),this}rotateX(e){return ao.makeRotationX(e),this.applyMatrix4(ao),this}rotateY(e){return ao.makeRotationY(e),this.applyMatrix4(ao),this}rotateZ(e){return ao.makeRotationZ(e),this.applyMatrix4(ao),this}translate(e,t,n){return ao.makeTranslation(e,t,n),this.applyMatrix4(ao),this}scale(e,t,n){return ao.makeScale(e,t,n),this.applyMatrix4(ao),this}lookAt(e){return oo.lookAt(e),oo.updateMatrix(),this.applyMatrix4(oo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(so).negate(),this.translate(so.x,so.y,so.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new U(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&St(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new aa);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)Ct(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];co.setFromBufferAttribute(n),this.morphTargetsRelative?(fo.addVectors(this.boundingBox.min,co.min),po.addVectors(this.boundingBox.max,co.max),this.boundingBox.expandByPoint(fo),this.boundingBox.expandByPoint(po)):(this.boundingBox.expandByPoint(co.min),this.boundingBox.expandByPoint(co.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ct(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ro);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)Ct(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new V,1/0);else if(e){let n=this.boundingSphere.center;if(co.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];lo.setFromBufferAttribute(n),this.morphTargetsRelative?(fo.addVectors(co.min,lo.min),po.addVectors(co.max,lo.max),co.expandByPoint(fo),co.expandByPoint(po)):(co.expandByPoint(lo.min),co.expandByPoint(lo.max))}co.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)uo.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(uo));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)uo.fromBufferAttribute(a,t),o&&(so.fromBufferAttribute(e,t),uo.add(so)),r=Math.max(r,n.distanceToSquared(uo))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&Ct(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ct(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new wa(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new V,s[e]=new V;let l=new V,u=new V,d=new V,f=new B,p=new B,m=new B,h=new V,g=new V;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new V,b=new V,x=new V,S=new V;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new wa(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new V,i=new V,a=new V,o=new V,s=new V,c=new V,l=new V,u=new V;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)uo.fromBufferAttribute(e,t),uo.normalize(),e.setXYZ(t,uo.x,uo.y,uo.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new wa(a,r,i)}if(this.index===null)return St(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},ho=new V,go=new V,_o=new fn,vo=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ho.subVectors(n,t).cross(go.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(ho),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||_o.getNormalMatrix(e),r=this.coplanarPoint(ho).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},yo=0,bo=class extends Et{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:yo++}),this.uuid=rn(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new hi(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=pt,this.stencilZFail=pt,this.stencilZPass=pt,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){St(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?St(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new hi().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new vo().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new B().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new B().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},xo=new V,So=new V,Co=new V,wo=new V,e=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,xo)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=xo.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(xo.copy(this.origin).addScaledVector(this.direction,t),xo.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){So.copy(e).add(t).multiplyScalar(.5),Co.copy(t).sub(e).normalize(),wo.copy(this.origin).sub(So);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Co),o=wo.dot(this.direction),s=-wo.dot(Co),c=wo.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(So).addScaledVector(Co,d),f}intersectSphere(e,t){if(e.radius<0)return null;xo.subVectors(e.center,this.origin);let n=xo.dot(this.direction),r=xo.dot(xo)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,xo)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,ee,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,ee=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,ee=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,ee=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,ee=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,ee=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,ee=g)),w===0)return null;let N=S/w,te=C/w,ne=1/w,P=T-N*D,F=E-te*D,re=O-N*A,ie=k-te*A,I=j-N*M,L=ee-te*M,ae=I*ie-L*re,oe=P*L-F*I,se=re*F-ie*P;if(r){if(ae<0||oe<0||se<0)return null}else if((ae<0||oe<0||se<0)&&(ae>0||oe>0||se>0))return null;let ce=ae+oe+se;if(ce===0)return null;let le=ne*(ae*D+oe*A+se*M);return(ce>0?le<0:le>0)?null:this.at(le/ce,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Eo=class extends bo{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new hi(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hr,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},es=new H,ts=new e,ns=new ro,rs=new V,is=new V,as=new V,os=new V,ss=new V,cs=new V,ls=new V,us=new B,ds=new B,fs=new B,ps=new er,ms=new er,hs=new V,gs=new V,_s=class extends si{constructor(e=new mo,t=new Eo){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){ms.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(ps.fromBufferAttribute(a[e],t),o?ms.addScaledVector(ps,r):ms.addScaledVector(ps.sub(n),r))}n.add(ms)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ns.copy(n.boundingSphere),ns.applyMatrix4(i),ts.copy(e.ray).recast(e.near),ns.containsPoint(ts.origin)===!1&&(ts.intersectSphere(ns,rs)===null||ts.origin.distanceToSquared(rs)>(e.far-e.near)**2)||(es.copy(i).invert(),ts.copy(e.ray).applyMatrix4(es),(n.boundingBox===null||ts.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,ts)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=vs(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=vs(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=vs(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=vs(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function vs(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,is),e.getVertexAttribute(`position`,c,as),e.getVertexAttribute(`position`,l,os);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;gs.copy(s),gs.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(gs);return c<n.near||c>n.far?null:{distance:c,point:gs.clone(),object:e}}(e,t,n,r,is,as,os,hs);if(u){let t=new V;ia.getBarycoord(hs,is,as,os,t),i&&(e.getVertexAttribute(`uv`,s,us),e.getVertexAttribute(`uv`,c,ds),e.getVertexAttribute(`uv`,l,fs),u.uv=new B().addScaledVector(us,t.x).addScaledVector(ds,t.y).addScaledVector(fs,t.z)),a&&(e.getVertexAttribute(`uv1`,s,us),e.getVertexAttribute(`uv1`,c,ds),e.getVertexAttribute(`uv1`,l,fs),u.uv1=new B().addScaledVector(us,t.x).addScaledVector(ds,t.y).addScaledVector(fs,t.z)),o&&(e.getVertexAttribute(`normal`,s,ss),e.getVertexAttribute(`normal`,c,cs),e.getVertexAttribute(`normal`,l,ls),u.normal=new V().addScaledVector(ss,t.x).addScaledVector(cs,t.y).addScaledVector(ls,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new V,materialIndex:0};ia.getNormal(is,as,os,n.normal),u.face=n,u.barycoord=t}return u}var ys=class extends En{constructor(e=null,t=1,n=1,r,i,a,o,s,c=dl,l=dl,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},bs=class extends wa{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},xs=new H,Ss=new H,Cs=[],ws=new aa,Ts=new H,Es=new _s,ec=new ro,tc=class extends _s{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new bs(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Ts)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new aa),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,xs),ws.copy(e.boundingBox).applyMatrix4(xs),this.boundingBox.union(ws)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ro),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,xs),ec.copy(e.boundingSphere).applyMatrix4(xs),this.boundingSphere.union(ec)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Es.geometry=this.geometry,Es.material=this.material,Es.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ec.copy(this.boundingSphere),ec.applyMatrix4(n),e.ray.intersectsSphere(ec)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,xs),Ss.multiplyMatrices(n,xs),Es.matrixWorld=Ss,Es.raycast(e,Cs);for(let e=0,n=Cs.length;e<n;e++){let n=Cs[e];n.instanceId=i,n.object=this,t.push(n)}Cs.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new bs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new ys(new Float32Array(r*this.count),r,this.count,D,h));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},nc=new ro,rc=new B(.5,.5),ic=new V,ac=class{constructor(e=new vo,t=new vo,n=new vo,r=new vo,i=new vo,a=new vo){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=_t,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),nc.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),nc.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(nc)}intersectsSprite(e){return nc.center.set(0,0,0),nc.radius=.7071067811865476+rc.distanceTo(e.center),nc.applyMatrix4(e.matrixWorld),this.intersectsSphere(nc)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(ic.x=r.normal.x>0?e.max.x:e.min.x,ic.y=r.normal.y>0?e.max.y:e.min.y,ic.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(ic)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},oc=new H,sc=class e{constructor(){this.coordinateSystem=_t,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];oc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new ac),n[e].setFromProjectionMatrix(oc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new ac),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},cc=class extends bo{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new hi(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},lc=new H,uc=new e,dc=new ro,fc=new V,pc=class extends si{constructor(e=new mo,t=new cc){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),dc.copy(n.boundingSphere),dc.applyMatrix4(r),dc.radius+=i,e.ray.intersectsSphere(dc)===!1)return;lc.copy(r).invert(),uc.copy(e.ray).applyMatrix4(lc);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);fc.fromBufferAttribute(l,n),mc(fc,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)fc.fromBufferAttribute(l,a),mc(fc,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function mc(e,t,n,r,i,a,o){let s=uc.distanceSqToPoint(e);if(s<n){let n=new V;uc.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var hc=class extends En{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},gc=class extends En{constructor(e,t,n=m,r,i,a,o=dl,s=dl,c,l=T,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Sn(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},_c=class extends gc{constructor(e,t=m,n=301,r,i,a=dl,o=dl,s,c=T){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},vc=class extends En{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},yc=class e extends mo{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new U(c,3)),this.setAttribute(`normal`,new U(l,3)),this.setAttribute(`uv`,new U(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new V;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},bc=class e extends mo{constructor(e=1,t=1,n=4,r=8,i=1){super(),this.type=`CapsuleGeometry`,this.parameters={radius:e,height:t,capSegments:n,radialSegments:r,heightSegments:i},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),r=Math.max(3,Math.floor(r)),i=Math.max(1,Math.floor(i));let a=[],o=[],s=[],c=[],l=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+i,m=r+1,h=new V,g=new V;for(let _=0;_<=p;_++){let v=0,y=0,b=0,x=0;if(_<=n){let t=_/n,r=t*Math.PI/2;y=-l-e*Math.cos(r),b=e*Math.sin(r),x=-e*Math.cos(r),v=t*u}else if(_<=n+i){let r=(_-n)/i;y=-l+r*t,b=e,x=0,v=u+r*d}else{let t=(_-n-i)/n,r=t*Math.PI/2;y=l+e*Math.sin(r),b=e*Math.cos(r),x=e*Math.sin(r),v=u+d+t*u}let S=Math.max(0,Math.min(1,v/f)),C=0;_===0?C=-.5/r:_===p&&(C=.5/r);for(let e=0;e<=r;e++){let t=e/r,n=t*Math.PI*2,i=Math.sin(n),a=Math.cos(n);g.x=-b*a,g.y=y,g.z=b*i,o.push(g.x,g.y,g.z),h.set(-b*a,x,b*i),h.normalize(),s.push(h.x,h.y,h.z),c.push(t+C,S)}if(_>0){let e=(_-1)*m;for(let t=0;t<r;t++){let n=e+t,r=e+t+1,i=_*m+t,o=_*m+t+1;a.push(n,r,i),a.push(r,o,i)}}}this.setIndex(a),this.setAttribute(`position`,new U(o,3)),this.setAttribute(`normal`,new U(s,3)),this.setAttribute(`uv`,new U(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},xc=class e extends mo{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new V,l=new B;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new U(a,3)),this.setAttribute(`normal`,new U(o,3)),this.setAttribute(`uv`,new U(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Sc=class e extends mo{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new V,_=new V,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new U(u,3)),this.setAttribute(`normal`,new U(d,3)),this.setAttribute(`uv`,new U(f,2));function _(n){let i=p,a=new B,m=new V,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Cc=class e extends mo{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new V,r=new V,i=new V;for(let a=0;a<t.length;a+=3)c(t[a+0],n),c(t[a+1],r),c(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new V;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new V;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=u(e)/2/Math.PI+.5,r=d(e)/Math.PI+.5;a.push(n,1-r)}(function(){let e=new V,t=new V,n=new V,r=new V,o=new B,s=new B,c=new B;for(let d=0,f=0;d<i.length;d+=9,f+=6){e.set(i[d+0],i[d+1],i[d+2]),t.set(i[d+3],i[d+4],i[d+5]),n.set(i[d+6],i[d+7],i[d+8]),o.set(a[f+0],a[f+1]),s.set(a[f+2],a[f+3]),c.set(a[f+4],a[f+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=u(r);l(o,f+0,e,p),l(s,f+2,t,p),l(c,f+4,n,p)}})(),function(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}()}(),this.setAttribute(`position`,new U(i,3)),this.setAttribute(`normal`,new U(i.slice(),3)),this.setAttribute(`uv`,new U(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(s(a[e][n+1]),s(a[e+1][n]),s(a[e][n])):(s(a[e][n+1]),s(a[e+1][n+1]),s(a[e+1][n]))}}function s(e){i.push(e.x,e.y,e.z)}function c(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function l(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function u(e){return Math.atan2(e.z,-e.x)}function d(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},wc=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){St(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let i=this.getPoint(n),a=this.getPoint(r),o=t||(i.isVector2?new B:new V);return o.copy(a).sub(i).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new V,r=[],i=[],a=[],o=new V,s=new H;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new V)}i[0]=new V,a[0]=new V;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(an(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(an(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Tc=class extends wc{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new B){let n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,i=Math.abs(r)<2**-52;for(;r<0;)r+=n;for(;r>n;)r-=n;r<2**-52&&(r=i?0:n),this.aClockwise===!0&&!i&&(r===n?r=-n:r-=n);let a=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(a),s=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=o-this.aX,r=s-this.aY;o=n*e-r*t+this.aX,s=n*t+r*e+this.aY}return t.set(o,s)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},t=class extends Tc{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function n(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var tl=new V,nl=new V,rl=new n,il=new n,al=new n,ol=class extends wc{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new V){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a,s,c;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1),this.closed||a>0?s=n[(a-1)%r]:(nl.subVectors(n[0],n[1]).add(n[0]),s=nl);let l=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?c=n[(a+2)%r]:(tl.subVectors(n[r-1],n[r-2]).add(n[r-1]),c=tl),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),rl.initNonuniformCatmullRom(s.x,l.x,u.x,c.x,t,n,r),il.initNonuniformCatmullRom(s.y,l.y,u.y,c.y,t,n,r),al.initNonuniformCatmullRom(s.z,l.z,u.z,c.z,t,n,r)}else this.curveType===`catmullrom`&&(rl.initCatmullRom(s.x,l.x,u.x,c.x,this.tension),il.initCatmullRom(s.y,l.y,u.y,c.y,this.tension),al.initCatmullRom(s.z,l.z,u.z,c.z,this.tension));return t.set(rl.calc(o),il.calc(o),al.calc(o)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function sl(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function cl(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+2*(1-e)*e*n+e*e*r}function ll(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+3*(1-e)*e*e*r+e*e*e*i}var ul=class extends wc{constructor(e=new B,t=new B,n=new B,r=new B){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new B){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(ll(e,n.x,r.x,i.x,a.x),ll(e,n.y,r.y,i.y,a.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},r=class extends wc{constructor(e=new V,t=new V,n=new V,r=new V){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new V){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(ll(e,n.x,r.x,i.x,a.x),ll(e,n.y,r.y,i.y,a.y),ll(e,n.z,r.z,i.z,a.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},fl=class extends wc{constructor(e=new B,t=new B){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new B){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},pl=class extends wc{constructor(e=new V,t=new V){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new V){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ml=class extends wc{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=this.v0,r=this.v1,i=this.v2;return t.set(cl(e,n.x,r.x,i.x),cl(e,n.y,r.y,i.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},hl=class extends wc{constructor(e=new V,t=new V,n=new V){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new V){let n=this.v0,r=this.v1,i=this.v2;return t.set(cl(e,n.x,r.x,i.x),cl(e,n.y,r.y,i.y),cl(e,n.z,r.z,i.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},gl=class extends wc{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new B){let n=this.points,r=(n.length-1)*e,i=Math.floor(r),a=r-i,o=n[i===0?i:i-1],s=n[i],c=n[i>n.length-2?n.length-1:i+1],l=n[i>n.length-3?n.length-1:i+2];return t.set(sl(a,o.x,s.x,c.x,l.x),sl(a,o.y,s.y,c.y,l.y)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new B().fromArray(n))}return this}},_l=Object.freeze({__proto__:null,ArcCurve:t,CatmullRomCurve3:ol,CubicBezierCurve:ul,CubicBezierCurve3:r,EllipseCurve:Tc,LineCurve:fl,LineCurve3:pl,QuadraticBezierCurve:ml,QuadraticBezierCurve3:hl,SplineCurve:gl}),vl=class extends wc{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new _l[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new _l[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},yl=class extends vl{constructor(e){super(),this.type=`Path`,this.currentPoint=new B,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new fl(this.currentPoint.clone(),new B(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new ml(this.currentPoint.clone(),new B(e,t),new B(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new ul(this.currentPoint.clone(),new B(e,t),new B(n,r),new B(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new gl([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new Tc(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},bl=class extends yl{constructor(e){super(e),this.uuid=rn(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new yl().fromJSON(n))}return this}};function xl(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=Sl(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=function(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=Sl(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(ou(o))}i.sort(nu);for(let e=0;e<i.length;e++)n=ru(i[e],n);return n}(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return wl(a,o,n,s,c,l,0),o}function Sl(e,t,n,r,i){let a;if(i===function(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=_u(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=_u(i/r|0,e[i],e[i+1],a);return a&&du(a,a.next)&&(vu(a),a=a.next),a}function Cl(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(du(n,n.next)||uu(n.prev,n,n.next)===0)){if(vu(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function wl(e,t,n,r,i,a,o){if(!e)return;!o&&a&&function(e,t,n,r){let i=e;do i.z===0&&(i.z=au(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,function(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}(i)}(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?El(e,r,i,a):Tl(e))t.push(c.i,e.i,l.i),vu(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=eu(Cl(e),t),wl(e,t,n,r,i,a,2)):o===2&&tu(e,t,n,r,i,a):wl(Cl(e),t,n,r,i,a,1);break}}}function Tl(e){let t=e.prev,n=e.next;if(uu(t,e,n)>=0)return!1;let r=t.x,i=e.x,a=n.x,o=t.y,s=e.y,c=n.y,l=Math.min(r,i,a),u=Math.min(o,s,c),d=Math.max(r,i,a),f=Math.max(o,s,c),p=n.next;for(;p!==t;){if(p.x>=l&&p.x<=d&&p.y>=u&&p.y<=f&&cu(r,o,i,s,a,c,p.x,p.y)&&uu(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function El(e,t,n,r){let i=e.prev,a=e.next;if(uu(i,e,a)>=0)return!1;let o=i.x,s=e.x,c=a.x,l=i.y,u=e.y,d=a.y,f=Math.min(o,s,c),p=Math.min(l,u,d),m=Math.max(o,s,c),h=Math.max(l,u,d),g=au(f,p,t,n,r),_=au(m,h,t,n,r),v=e.prevZ,y=e.nextZ;for(;v&&v.z>=g&&y&&y.z<=_;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&cu(o,l,s,u,c,d,v.x,v.y)&&uu(v.prev,v,v.next)>=0||(v=v.prevZ,y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&cu(o,l,s,u,c,d,y.x,y.y)&&uu(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&cu(o,l,s,u,c,d,v.x,v.y)&&uu(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;y&&y.z<=_;){if(y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&cu(o,l,s,u,c,d,y.x,y.y)&&uu(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function eu(e,t){let n=e;do{let r=n.prev,i=n.next.next;!du(r,i)&&fu(r,n,n.next,i)&&hu(r,i)&&hu(i,r)&&(t.push(r.i,n.i,i.i),vu(n),vu(n.next),n=e=i),n=n.next}while(n!==e);return Cl(n)}function tu(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&lu(o,e)){let s=gu(o,e);o=Cl(o,o.next),s=Cl(s,s.next),wl(o,t,n,r,i,a,0),wl(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function nu(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function ru(e,t){let n=function(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(du(e,n))return n;do{if(du(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&su(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);hu(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&iu(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}(e,t);if(!n)return t;let r=gu(n,e);return Cl(r,r.next),Cl(n,n.next)}function iu(e,t){return uu(e.prev,e,t.prev)<0&&uu(t.next,e,e.next)<0}function au(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function ou(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function su(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function cu(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&su(e,t,n,r,i,a,o,s)}function lu(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!function(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&fu(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}(e,t)&&(hu(e,t)&&hu(t,e)&&function(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}(e,t)&&(uu(e.prev,e,t.prev)||uu(e,t.prev,t))||du(e,t)&&uu(e.prev,e,e.next)>0&&uu(t.prev,t,t.next)>0)}function uu(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function du(e,t){return e.x===t.x&&e.y===t.y}function fu(e,t,n,r){let i=mu(uu(e,t,n)),a=mu(uu(e,t,r)),o=mu(uu(n,r,e)),s=mu(uu(n,r,t));return!!(i!==a&&o!==s||i===0&&pu(e,n,t)||a===0&&pu(e,r,t)||o===0&&pu(n,e,r)||s===0&&pu(n,t,r))}function pu(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function mu(e){return e>0?1:e<0?-1:0}function hu(e,t){return uu(e.prev,e,e.next)<0?uu(e,t,e.next)>=0&&uu(e,e.prev,t)>=0:uu(e,t,e.prev)<0||uu(e,e.next,t)<0}function gu(e,t){let n=yu(e.i,e.x,e.y),r=yu(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function _u(e,t,n,r){let i=yu(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function vu(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function yu(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}var bu=class{static triangulate(e,t,n=2){return xl(e,t,n)}},xu=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];Su(e),Cu(n,e);let a=e.length;t.forEach(Su);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,Cu(n,t[e]);let o=bu.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function Su(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function Cu(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var wu=class e extends mo{constructor(e=new bl([new B(.5,.5),new B(-.5,.5),new B(-.5,-.5),new B(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new U(r,3)),this.setAttribute(`uv`,new U(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?Tu:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new V,b=new V,x=new V}l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;xu.isClockWise(C)||(C=C.reverse());for(let e=0,t=w.length;e<t;e++){let t=w[e];xu.isClockWise(t)&&(w[e]=t.reverse())}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||Ct(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new B(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new B(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let ee=[],M,N=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];M=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),M[e]=A(t[e],t[r],t[i]);ee.push(M),N=N.concat(M)}let te;if(p===0)te=xu.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);re(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];M=ee[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],M[e],a);re(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}te=xu.triangulateShape(e,t)}let ne=te.length,P=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],N[e],P):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),re(x.x,x.y,x.z)):re(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],N[t],P):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),re(x.x,x.y,x.z)):re(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);re(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];M=ee[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],M[e],r);_?re(i.x,i.y+g[s-1].y,g[s-1].x+n):re(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<ne;e++){let n=te[e];ie(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<ne;e++){let n=te[e];ie(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<ne;e++){let t=te[e];ie(t[2],t[1],t[0])}for(let e=0;e<ne;e++){let t=te[e];ie(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;F(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];F(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function F(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);I(t+r+n,t+i+n,t+i+a,t+r+a)}}}function re(e,t,n){a.push(e),a.push(t),a.push(n)}function ie(e,t,i){L(e),L(t),L(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);ae(o[0]),ae(o[1]),ae(o[2])}function I(e,t,i,a){L(e),L(t),L(a),L(t),L(i),L(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);ae(s[0]),ae(s[1]),ae(s[3]),ae(s[1]),ae(s[2]),ae(s[3])}function L(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function ae(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new _l[i.type]().fromJSON(i)),new e(r,t.options)}},Tu={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new B(a,o),new B(s,c),new B(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new B(o,1-c),new B(l,1-d),new B(f,1-m),new B(h,1-_)]:[new B(s,1-c),new B(u,1-d),new B(p,1-m),new B(g,1-_)]}},Eu=class e extends Cc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},ed=class e extends mo{constructor(e=[new B(0,-.5),new B(.5,0),new B(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=an(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new V,d=new B,f=new V,p=new V,m=new V,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r+e.length,o=r+e.length+1,s=r+1;i.push(r,a,s),i.push(o,s,a)}this.setIndex(i),this.setAttribute(`position`,new U(a,3)),this.setAttribute(`uv`,new U(o,2)),this.setAttribute(`normal`,new U(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},td=class e extends mo{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new U(p,3)),this.setAttribute(`normal`,new U(m,3)),this.setAttribute(`uv`,new U(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},nd=class e extends mo{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new V,d=new V,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new U(p,3)),this.setAttribute(`normal`,new U(m,3)),this.setAttribute(`uv`,new U(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},rd=class e extends mo{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new V,f=new V,p=new V;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new U(c,3)),this.setAttribute(`normal`,new U(l,3)),this.setAttribute(`uv`,new U(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},id=class e extends mo{constructor(e=new hl(new V(-1,-1,0),new V(-1,1,0),new V(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new V,s=new V,c=new B,l=new V,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),function(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}()})(),this.setIndex(p),this.setAttribute(`position`,new U(u,3)),this.setAttribute(`normal`,new U(d,3)),this.setAttribute(`uv`,new U(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new _l[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function ad(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(sd(i))i.isRenderTargetTexture?(St(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(sd(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function od(e){let t={};for(let n=0;n<e.length;n++){let r=ad(e[n]);for(let e in r)t[e]=r[e]}return t}function sd(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function cd(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:gn.workingColorSpace}var ld={clone:ad,merge:od},ud=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,dd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,fd=class extends bo{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ud,this.fragmentShader=dd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ad(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new hi().setHex(r.value);break;case`v2`:this.uniforms[n].value=new B().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new er().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new fn().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new H().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},pd=class extends fd{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},md=class extends bo{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=lt,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},hd=class extends bo{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function gd(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function _d(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var vd=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},yd=class extends vd{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:R,endingEnd:R}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case st:i=e,o=2*t-n;break;case ct:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case st:a=e,s=2*n-t;break;case ct:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},bd=class extends vd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},xd=class extends vd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Sd=class extends vd{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Td(n,t,g,y,r);i[p]=Cd(x,o,_,b,m)}return i}};function Cd(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function wd(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Td(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Cd(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=wd(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Ed=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=gd(t,this.TimeBufferType),this.values=gd(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:gd(e.times,Array),values:gd(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),_d(e.settings)&&(n.settings={inTangents:gd(e.settings.inTangents,Array),outTangents:gd(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new xd(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new bd(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new yd(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Sd(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case rt:t=this.InterpolantFactoryMethodDiscrete;break;case it:t=this.InterpolantFactoryMethodLinear;break;case at:t=this.InterpolantFactoryMethodSmooth;break;case ot:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return St(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return rt;case this.InterpolantFactoryMethodLinear:return it;case this.InterpolantFactoryMethodSmooth:return at;case this.InterpolantFactoryMethodBezier:return ot}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;_d(this.settings)&&(ef(this.settings.inTangents,e),ef(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;_d(this.settings)&&(tf(this.settings.inTangents,e),tf(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ct(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(Ct(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){Ct(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){Ct(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){Ct(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===at,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,_d(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function ef(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function tf(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Ed.prototype.ValueTypeName=``,Ed.prototype.TimeBufferType=Float32Array,Ed.prototype.ValueBufferType=Float32Array,Ed.prototype.DefaultInterpolation=it;var nf=class extends Ed{constructor(e,t,n){super(e,t,n)}};nf.prototype.ValueTypeName=`bool`,nf.prototype.ValueBufferType=Array,nf.prototype.DefaultInterpolation=rt,nf.prototype.InterpolantFactoryMethodLinear=void 0,nf.prototype.InterpolantFactoryMethodSmooth=void 0;var rf=class extends Ed{constructor(e,t,n,r){super(e,t,n,r)}};rf.prototype.ValueTypeName=`color`;var af=class extends Ed{constructor(e,t,n,r){super(e,t,n,r)}};af.prototype.ValueTypeName=`number`;var of=class extends vd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)ln.slerpFlat(i,0,a,c-o,a,c,s);return i}},sf=class extends Ed{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new of(this.times,this.values,this.getValueSize(),e)}};sf.prototype.ValueTypeName=`quaternion`,sf.prototype.InterpolantFactoryMethodSmooth=void 0;var cf=class extends Ed{constructor(e,t,n){super(e,t,n)}};cf.prototype.ValueTypeName=`string`,cf.prototype.ValueBufferType=Array,cf.prototype.DefaultInterpolation=rt,cf.prototype.InterpolantFactoryMethodLinear=void 0,cf.prototype.InterpolantFactoryMethodSmooth=void 0;var lf=class extends Ed{constructor(e,t,n,r){super(e,t,n,r)}};lf.prototype.ValueTypeName=`vector`;var uf=new V,df=new ln,ff=new V,pf=class extends si{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new H,this.projectionMatrix=new H,this.projectionMatrixInverse=new H,this.coordinateSystem=_t,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(uf,df,ff),ff.x===1&&ff.y===1&&ff.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(uf,df,ff.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(uf,df,ff),ff.x===1&&ff.y===1&&ff.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(uf,df,ff.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},mf=new V,hf=new B,gf=new B,_f=class extends pf{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=nn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(tn*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return nn*2*Math.atan(Math.tan(tn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){mf.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(mf.x,mf.y).multiplyScalar(-e/mf.z),mf.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(mf.x,mf.y).multiplyScalar(-e/mf.z)}getViewSize(e,t){return this.getViewBounds(e,hf,gf),t.subVectors(gf,hf)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(tn*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},vf=class extends pf{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},yf=class extends mo{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},bf=-90,xf=1,Sf=class extends si{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new _f(bf,xf,e,t);r.layers=this.layers,this.add(r);let i=new _f(bf,xf,e,t);i.layers=this.layers,this.add(i);let a=new _f(bf,xf,e,t);a.layers=this.layers,this.add(a);let o=new _f(bf,xf,e,t);o.layers=this.layers,this.add(o);let s=new _f(bf,xf,e,t);s.layers=this.layers,this.add(s);let c=new _f(bf,xf,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Cf=class extends _f{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},wf=RegExp(`[\\[\\]\\.:\\/]`,`g`),Tf=`[^\\[\\]\\.:\\/]`,Ef=`((?:WC+[\\/:])*)`.replace(`WC`,Tf),ep=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Tf),tp=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Tf),np=RegExp(`^`+Ef+`([^\\[\\]:\\/]+)?`+ep+tp+`$`),rp=[`material`,`materials`,`bones`,`map`],ip=[`__proto__`,`constructor`,`prototype`],ap=class{constructor(e,t,n){let r=n||op.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},op=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(wf,``)}static parseTrackName(e){let t=np.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);rp.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){St(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(ip.includes(r)||ip.includes(n.objectIndex)||ip.includes(i)||ip.includes(a)){Ct(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){Ct(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){Ct(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){Ct(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){Ct(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){Ct(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){Ct(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){Ct(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){Ct(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){Ct(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){Ct(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){Ct(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};function sp(e,t,n,r){let i=function(e){switch(e){case l:case u:return{byteLength:1,components:1};case f:case d:case g:return{byteLength:2,components:1};case _:case v:return{byteLength:2,components:4};case m:case p:case h:return{byteLength:4,components:1};case b:case x:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case S:return e*t;case D:case O:return e*t/i.components*i.byteLength;case k:case A:return e*t*2/i.components*i.byteLength;case C:return e*t*3/i.components*i.byteLength;case w:case j:return e*t*4/i.components*i.byteLength;case ee:case M:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case N:case te:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case P:case re:return Math.max(e,16)*Math.max(t,8)/4;case ne:case F:return Math.max(e,8)*Math.max(t,8)/2;case ie:case I:case ae:case oe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case L:case se:case ce:case le:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ue:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case de:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case fe:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case pe:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case me:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case he:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case ge:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case _e:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case ve:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case ye:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case be:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case xe:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Se:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Ce:case we:case Te:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Ee:case et:return Math.ceil(e/4)*Math.ceil(t/4)*8;case tt:case nt:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}op.Composite=ap,op.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},op.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},op.prototype.GetterByBindingType=[op.prototype._getValue_direct,op.prototype._getValue_array,op.prototype._getValue_arrayElement,op.prototype._getValue_toArray],op.prototype.SetterByBindingTypeAndVersioning=[[op.prototype._setValue_direct,op.prototype._setValue_direct_setNeedsUpdate,op.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[op.prototype._setValue_array,op.prototype._setValue_array_setNeedsUpdate,op.prototype._setValue_array_setMatrixWorldNeedsUpdate],[op.prototype._setValue_arrayElement,op.prototype._setValue_arrayElement_setNeedsUpdate,op.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[op.prototype._setValue_fromArray,op.prototype._setValue_fromArray_setNeedsUpdate,op.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?St(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function cp(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function lp(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var up={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},dp=class extends nr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new hc(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new yc(5,5,5),i=new fd({name:`CubemapFromEquirect`,uniforms:ad(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new _s(r,i),s=t.minFilter;return t.minFilter===1008&&(t.minFilter=o),new Sf(1,10,this).update(e,a),t.minFilter=s,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},fp=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Sf(1,10,null),this._boxMesh=new _s(new yc(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=gp(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=hp(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=gp(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=hp(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function pp(e,t,n){return new dp(e,{minFilter:c,generateMipmaps:t,type:g,colorSpace:z,depthBuffer:n})}function mp(e,t,n){return new fd({name:e,uniforms:t,vertexShader:up.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function hp(e){return mp(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function gp(e){return mp(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var _p=256,vp=256,yp=512,bp=class{constructor(e){this._cubeMapGenerator=new fp(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(sn(6/i),16),_p),s=Math.min(2*a,vp),c=2/s,l=2/a,u=Math.max(Math.sqrt(Math.max(i*i-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=pp(a,!1,!1),n.texture.minFilter=o);let d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=mp(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`));let f=this._blurMaterial.uniforms;return f.envMap.value=d.texture,f.falloff.value=-.5/(u*u),f.level.value=Math.log2(d.width/s),f.sourceSize.value=s,f.radius.value=a>16?Math.ceil(4*u/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(sn(n),vp),yp);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=pp(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},W={common:{diffuse:{value:new hi(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new fn},alphaMap:{value:null},alphaMapTransform:{value:new fn},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new fn}},envmap:{envMap:{value:null},envMapRotation:{value:new fn},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new fn}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new fn}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new fn},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new fn},normalScale:{value:new B(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new fn},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new fn}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new fn}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new fn}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new hi(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new hi(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new fn},alphaTest:{value:0},uvTransform:{value:new fn}},sprite:{diffuse:{value:new hi(0xffffff)},opacity:{value:1},center:{value:new B(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new fn},alphaMap:{value:null},alphaMapTransform:{value:new fn},alphaTest:{value:0}}},xp={basic:{uniforms:od([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.fog]),vertexShader:up.meshbasic_vert,fragmentShader:up.meshbasic_frag},lambert:{uniforms:od([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new hi(0)},envMapIntensity:{value:1}}]),vertexShader:up.meshlambert_vert,fragmentShader:up.meshlambert_frag},phong:{uniforms:od([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new hi(0)},specular:{value:new hi(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:up.meshphong_vert,fragmentShader:up.meshphong_frag},standard:{uniforms:od([W.common,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.roughnessmap,W.metalnessmap,W.fog,W.lights,{emissive:{value:new hi(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:up.meshphysical_vert,fragmentShader:up.meshphysical_frag},toon:{uniforms:od([W.common,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.gradientmap,W.fog,W.lights,{emissive:{value:new hi(0)}}]),vertexShader:up.meshtoon_vert,fragmentShader:up.meshtoon_frag},matcap:{uniforms:od([W.common,W.bumpmap,W.normalmap,W.displacementmap,W.fog,{matcap:{value:null}}]),vertexShader:up.meshmatcap_vert,fragmentShader:up.meshmatcap_frag},points:{uniforms:od([W.points,W.fog]),vertexShader:up.points_vert,fragmentShader:up.points_frag},dashed:{uniforms:od([W.common,W.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:up.linedashed_vert,fragmentShader:up.linedashed_frag},depth:{uniforms:od([W.common,W.displacementmap]),vertexShader:up.depth_vert,fragmentShader:up.depth_frag},normal:{uniforms:od([W.common,W.bumpmap,W.normalmap,W.displacementmap,{opacity:{value:1}}]),vertexShader:up.meshnormal_vert,fragmentShader:up.meshnormal_frag},sprite:{uniforms:od([W.sprite,W.fog]),vertexShader:up.sprite_vert,fragmentShader:up.sprite_frag},background:{uniforms:{uvTransform:{value:new fn},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:up.background_vert,fragmentShader:up.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new fn}},vertexShader:up.backgroundCube_vert,fragmentShader:up.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:up.cube_vert,fragmentShader:up.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:up.equirect_vert,fragmentShader:up.equirect_frag},distance:{uniforms:od([W.common,W.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:up.distance_vert,fragmentShader:up.distance_frag},shadow:{uniforms:od([W.lights,W.fog,{color:{value:new hi(0)},opacity:{value:1}}]),vertexShader:up.shadow_vert,fragmentShader:up.shadow_frag}};xp.physical={uniforms:od([xp.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new fn},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new fn},clearcoatNormalScale:{value:new B(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new fn},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new fn},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new fn},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new fn},sheen:{value:0},sheenColor:{value:new hi(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new fn},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new fn},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new fn},transmissionSamplerSize:{value:new B},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new fn},attenuationDistance:{value:0},attenuationColor:{value:new hi(0)},specularColor:{value:new hi(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new fn},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new fn},anisotropyVector:{value:new B},anisotropyMap:{value:null},anisotropyMapTransform:{value:new fn}}]),vertexShader:up.meshphysical_vert,fragmentShader:up.meshphysical_frag};var Sp={r:0,b:0,g:0},Cp=new H,wp=new fn;wp.set(-1,0,0,0,1,0,0,0,1);function Tp(e,t,n,r,i,a){let o=new hi(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new bp(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function g(t,r){t.getRGB(Sp,cd(e)),n.buffers.color.setClear(Sp.r,Sp.g,Sp.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:function(t){let r=!1,i=h(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new _s(new yc(1,1,1),new fd({name:`BackgroundCubeMaterial`,uniforms:ad(xp.backgroundCube.uniforms),vertexShader:xp.backgroundCube.vertexShader,fragmentShader:xp.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Cp.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(wp),l.material.toneMapped=gn.getTransfer(i.colorSpace)!==ft,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new _s(new td(2,2),new fd({name:`BackgroundMaterial`,uniforms:ad(xp.background.uniforms),vertexShader:xp.background.vertexShader,fragmentShader:xp.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=gn.getTransfer(i.colorSpace)!==ft,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function Ep(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function em(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function tm(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(St(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&St(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&St(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function nm(e){let t=this,n=null,r=0,i=!1,a=!1,o=new vo,s=new fn,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var rm=256,im=3,am=20,om=256,sm=16,cm=3,lm=new V,um=new hi,dm=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new fp(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=lm}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(um));let h=new Sf(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(rm,sn(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?rm:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=pp(e,!1,!1),n=Math.log2(e)-im;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=pp(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=mp(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${om}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=mp(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:sm}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/sm);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-cm)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(om*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=mp(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${am}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function fm(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new dm(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new dm(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new dp(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function pm(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&wt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function mm(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?Ea:Ta)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function hm(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function gm(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:Ct(`WebGLInfo: Unknown draw mode:`,r)}}}}function _m(e,t,n){let r=new WeakMap,i=new er;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let g=new Float32Array(p*m*4*u),_=new rr(g,p,m,u);_.type=h,_.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=u.itemSize===4?i.w:1)}}function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}d={count:u,texture:_,size:new B(p,m)},r.set(o,d),o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function vm(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var ym={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function bm(e,t,n,r,i,a){let o=new nr(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new mo;u.setAttribute(`position`,new U([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new U([0,2,0,0,2,0],2));let d=new pd({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new _s(u,d),p=new vf(-1,1,1,-1,0,1),m=null,h=null,_=!1,v,b=null,x=[],S=!1,C=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<x.length;n++){let r=x[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){x=e,S=x.length>0&&x[0].isRenderPass===!0;let t=o.width,n=o.height;x.length>0&&s===null&&(s=new nr(t,n,{type:g,depthBuffer:!1,stencilBuffer:!1}),c=new nr(t,n,{type:g,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&x.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new gc(t,n),a===!0&&(l.format=E,l.type=y)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<x.length;e++){let i=x[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(_||e.toneMapping===0&&x.length===0)return!1;if(b=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(o),v=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e){e.toneMapping=v,_=!0;let t=performance.now(),n=(t-C)/1e3;C=t;let r=o,i=s;for(let t=0;t<x.length;t++){let a=x[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},gn.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=ym[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(b),e.render(f,p),b=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var xm=new En,Sm=new gc(1,1),Cm=new _c(1),wm=new rr,Tm=new ir,Em=new hc,eh=[],th=[],nh=new Float32Array(16),rh=new Float32Array(9),ih=new Float32Array(4);function ah(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=eh[i];if(a===void 0&&(a=new Float32Array(i),eh[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function oh(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function sh(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ch(e,t){let n=th[t];n===void 0&&(n=new Int32Array(t),th[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function lh(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function uh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(oh(n,t))return;e.uniform2fv(this.addr,t),sh(n,t)}}function dh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(oh(n,t))return;e.uniform3fv(this.addr,t),sh(n,t)}}function fh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(oh(n,t))return;e.uniform4fv(this.addr,t),sh(n,t)}}function ph(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(oh(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),sh(n,t)}else{if(oh(n,r))return;ih.set(r),e.uniformMatrix2fv(this.addr,!1,ih),sh(n,r)}}function mh(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(oh(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),sh(n,t)}else{if(oh(n,r))return;rh.set(r),e.uniformMatrix3fv(this.addr,!1,rh),sh(n,r)}}function hh(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(oh(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),sh(n,t)}else{if(oh(n,r))return;nh.set(r),e.uniformMatrix4fv(this.addr,!1,nh),sh(n,r)}}function gh(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function _h(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(oh(n,t))return;e.uniform2iv(this.addr,t),sh(n,t)}}function vh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(oh(n,t))return;e.uniform3iv(this.addr,t),sh(n,t)}}function yh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(oh(n,t))return;e.uniform4iv(this.addr,t),sh(n,t)}}function bh(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function xh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(oh(n,t))return;e.uniform2uiv(this.addr,t),sh(n,t)}}function Sh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(oh(n,t))return;e.uniform3uiv(this.addr,t),sh(n,t)}}function Ch(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(oh(n,t))return;e.uniform4uiv(this.addr,t),sh(n,t)}}function wh(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Th(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?wh(Sm):xm,n.setTexture2D(t||a,i)}function Eh(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Tm,i)}function eg(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?wh(Cm):Em,n.setTextureCube(t||a,i)}function tg(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||wm,i)}function ng(e,t){e.uniform1fv(this.addr,t)}function rg(e,t){let n=ah(t,this.size,2);e.uniform2fv(this.addr,n)}function ig(e,t){let n=ah(t,this.size,3);e.uniform3fv(this.addr,n)}function ag(e,t){let n=ah(t,this.size,4);e.uniform4fv(this.addr,n)}function og(e,t){let n=ah(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function sg(e,t){let n=ah(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function cg(e,t){let n=ah(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function lg(e,t){e.uniform1iv(this.addr,t)}function ug(e,t){e.uniform2iv(this.addr,t)}function dg(e,t){e.uniform3iv(this.addr,t)}function fg(e,t){e.uniform4iv(this.addr,t)}function pg(e,t){e.uniform1uiv(this.addr,t)}function mg(e,t){e.uniform2uiv(this.addr,t)}function hg(e,t){e.uniform3uiv(this.addr,t)}function gg(e,t){e.uniform4uiv(this.addr,t)}function _g(e,t,n){let r=this.cache,i=t.length,a=ch(n,i),o;oh(r,a)||(e.uniform1iv(this.addr,a),sh(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?wh(Sm):xm;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function vg(e,t,n){let r=this.cache,i=t.length,a=ch(n,i);oh(r,a)||(e.uniform1iv(this.addr,a),sh(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Tm,a[e])}function yg(e,t,n){let r=this.cache,i=t.length,a=ch(n,i),o;oh(r,a)||(e.uniform1iv(this.addr,a),sh(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?wh(Cm):Em;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function bg(e,t,n){let r=this.cache,i=t.length,a=ch(n,i);oh(r,a)||(e.uniform1iv(this.addr,a),sh(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||wm,a[e])}var xg=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return lh;case 35664:return uh;case 35665:return dh;case 35666:return fh;case 35674:return ph;case 35675:return mh;case 35676:return hh;case 5124:case 35670:return gh;case 35667:case 35671:return _h;case 35668:case 35672:return vh;case 35669:case 35673:return yh;case 5125:return bh;case 36294:return xh;case 36295:return Sh;case 36296:return Ch;case 35678:case 36198:case 36298:case 36306:case 35682:return Th;case 35679:case 36299:case 36307:return Eh;case 35680:case 36300:case 36308:case 36293:return eg;case 36289:case 36303:case 36311:case 36292:return tg}}(t.type)}},Sg=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return ng;case 35664:return rg;case 35665:return ig;case 35666:return ag;case 35674:return og;case 35675:return sg;case 35676:return cg;case 5124:case 35670:return lg;case 35667:case 35671:return ug;case 35668:case 35672:return dg;case 35669:case 35673:return fg;case 5125:return pg;case 36294:return mg;case 36295:return hg;case 36296:return gg;case 35678:case 36198:case 36298:case 36306:case 35682:return _g;case 35679:case 36299:case 36307:return vg;case 35680:case 36300:case 36308:case 36293:return yg;case 36289:case 36303:case 36311:case 36292:return bg}}(t.type)}},Cg=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},wg=/(\w+)(\])?(\[|\.)?/g;function Tg(e,t){e.seq.push(t),e.map[t.id]=t}function Eg(e,t,n){let r=e.name,i=r.length;for(wg.lastIndex=0;;){let a=wg.exec(r),o=wg.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Tg(n,l===void 0?new xg(s,e,t):new Sg(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Cg(s),Tg(n,e)),n=e}}}var e_=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Eg(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function t_(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var n_=37297,r_=0,i_=new fn;function a_(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var o_={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},s_=new V;function c_(e){return e!==``}function l_(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function u_(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var d_=/^[ \t]*#include +<([\w\d./]+)>/gm;function f_(e){return e.replace(d_,p_)}function p_(e,t){let n=up[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return f_(n)}var m_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function h_(e){return e.replace(m_,g_)}function g_(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function __(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var v_={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},y_={302:`ENVMAP_MODE_REFRACTION`},b_={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function x_(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return v_[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:y_[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:b_[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(c_).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(c_).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(c_).join(`
`)).length>0&&(g+=`
`)):(h=[__(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(c_).join(`
`),g=[__(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:up.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=o_[t];return n===void 0?(St(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,up.colorspace_pars_fragment,function(e,t){let n=function(e){gn._getMatrix(i_,gn.workingColorSpace,e);let t=`mat3( ${i_.elements.map(e=>e.toFixed(4))} )`;switch(gn.getTransfer(e)){case dt:return[t,`LinearTransferOETF`];case ft:return[t,`sRGBTransferOETF`];default:return St(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(gn.getLuminanceCoefficients(s_),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${s_.x.toFixed(4)}, ${s_.y.toFixed(4)}, ${s_.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(c_).join(`
`)),o=f_(o),o=l_(o,n),o=u_(o,n),s=f_(s),s=l_(s,n),s=u_(s,n),o=h_(o),s=h_(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=t_(i,i.VERTEX_SHADER,v),x=t_(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=a_(i,b,`vertex`),n=a_(i,x,`fragment`);Ct(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):St(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new e_(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,n_)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=r_++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var S_=0,C_=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new w_(e),t.set(e,n)),n}},w_=class{constructor(e){this.id=S_++,this.code=e,this.usedTimes=0}};function T_(e,t,n,r,i,a){let o=new gr,s=new C_,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&St(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=xp[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,te=!!i.map,ne=!!i.matcap,P=!!x,F=P&&x.isPMREMTexture===!0,re=!!i.aoMap,ie=!!i.lightMap,I=!!i.bumpMap&&i.wireframe===!1,L=!!i.normalMap,ae=!!i.displacementMap,oe=!!i.emissiveMap,se=!!i.metalnessMap,ce=!!i.roughnessMap,le=i.anisotropy>0,ue=i.clearcoat>0,de=i.diffuseRoughness>0,fe=i.dispersion>0,pe=i.retroreflectivity>0,me=i.iridescence>0,he=i.sheen>0,ge=i.transmission>0,_e=le&&!!i.anisotropyMap,ve=ue&&!!i.clearcoatMap,ye=ue&&!!i.clearcoatNormalMap,be=ue&&!!i.clearcoatRoughnessMap,xe=de&&!!i.diffuseRoughnessMap,Se=me&&!!i.iridescenceMap,Ce=me&&!!i.iridescenceThicknessMap,we=he&&!!i.sheenColorMap,Te=he&&!!i.sheenRoughnessMap,Ee=!!i.specularMap,et=!!i.specularColorMap,tt=!!i.specularIntensityMap,nt=ge&&!!i.transmissionMap,rt=ge&&!!i.thicknessMap,it=!!i.gradientMap,at=!!i.alphaMap,ot=i.alphaTest>0,R=!!i.alphaHash,st=!!i.extensions,ct=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(ct=e.toneMapping);let lt=F?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,ut={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:gn.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:te,matcap:ne,envMap:P,envMapMode:P&&x.mapping,envMapPMREM:F,envMapMaxLod:F?lt.length-1:null,envMapSize:F?lt[0].width:null,aoMap:re,lightMap:ie,bumpMap:I,normalMap:L,displacementMap:ae,emissiveMap:oe,normalMapObjectSpace:L&&i.normalMapType===1,normalMapTangentSpace:L&&i.normalMapType===0,packedNormalMap:L&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:se,roughnessMap:ce,anisotropy:le,anisotropyMap:_e,clearcoat:ue,clearcoatMap:ve,clearcoatNormalMap:ye,clearcoatRoughnessMap:be,diffuseRoughness:de,diffuseRoughnessMap:xe,dispersion:fe,retroreflection:pe,iridescence:me,iridescenceMap:Se,iridescenceThicknessMap:Ce,sheen:he,sheenColorMap:we,sheenRoughnessMap:Te,specularMap:Ee,specularColorMap:et,specularIntensityMap:tt,transmission:ge,transmissionMap:nt,thicknessMap:rt,gradientMap:it,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:at,alphaTest:ot,alphaHash:R,combine:i.combine,mapUv:te&&p(i.map.channel),aoMapUv:re&&p(i.aoMap.channel),lightMapUv:ie&&p(i.lightMap.channel),bumpMapUv:I&&p(i.bumpMap.channel),normalMapUv:L&&p(i.normalMap.channel),displacementMapUv:ae&&p(i.displacementMap.channel),emissiveMapUv:oe&&p(i.emissiveMap.channel),metalnessMapUv:se&&p(i.metalnessMap.channel),roughnessMapUv:ce&&p(i.roughnessMap.channel),anisotropyMapUv:_e&&p(i.anisotropyMap.channel),clearcoatMapUv:ve&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ye&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:xe&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Se&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ce&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:we&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Te&&p(i.sheenRoughnessMap.channel),specularMapUv:Ee&&p(i.specularMap.channel),specularColorMapUv:et&&p(i.specularColorMap.channel),specularIntensityMapUv:tt&&p(i.specularIntensityMap.channel),transmissionMapUv:nt&&p(i.transmissionMap.channel),thicknessMapUv:rt&&p(i.thicknessMap.channel),alphaMapUv:at&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(L||le),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(te||at),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&L===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:ct,decodeVideoTexture:te&&i.map.isVideoTexture===!0&&gn.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&i.emissiveMap.isVideoTexture===!0&&gn.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:st&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(st&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ut.vertexUv1s=c.has(1),ut.vertexUv2s=c.has(2),ut.vertexUv3s=c.has(3),c.clear(),ut},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),o.disableAll(),e.instancing&&o.enable(0),e.instancingColor&&o.enable(1),e.instancingMorph&&o.enable(2),e.matcap&&o.enable(3),e.envMap&&o.enable(4),e.normalMapObjectSpace&&o.enable(5),e.normalMapTangentSpace&&o.enable(6),e.clearcoat&&o.enable(7),e.iridescence&&o.enable(8),e.alphaTest&&o.enable(9),e.vertexColors&&o.enable(10),e.vertexAlphas&&o.enable(11),e.vertexUv1s&&o.enable(12),e.vertexUv2s&&o.enable(13),e.vertexUv3s&&o.enable(14),e.vertexTangents&&o.enable(15),e.anisotropy&&o.enable(16),e.alphaHash&&o.enable(17),e.batching&&o.enable(18),e.dispersion&&o.enable(19),e.retroreflection&&o.enable(24),e.diffuseRoughness&&o.enable(25),e.batchingColor&&o.enable(20),e.gradientMap&&o.enable(21),e.packedNormalMap&&o.enable(22),e.vertexNormals&&o.enable(23),t.push(o.mask),o.disableAll(),e.fog&&o.enable(0),e.useFog&&o.enable(1),e.flatShading&&o.enable(2),e.logarithmicDepthBuffer&&o.enable(3),e.reversedDepthBuffer&&o.enable(4),e.skinning&&o.enable(5),e.morphTargets&&o.enable(6),e.morphNormals&&o.enable(7),e.morphColors&&o.enable(8),e.premultipliedAlpha&&o.enable(9),e.shadowMapEnabled&&o.enable(10),e.doubleSided&&o.enable(11),e.flipSided&&o.enable(12),e.useDepthPacking&&o.enable(13),e.dithering&&o.enable(14),e.transmission&&o.enable(15),e.sheen&&o.enable(16),e.opaque&&o.enable(17),e.pointsUvs&&o.enable(18),e.decodeVideoTexture&&o.enable(19),e.decodeVideoTextureEmissive&&o.enable(20),e.alphaToCoverage&&o.enable(21),e.numLightProbeGrids>0&&o.enable(22),e.hasPositionAttribute&&o.enable(23),t.push(o.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=xp[t];n=ld.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new x_(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function E_(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function e1(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function t1(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function n1(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||e1),r.length>1&&r.sort(t||t1),i.length>1&&i.sort(t||t1)}}}function r1(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new n1,e.set(t,[i])):n>=r.length?(i=new n1,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function i1(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new V,color:new hi};break;case`SpotLight`:n={position:new V,direction:new V,color:new hi,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new V,color:new hi,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new V,skyColor:new hi,groundColor:new hi};break;case`RectAreaLight`:n={color:new hi,position:new V,halfWidth:new V,halfHeight:new V}}return e[t.id]=n,n}}}var a1=0;function o1(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function s1(e){let t=new i1,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new V,a=new H,o=new H;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(o1);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=W.LTC_FLOAT_1,r.rectAreaLTC2=W.LTC_FLOAT_2):(r.rectAreaLTC1=W.LTC_HALF_1,r.rectAreaLTC2=W.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=a1++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function c1(e){let t=new s1(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function l1(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new c1(e),t.set(n,[a])):r>=i.length?(a=new c1(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var u1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,d1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,f1=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],p1=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],m1=new H,h1=new V,g1=new V;function _1(e,t,n){let r=new ac,i=new B,a=new B,s=new er,c=new md,l=new hd,u={},d=n.maxTextureSize,f={0:1,1:0,2:2},p=new fd({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new B},radius:{value:4}},vertexShader:u1,fragmentShader:d1}),_=p.clone();_.defines.HORIZONTAL_PASS=1;let v=new mo;v.setAttribute(`position`,new wa(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new _s(v,p),b=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let x=this.type;this.render=function(t,n,c){if(b.enabled===!1||b.autoUpdate===!1&&b.needsUpdate===!1||t.length===0)return;this.type===2&&(St(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let l=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.state;p.setBlending(0),p.buffers.depth.getReversed()===!0?p.buffers.color.setClear(0,0,0,0):p.buffers.color.setClear(1,1,1,1),p.buffers.depth.setTest(!0),p.setScissorTest(!1);let _=x!==this.type;_&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let l=0,u=t.length;l<u;l++){let u=t[l],f=u.shadow;if(f===void 0){St(`WebGLShadowMap:`,u,`has no shadow.`);continue}if(f.autoUpdate===!1&&f.needsUpdate===!1)continue;i.copy(f.mapSize);let v=f.getFrameExtents();i.multiply(v),a.copy(f.mapSize),(i.x>d||i.y>d)&&(i.x>d&&(a.x=Math.floor(d/v.x),i.x=a.x*v.x,f.mapSize.x=a.x),i.y>d&&(a.y=Math.floor(d/v.y),i.y=a.y*v.y,f.mapSize.y=a.y));let y=e.state.buffers.depth.getReversed();if(f.camera._reversedDepth=y,f.map===null||_===!0){if(f.map!==null&&(f.map.depthTexture!==null&&(f.map.depthTexture.dispose(),f.map.depthTexture=null),f.map.dispose()),this.type===3){if(u.isPointLight){St(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}f.map=new nr(i.x,i.y,{format:k,type:g,minFilter:o,magFilter:o,generateMipmaps:!1}),f.map.texture.name=u.name+`.shadowMap`,f.map.depthTexture=new gc(i.x,i.y,h),f.map.depthTexture.name=u.name+`.shadowMapDepth`,f.map.depthTexture.format=T,f.map.depthTexture.compareFunction=null,f.map.depthTexture.minFilter=dl,f.map.depthTexture.magFilter=dl}else u.isPointLight?(f.map=new dp(i.x),f.map.depthTexture=new _c(i.x,m)):(f.map=new nr(i.x,i.y),f.map.depthTexture=new gc(i.x,i.y,m)),f.map.depthTexture.name=u.name+`.shadowMap`,f.map.depthTexture.format=T,this.type===1?(f.map.depthTexture.compareFunction=y?518:515,f.map.depthTexture.minFilter=o,f.map.depthTexture.magFilter=o):(f.map.depthTexture.compareFunction=null,f.map.depthTexture.minFilter=dl,f.map.depthTexture.magFilter=dl);f.camera.updateProjectionMatrix()}f.map.isWebGLCubeRenderTarget!==!0&&(f.map.width!==i.x||f.map.height!==i.y)&&f.map.setSize(i.x,i.y);let b=f.map.isWebGLCubeRenderTarget?6:f.getViewportCount();u.isPointLight!==!0&&f.updateMatrices(u,c);let x=f.camera.layers.mask&0xfffffffe?f.camera.layers:c.layers;for(let t=0;t<b;t++){let i=f.getCamera(t);if(u.isPointLight){let e=f.camera,n=f.matrix,r=u.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),h1.setFromMatrixPosition(u.matrixWorld),e.position.copy(h1),g1.copy(e.position),g1.add(f1[t]),e.up.copy(p1[t]),e.lookAt(g1),e.updateMatrixWorld(),n.makeTranslation(-h1.x,-h1.y,-h1.z),m1.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),f._frustum.setFromProjectionMatrix(m1,e.coordinateSystem,e.reversedDepth)}if(f.map.isWebGLCubeRenderTarget)e.setRenderTarget(f.map,t),e.clear();else{t===0&&(e.setRenderTarget(f.map),e.clear());let n=f.getViewport(t);s.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),p.viewport(s)}r=f.getFrustum(t),w(n,c,i,u,x,this.type)}f.isPointLightShadow!==!0&&this.type===3&&S(f,c),f.needsUpdate=!1}x=this.type,b.needsUpdate=!1,e.setRenderTarget(l,u,f)};function S(n,r){let a=t.update(y);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,_.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,_.needsUpdate=!0),n.mapPass===null?n.mapPass=new nr(i.x,i.y,{format:k,type:g}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),p.uniforms.shadow_pass.value=n.map.depthTexture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,p,y,null),_.uniforms.shadow_pass.value=n.mapPass.texture,_.uniforms.resolution.value.set(n.map.width,n.map.height),_.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,_,y,null)}function C(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?l:c,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=u[e];r===void 0&&(r={},u[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,E)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?f[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function w(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=C(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=C(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)w(l[e],i,a,o,s,c)}function E(e){e.target.removeEventListener(`dispose`,E);for(let t in u){let n=u[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function v1(e,t){let n=new function(){let t=!1,n=new er,r=null,i=new er(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?I(e.DEPTH_TEST):L(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=Tt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?I(e.STENCIL_TEST):L(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new hi(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,ee=e.getParameter(e.VERSION);ee.indexOf(`WebGL`)===-1?ee.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(ee)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(ee)[1]),A=j>=1);let M=null,N={},te=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),P=new er().fromArray(te),F=new er().fromArray(ne);function re(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ie={};ie[e.TEXTURE_2D]=re(e.TEXTURE_2D,e.TEXTURE_2D,1),ie[e.TEXTURE_CUBE_MAP]=re(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ie[e.TEXTURE_2D_ARRAY]=re(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ie[e.TEXTURE_3D]=re(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),I(e.DEPTH_TEST),r.setFunc(3),ce(!1),le(1),I(e.CULL_FACE),se(0);function I(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function L(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ae={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ae[103]=e.MIN,ae[104]=e.MAX;let oe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function se(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(L(e.BLEND),p=!1);else if(p===!1&&(I(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:Ct(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:Ct(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:Ct(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:Ct(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(ae[n],ae[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(oe[r],oe[i],oe[o],oe[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ce(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function le(t){t===0?L(e.CULL_FACE):(I(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function ue(t,n,i){t?(I(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):L(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:I,disable:L,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:se,setMaterial:function(t,a){t.side===2?L(e.CULL_FACE):I(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ce(o),t.blending===1&&t.transparent===!1?se(0):se(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ue(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?I(e.SAMPLE_ALPHA_TO_COVERAGE):L(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ce,setCullFace:le,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:ue,setScissorTest:function(t){t?I(e.SCISSOR_TEST):L(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+k-1:M);let i=N[r];i===void 0&&(i={type:void 0,texture:void 0},N[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||ie[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=N[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){Ct(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){Ct(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){Ct(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){Ct(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){Ct(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){Ct(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){Ct(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){Ct(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){Ct(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){Ct(`WebGLState:`,e)}},scissor:function(t){P.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),P.copy(t))},viewport:function(t){F.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),F.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},M=null,N={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new hi(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,P.set(0,0,e.canvas.width,e.canvas.height),F.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function y1(e,t,n,r,l,u,d){let f=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,p=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),m=new B,h=new WeakMap,g=new Set,_,v=new WeakMap,y=new Set,b=new FinalizationRegistry(e=>y.delete(e)),x=!1;try{x=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function S(e,t){return x?new OffscreenCanvas(e,t):vt(`canvas`)}function C(e,t,n){let r=1,i=ve(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);_===void 0&&(_=S(n,a));let o=t?S(n,a):_;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),St(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&St(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function w(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function T(t){e.generateMipmap(t)}function D(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function O(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];St(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||St(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?dt:gn.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function k(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,St(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function A(e,t){return w(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function j(e){let t=new WeakRef(e);r.get(e).__ref=t,y.add(t),b.register(e,t,t)}function ee(e){let t=r.get(e).__ref;t!==void 0&&(y.delete(t),b.unregister(t))}function M(e){te(e.target)}function N(e){ne(e.target)}function te(e){e.removeEventListener(`dispose`,M),ee(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=v.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&P(e),Object.keys(i).length===0&&v.delete(n)}r.remove(e)}(e),e.isVideoTexture&&h.delete(e),e.isHTMLTexture&&g.delete(e)}function ne(t){t.removeEventListener(`dispose`,N),ee(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&te(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),d.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function P(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=v.get(i);delete a[n.__cacheKey],d.memory.textures--}let F=0;function re(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=d.render.frame;h.get(e)!==t&&(h.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)St(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)St(`WebGLRenderer: Texture marked for update but image is incomplete`);else{le(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ie(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?function(t,i,a){if(i.image.length!==6)return;let o=se(t,i),s=i.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+a);let c=r.get(s);if(s.version!==c.__version||o===!0){n.activeTexture(e.TEXTURE0+a);let t=gn.getPrimaries(gn.workingColorSpace),r=i.colorSpace===``?null:gn.getPrimaries(i.colorSpace),d=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=i.isCompressedTexture||i.image[0].isCompressedTexture,p=i.image[0]&&i.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=C(i.image[e],!0,l.maxCubemapSize):m[e]=p?i.image[e].image:i.image[e],m[e]=_e(i,m[e]);let h=m[0],g=u.convert(i.format,i.colorSpace),_=u.convert(i.type),v=O(i.internalFormat,g,_,i.normalized,i.colorSpace),y=i.isVideoTexture!==!0,b=c.__version===void 0||o===!0,x=s.dataReady,S=A(i,h),D;if(oe(e.TEXTURE_CUBE_MAP,i),i.isDepthTexture){if(v=k(i.format===E,i.type),b){if(y)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){D=m[t].mipmaps;for(let r=0;r<D.length;r++){let a=D[r];i.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,_,a.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,g,_,a.data):g===null?St(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,a.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,a.data)}}}else{if(D=i.mipmaps,y&&b){D.length>0&&S++;let t=ve(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<D.length;r++){let i=D[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<D.length;r++){let i=D[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}w(i)&&i.mipmapsAutoUpdate===!0&&T(e.TEXTURE_CUBE_MAP),c.__version=s.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let I={[To]:e.REPEAT,[Ec]:e.CLAMP_TO_EDGE,[el]:e.MIRRORED_REPEAT},L={[dl]:e.NEAREST,[i]:e.NEAREST_MIPMAP_NEAREST,[a]:e.NEAREST_MIPMAP_LINEAR,[o]:e.LINEAR,[s]:e.LINEAR_MIPMAP_NEAREST,[c]:e.LINEAR_MIPMAP_LINEAR},ae={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function oe(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&wt(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=dl,s=s!==1003&&s!==1006&&a.mipmaps.length>0?i:dl),e.texParameteri(n,e.TEXTURE_WRAP_S,I[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,I[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,I[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,L[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,L[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ae[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let i=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,l.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function se(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,M),j(n));let i=n.source,a=v.get(i);a===void 0&&(a={},v.set(i,a));let o=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},d.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&P(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function ce(e,t,n){return Math.floor(Math.floor(e/n)/t)}function le(t,i,a){let o=e.TEXTURE_2D;(i.isDataArrayTexture||i.isCompressedArrayTexture)&&(o=e.TEXTURE_2D_ARRAY),i.isData3DTexture&&(o=e.TEXTURE_3D);let s=se(t,i),c=i.source;n.bindTexture(o,t.__webglTexture,e.TEXTURE0+a);let d=r.get(c);if(c.version!==d.__version||s===!0){if(n.activeTexture(e.TEXTURE0+a),!(typeof ImageBitmap<`u`&&i.image instanceof ImageBitmap)){let t=gn.getPrimaries(gn.workingColorSpace),r=i.colorSpace===``?null:gn.getPrimaries(i.colorSpace),a=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,a)}n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment);let r=C(i.image,!1,l.maxTextureSize);r=_e(i,r);let f=u.convert(i.format,i.colorSpace),p=u.convert(i.type),m=O(i.internalFormat,f,p,i.normalized,i.colorSpace,i.isVideoTexture);oe(o,i);let h,_=i.mipmaps,v=i.isVideoTexture!==!0,y=d.__version===void 0||s===!0,b=c.dataReady,x=A(i,r);if(i.isDepthTexture)m=k(i.format===E,i.type),y&&(v?n.texStorage2D(e.TEXTURE_2D,1,m,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,m,r.width,r.height,0,f,p,null));else if(i.isDataTexture){if(_.length>0){v&&y&&n.texStorage2D(e.TEXTURE_2D,x,m,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)h=_[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,f,p,h.data);i.generateMipmaps=!1}else v?(y&&n.texStorage2D(e.TEXTURE_2D,x,m,r.width,r.height),b&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ce(n.start,r.width,4),c=ce(t.start,r.width,4);n.start<=i+1&&a===c&&ce(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(i,r,f,p)):n.texImage2D(e.TEXTURE_2D,0,m,r.width,r.height,0,f,p,r.data)}else if(i.isCompressedTexture){if(i.isCompressedArrayTexture){v&&y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,m,_[0].width,_[0].height,r.depth);for(let t=0,a=_.length;t<a;t++)if(h=_[t],i.format!==1023){if(f!==null){if(v){if(b){if(i.layerUpdates.size>0){let r=sp(h.width,h.height,i.format,i.type);for(let a of i.layerUpdates){let i=h.data.subarray(a*r/h.data.BYTES_PER_ELEMENT,(a+1)*r/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,a,h.width,h.height,1,f,i)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,h.width,h.height,r.depth,f,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,m,h.width,h.height,r.depth,0,h.data,0,0)}else St(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else v?b&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,h.width,h.height,r.depth,f,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,m,h.width,h.height,r.depth,0,f,p,h.data);i.layerUpdates.size>0&&i.clearLayerUpdates()}else{v&&y&&n.texStorage2D(e.TEXTURE_2D,x,m,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)h=_[t],i.format===1023?v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,f,p,h.data):f===null?St(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):v?b&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(i.isDataArrayTexture){if(v){if(y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,m,r.width,r.height,r.depth),b){if(i.layerUpdates.size>0){let t=sp(r.width,r.height,i.format,i.type);for(let a of i.layerUpdates){let i=r.data.subarray(a*t/r.data.BYTES_PER_ELEMENT,(a+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,r.width,r.height,1,f,p,i)}i.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,f,p,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,r.width,r.height,r.depth,0,f,p,r.data)}else if(i.isData3DTexture)v?(y&&n.texStorage3D(e.TEXTURE_3D,x,m,r.width,r.height,r.depth),b&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,f,p,r.data)):n.texImage3D(e.TEXTURE_3D,0,m,r.width,r.height,r.depth,0,f,p,r.data);else if(i.isFramebufferTexture){if(y){if(v)n.texStorage2D(e.TEXTURE_2D,x,m,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<x;r++)n.texImage2D(e.TEXTURE_2D,r,m,t,i,0,f,p,null),t>>=1,i>>=1}}}else if(i.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let a=e.canvas,o;if(a.getAttribute(`content`)!==`drawable`&&a.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==a){a.appendChild(r),g.add(i),a.onpaint=e=>{let t=e.changedElements;for(let e of g)t.includes(e.image)&&(e.needsUpdate=!0)},a.requestPaint();return}try{o=a.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;a.requestPaint();return}let s=Math.ceil(o.width),c=Math.ceil(o.height);if(s===0||c===0)return;(y||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(v&&y){let t=ve(_[0]);n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)h=_[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,f,p,h):n.texImage2D(e.TEXTURE_2D,t,m,f,p,h);i.generateMipmaps=!1}else if(v){if(y){let t=ve(r);n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height)}b&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,f,p,r)}else n.texImage2D(e.TEXTURE_2D,0,m,f,p,r);w(i)&&i.mipmapsAutoUpdate===!0&&T(o),d.__version=c.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}function ue(t,i,a,o,s,c){let l=u.convert(a.format,a.colorSpace),d=u.convert(a.type),p=O(a.internalFormat,l,d,a.normalized,a.colorSpace),m=r.get(i),h=r.get(a);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>c),r=Math.max(1,i.height>>c);s===e.TEXTURE_3D||s===e.TEXTURE_2D_ARRAY?n.texImage3D(s,c,p,t,r,i.depth,0,l,d,null):n.texImage2D(s,c,p,t,r,0,l,d,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ge(i)?f.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,o,s,h.__webglTexture,0,he(i)):(s===e.TEXTURE_2D||s>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&s<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,o,s,h.__webglTexture,c),n.bindFramebuffer(e.FRAMEBUFFER,null)}function de(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=k(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ge(n)?f.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,he(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,he(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],o=u.convert(a.format,a.colorSpace),s=u.convert(a.type),c=O(a.internalFormat,o,s,a.normalized,a.colorSpace);ge(n)?f.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,he(n),c,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,he(n),c,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,c,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function fe(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let s=r.get(i.depthTexture);s.__renderTarget=i;let c=o?i.depthTexture.image[0]:i.depthTexture.image;s.__webglTexture&&c.width===i.width&&c.height===i.height||(c.width=i.width,c.height=i.height,i.depthTexture.needsUpdate=!0),o?ie(i.depthTexture,0):re(i.depthTexture,0);let l=s.__webglTexture,u=he(i),d=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)ge(i)?f.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,d,l,0,u):e.framebufferTexture2D(e.FRAMEBUFFER,p,d,l,0);else if(i.depthTexture.format===1027)ge(i)?f.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,d,l,0,u):e.framebufferTexture2D(e.FRAMEBUFFER,p,d,l,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function pe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)fe(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?fe(i.__webglFramebuffer[0],t,0):fe(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),de(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),de(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let me=[];function he(e){return Math.min(l.maxSamples,e.samples)}function ge(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function _e(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(gn.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&St(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):Ct(`WebGLTextures: Unsupported texture color space:`,n)),t}function ve(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(m.width=e.naturalWidth||e.width,m.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(m.width=e.displayWidth,m.height=e.displayHeight):(m.width=e.width,m.height=e.height),m}this.allocateTextureUnit=function(){let e=F;return e>=l.maxTextures&&St(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+l.maxTextures),F+=1,e},this.resetTextureUnits=function(){F=0},this.getTextureUnits=function(){return F},this.setTextureUnits=function(e){F=e},this.setTexture2D=re,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?le(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?le(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ie,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ue(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&pe(t)},this.setupRenderTarget=function(t){let i=t.texture,a=r.get(t),o=r.get(i);t.addEventListener(`dispose`,N),j(t);let s=t.textures,c=t.isWebGLCubeRenderTarget===!0,l=s.length>1;if(l||(o.__webglTexture===void 0&&(o.__webglTexture=e.createTexture()),o.__version=i.version,d.memory.textures++),c){a.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){a.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)a.__webglFramebuffer[t][n]=e.createFramebuffer()}else a.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){a.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)a.__webglFramebuffer[t]=e.createFramebuffer()}else a.__webglFramebuffer=e.createFramebuffer();if(l)for(let t=0,n=s.length;t<n;t++){let n=r.get(s[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),d.memory.textures++)}if(t.samples>0&&ge(t)===!1){a.__webglMultisampledFramebuffer=e.createFramebuffer(),a.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,a.__webglMultisampledFramebuffer);for(let n=0;n<s.length;n++){let r=s[n];a.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,a.__webglColorRenderbuffer[n]);let i=u.convert(r.format,r.colorSpace),o=u.convert(r.type),c=O(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),l=he(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,a.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(a.__webglDepthRenderbuffer=e.createRenderbuffer(),de(a.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(c){n.bindTexture(e.TEXTURE_CUBE_MAP,o.__webglTexture),oe(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ue(a.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ue(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);w(i)?T(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(l){for(let i=0,o=s.length;i<o;i++){let o=s[i],c=r.get(o),l=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(l=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(l,c.__webglTexture),oe(l,o),ue(a.__webglFramebuffer,t,o,e.COLOR_ATTACHMENT0+i,l,0),w(o)&&T(l)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,o.__webglTexture),oe(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ue(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ue(a.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);w(i)?T(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&pe(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(w(a)&&a.mipmapsAutoUpdate===!0){let t=D(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),T(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ge(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=r.get(t),u=i.length>1;if(u)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,l.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),u){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,l.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),p===!0&&(me.length=0,me.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&me.push(c),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,me))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),u)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,l.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&p){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=pe,this.setupFrameBufferTexture=ue,this.useMultisampledRTT=ge,this.dispose=function(){for(let e of y){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ne(t):te(t))}y.clear(),g.clear()}}function b1(e,t){return{convert:function(n,r=``){let i,a=gn.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var x1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,S1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,C1=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new vc(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new fd({vertexShader:x1,fragmentShader:S1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new _s(new td(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},w1=class extends Et{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,u=null,d=null,f=null,p=null,h=null,g=typeof XRWebGLBinding<`u`,_=new C1,v={},b=t.getContextAttributes(),x=null,S=null,C=[],D=[],O=new B,k=null,A=null,j=new _f;j.viewport=new er;let ee=new _f;ee.viewport=new er;let M=[j,ee],N=new Cf,te=null,ne=null;function P(e){let t=D.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function F(){r.removeEventListener(`select`,P),r.removeEventListener(`selectstart`,P),r.removeEventListener(`selectend`,P),r.removeEventListener(`squeeze`,P),r.removeEventListener(`squeezestart`,P),r.removeEventListener(`squeezeend`,P),r.removeEventListener(`end`,F),r.removeEventListener(`inputsourceschange`,re);for(let e=0;e<C.length;e++){let t=D[e];t!==null&&(D[e]=null,C[e].disconnect(t))}te=null,ne=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(x),p=null,f=null,d=null,r=null,S=null,L.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(O.width,O.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}function re(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=D.indexOf(n);r>=0&&(D[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=D.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=D.length){D.push(n),r=e;break}else if(D[e]===null){D[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}function ie(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new ui,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new ui,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new ui,C[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&St(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&St(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return d===null&&g&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return h},this.getSession=function(){return r},this.setSession=async function(u){if((r=u)!==null){if(x=e.getRenderTarget(),r.addEventListener(`select`,P),r.addEventListener(`selectstart`,P),r.addEventListener(`selectend`,P),r.addEventListener(`squeeze`,P),r.addEventListener(`squeezestart`,P),r.addEventListener(`squeezeend`,P),r.addEventListener(`end`,F),r.addEventListener(`inputsourceschange`,re),b.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(O),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;b.depth&&(o=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=b.stencil?E:T,a=b.stencil?y:m);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};d=this.getBinding(),f=d.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new nr(f.textureWidth,f.textureHeight,{format:w,type:l,depthTexture:new gc(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new nr(p.framebufferWidth,p.framebufferHeight,{format:w,type:l,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),L.setContext(r),L.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),N.near=ee.near=j.near=t,N.far=ee.far=j.far=n,(te!==N.near||ne!==N.far)&&(r.updateRenderState({depthNear:N.near,depthFar:N.far}),te=N.near,ne=N.far),N.layers.mask=e.layers.mask|6,j.layers.mask=N.layers.mask&-5,ee.layers.mask=N.layers.mask&-3;let i=e.parent,a=N.cameras;ie(N,i);for(let e=0;e<a.length;e++)ie(a[e],i);N.projectionMatrix.copy(j.projectionMatrix),N.projectionMatrixInverse.copy(j.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=nn*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,N,i)},this.getCamera=function(){return N},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(N)},this.getCameraTexture=function(e){return v[e]};let I=null,L=new cp;L.setAnimationLoop(function(t,i){if(u=i.getViewerPose(c||a),h=i,u!==null){let t=u.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==N.cameras.length&&(N.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=d.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=M[n];o===void 0&&(o=new _f,o.layers.enable(n),o.viewport=new er,M[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(N.matrix.copy(o.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),i===!0&&N.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&g){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&g){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new vc,v[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=D[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}I&&I(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),h=null}),this.setAnimationLoop=function(e){I=e},this.dispose=function(){}}},T1=new H,E1=new fn;E1.set(-1,0,0,0,1,0,0,0,1);function e0(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(T1.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(E1),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,cd(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function t0(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?St(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):St(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var n0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),r0=null,i0=class{constructor(e={}){let{canvas:t=function(){let e=vt(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:s=!1,premultipliedAlpha:u=!0,preserveDrawingBuffer:d=!1,powerPreference:p=`default`,failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:b=!1,outputBufferType:x=l}=e;this.isWebGLRenderer=!0;let S;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);S=n.getContextAttributes().alpha}else S=a;let C=x,w=new Set([j,A,O]),T=new Set([l,m,f,y,_,v]),E=new Uint32Array(4),D=new Int32Array(4),ee={textures:[],min:[],max:[],resolution:[],intensity:[]},M=null,N=null,te=[],ne=[],P=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let F=this,re=!1,ie=null,I=null,L=null,ae=null;this._outputColorSpace=ut;let oe=0,se=0,ce=null,le=-1,ue=null,de=new er,fe=new er,pe=null,me=new hi(0),he=0,ge=t.width,_e=t.height,ve=1,ye=null,be=null,xe=new er(0,0,ge,_e),Se=new er(0,0,ge,_e),Ce=!1,we=new ac,Te=new sc,Ee=!1,et=!1,tt=new H,nt=new V,rt=new er,it={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},at=!1;function ot(){return ce===null?ve:1}let R=n;function st(e,n){return t.getContext(e,n)}let ct,lt,z,dt,ft,pt,mt,ht,gt,yt,xt,wt,Tt,Et,en,tn,nn,rn,an,on,sn,cn,B;try{let e={alpha:!0,depth:r,stencil:i,antialias:s,premultipliedAlpha:u,preserveDrawingBuffer:d,powerPreference:p,failIfMajorPerformanceCaveat:h};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,dn,!1),t.addEventListener(`webglcontextrestored`,fn,!1),t.addEventListener(`webglcontextcreationerror`,pn,!1),R===null){let t=`webgl2`;if((R=st(t,e))===null)throw st(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ln()}catch(e){throw t.removeEventListener(`webglcontextlost`,dn,!1),t.removeEventListener(`webglcontextrestored`,fn,!1),t.removeEventListener(`webglcontextcreationerror`,pn,!1),Ct(`WebGLRenderer: `+e.message),e}function ln(){ct=new pm(R),ct.init(),sn=new b1(R,ct),lt=new tm(R,ct,e,sn),z=new v1(R,ct),lt.reversedDepthBuffer&&b&&z.buffers.depth.setReversed(!0),I=R.createFramebuffer(),L=R.createFramebuffer(),ae=R.createFramebuffer(),dt=new gm(R),ft=new E_,pt=new y1(R,ct,z,ft,lt,sn,dt),mt=new fm(F),ht=new lp(R),cn=new Ep(R,ht),gt=new mm(R,ht,dt,cn),yt=new vm(R,gt,ht,cn,dt),rn=new _m(R,lt,pt),en=new nm(ft),xt=new T_(F,mt,ct,lt,cn,en),wt=new e0(F,ft),Tt=new r1,Et=new l1(ct),nn=new Tp(F,mt,z,yt,S,u),tn=new _1(F,yt,lt),B=new t0(R,dt,lt,z),an=new em(R,ct,dt),on=new hm(R,ct,dt),dt.programs=xt.programs,F.capabilities=lt,F.extensions=ct,F.properties=ft,F.renderLists=Tt,F.shadowMap=tn,F.state=z,F.info=dt}C!==1009&&(P=new bm(C,t.width,t.height,s,r,i));let un=new w1(F,R);function dn(e){e.preventDefault(),bt(`WebGLRenderer: Context Lost.`),re=!0}function fn(){bt(`WebGLRenderer: Context Restored.`),re=!1;let e=dt.autoReset,t=tn.enabled,n=tn.autoUpdate,r=tn.needsUpdate,i=tn.type;ln(),dt.autoReset=e,tn.enabled=t,tn.autoUpdate=n,tn.needsUpdate=r,tn.type=i}function pn(e){Ct(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function mn(e){let t=e.target;t.removeEventListener(`dispose`,mn),function(e){(function(e){let t=ft.get(e).programs;t!==void 0&&(t.forEach(function(e){xt.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&xt.releaseShaderCache(e)})(e),ft.remove(e)}(t)}function hn(e,t,n,r){ie!==null&&e.isNodeMaterial&&ie.setObject(r,e),Ee===!0&&en.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,tr(e,t,r),e.side=0,e.needsUpdate=!0,tr(e,t,r),e.side=2):tr(e,t,r)}this.xr=un,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let e=ct.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ct.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ve},this.setPixelRatio=function(e){e!==void 0&&e!==ve&&(ve=e,this.setSize(ge,_e,!1))},this.getSize=function(e){return e.set(ge,_e)},this.setSize=function(e,n,r=!0){un.isPresenting?St(`WebGLRenderer: Can't change size while VR device is presenting.`):(ge=e,_e=n,t.width=Math.floor(e*ve),t.height=Math.floor(n*ve),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),P!==null&&P.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ge*ve,_e*ve).floor()},this.setDrawingBufferSize=function(e,n,r){ge=e,_e=n,ve=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),P!==null&&P.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(C===1009)Ct(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){St(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}P.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(de)},this.getViewport=function(e){return e.copy(xe)},this.setViewport=function(e,t,n,r){e.isVector4?xe.set(e.x,e.y,e.z,e.w):xe.set(e,t,n,r),z.viewport(de.copy(xe).multiplyScalar(ot()).round())},this.getScissor=function(e){return e.copy(Se)},this.setScissor=function(e,t,n,r){e.isVector4?Se.set(e.x,e.y,e.z,e.w):Se.set(e,t,n,r),z.scissor(fe.copy(Se).multiplyScalar(ot()).round())},this.getScissorTest=function(){return Ce},this.setScissorTest=function(e){z.setScissorTest(Ce=e)},this.setOpaqueSort=function(e){ye=e},this.setTransparentSort=function(e){be=e},this.getClearColor=function(e){return e.copy(nn.getClearColor())},this.setClearColor=function(){nn.setClearColor(...arguments)},this.getClearAlpha=function(){return nn.getClearAlpha()},this.setClearAlpha=function(){nn.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(ce!==null){let t=ce.texture.format;e=w.has(t)}if(e){let e=ce.texture.type,t=T.has(e),n=nn.getClearColor(),r=nn.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(E[0]=i,E[1]=a,E[2]=o,E[3]=r,R.clearBufferuiv(R.COLOR,0,E)):(D[0]=i,D[1]=a,D[2]=o,D[3]=r,R.clearBufferiv(R.COLOR,0,D))}else r|=R.COLOR_BUFFER_BIT}t&&(r|=R.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&R.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),ie=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,dn,!1),t.removeEventListener(`webglcontextrestored`,fn,!1),t.removeEventListener(`webglcontextcreationerror`,pn,!1),P!==null&&P.dispose(),nn.dispose(),Tt.dispose(),Et.dispose(),pt.dispose(),ft.dispose(),mt.dispose(),yt.dispose(),gt.dispose(),cn.dispose(),B.dispose(),xt.dispose(),un.dispose(),un.removeEventListener(`sessionstart`,vn),un.removeEventListener(`sessionend`,yn),bn.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=it);let s=i.isMesh&&i.matrixWorld.determinantAffine()<0,c=function(e,t,n,r,i){t.isScene!==!0&&(t=it),pt.resetTextureUnits();let a=t.fog,s=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,c=ce===null?F.outputColorSpace:ce.isXRRenderTarget===!0?ce.texture.colorSpace:gn.workingColorSpace,l=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,u=mt.get(r.envMap||s,l),d=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,f=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),p=!!n.morphAttributes.position,m=!!n.morphAttributes.normal,h=!!n.morphAttributes.color,_=0;r.toneMapped&&(ce===null||ce.isXRRenderTarget===!0)&&(_=F.toneMapping);let v=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,y=v===void 0?0:v.length,b=ft.get(r),x=N.state.lights;if(Ee===!0&&(et===!0||e!==ue)){let t=e===ue&&r.id===le;en.setState(r,e,t)}let S=!1,C=!1;r.version===b.__version?b.needsLights&&b.lightsStateVersion!==x.state.version||i.isBatchedMesh&&b.batching===!1||!i.isBatchedMesh&&b.batching===!0||i.isBatchedMesh&&b.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&b.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&b.instancing===!1||!i.isInstancedMesh&&b.instancing===!0||i.isSkinnedMesh&&b.skinning===!1||!i.isSkinnedMesh&&b.skinning===!0||i.isInstancedMesh&&b.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&b.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&b.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&b.instancingMorph===!1&&i.morphTexture!==null?S=!0:b.envMap===u?r.fog===!0&&b.fog!==a||b.numClippingPlanes!==void 0&&(b.numClippingPlanes!==en.numPlanes||b.numIntersection!==en.numIntersection)?S=!0:b.vertexAlphas===d&&b.vertexTangents===f&&b.morphTargets===p&&b.morphNormals===m&&b.morphColors===h&&b.morphTargetsCount===y&&b.numLightProbeGrids===En(N.state.lightProbeGridArray)?(b.outputColorSpace!==c||b.toneMapping!==_)&&(C=!0):S=!0:S=!0:(S=!0,b.__version=r.version);let w=b.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=ft.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=tr(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,c,_):tr(r,t,i),ie&&r.isNodeMaterial&&ie.onUpdateProgram(r,w,b));let T=!1,E=!1,D=!1,O=w.getUniforms(),A=b.uniforms;if(z.useProgram(w.program)&&(D=E=T=!0),r.id!==le&&(le=r.id,E=!0),T||ue!==e){z.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),O.setValue(R,`projectionMatrix`,e.projectionMatrix),O.setValue(R,`viewMatrix`,e.matrixWorldInverse);let t=O.map.cameraPosition;t!==void 0&&t.setValue(R,nt.setFromMatrixPosition(e.matrixWorld)),lt.logarithmicDepthBuffer&&O.setValue(R,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&O.setValue(R,`isOrthographic`,e.isOrthographicCamera===!0),ue!==e&&(ue=e,D=E=!0)}if(b.needsLights&&(x.state.sunShadowMap.length>0&&O.setValue(R,`sunShadowMap`,x.state.sunShadowMap,pt),x.state.directionalShadowMap.length>0&&O.setValue(R,`directionalShadowMap`,x.state.directionalShadowMap,pt),x.state.spotShadowMap.length>0&&O.setValue(R,`spotShadowMap`,x.state.spotShadowMap,pt),x.state.pointShadowMap.length>0&&O.setValue(R,`pointShadowMap`,x.state.pointShadowMap,pt)),i.isSkinnedMesh){O.setOptional(R,i,`bindMatrix`),O.setOptional(R,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),O.setValue(R,`boneTexture`,e.boneTexture,pt))}i.isBatchedMesh&&(O.setOptional(R,i,`batchingTexture`),O.setValue(R,`batchingTexture`,i._matricesTexture,pt),O.setOptional(R,i,`batchingIdTexture`),O.setValue(R,`batchingIdTexture`,i._indirectTexture,pt),O.setOptional(R,i,`batchingColorTexture`),i._colorsTexture!==null&&O.setValue(R,`batchingColorTexture`,i._colorsTexture,pt));let j=n.morphAttributes;if((j.position!==void 0||j.normal!==void 0||j.color!==void 0)&&rn.update(i,n,w),(E||b.receiveShadow!==i.receiveShadow)&&(b.receiveShadow=i.receiveShadow,O.setValue(R,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),A.dfgLUT!==void 0&&(A.dfgLUT.value=(r0===null&&(r0=new ys(n0,16,16,k,g),r0.name=`DFG_LUT`,r0.minFilter=o,r0.magFilter=o,r0.wrapS=Ec,r0.wrapT=Ec,r0.generateMipmaps=!1,r0.needsUpdate=!0),r0)),E){if(O.setValue(R,`toneMappingExposure`,F.toneMappingExposure),b.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(A,D),a&&r.fog===!0&&wt.refreshFogUniforms(A,a),wt.refreshMaterialUniforms(A,r,ve,_e,N.state.transmissionRenderTarget[e.id]),b.needsLights&&b.numLightProbeGrids>0){let e=ee,t=0;for(let n of N.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;A.probesSH.value=e.textures,A.probesMin.value=e.min,A.probesMax.value=e.max,A.probesResolution.value=e.resolution,A.probesIntensity.value=e.intensity}e_.upload(R,rr(b),A,pt)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(e_.upload(R,rr(b),A,pt),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&O.setValue(R,`center`,i.center),O.setValue(R,`modelViewMatrix`,i.modelViewMatrix),O.setValue(R,`normalMatrix`,i.normalMatrix),O.setValue(R,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];B.update(n,w),B.bind(n,w)}}return w}(e,t,n,r,i);z.setMaterial(r,s);let l=n.index,u=1;if(r.wireframe===!0){if((l=gt.getWireframeAttribute(n))===void 0)return;u=2}let d=n.drawRange,f=n.attributes.position,p=d.start*u,m=(d.start+d.count)*u;a!==null&&(p=Math.max(p,a.start*u),m=Math.min(m,(a.start+a.count)*u)),l===null?f!=null&&(p=Math.max(p,0),m=Math.min(m,f.count)):(p=Math.max(p,0),m=Math.min(m,l.count));let h=m-p;if(h<0||h===1/0)return;cn.setup(i,r,c,n,l);let _,v=an;if(l!==null&&(_=ht.get(l),(v=on).setIndex(_)),i.isMesh)r.wireframe===!0?(z.setLineWidth(r.wireframeLinewidth*ot()),v.setMode(R.LINES)):v.setMode(R.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),z.setLineWidth(e*ot()),i.isLineSegments?v.setMode(R.LINES):i.isLineLoop?v.setMode(R.LINE_LOOP):v.setMode(R.LINE_STRIP)}else i.isPoints?v.setMode(R.POINTS):i.isSprite&&v.setMode(R.TRIANGLES);if(i.isBatchedMesh){if(ct.get(`WEBGL_multi_draw`))v.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=l?ht.get(l).bytesPerElement:1,o=ft.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(R,`_gl_DrawID`,r),v.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)v.renderInstances(p,h,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);v.renderInstances(p,h,t)}else v.render(p,h)},this.compile=function(e,t,n=null){n===null&&(n=e),ie!==null&&ie.renderStart(e,t,n),N=Et.get(n),N.init(t),ne.push(N),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(N.pushLight(e),e.castShadow&&N.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(N.pushLight(e),e.castShadow&&N.pushShadow(e))}),N.setupLights(),ie!==null&&ie.updateLights(N.state.lightsArray),et=this.localClippingEnabled,(Ee=en.init(this.clippingPlanes,et))===!0&&en.setGlobalState(this.clippingPlanes,t),ie!==null&&tn.render(N.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];hn(o,n,t,e),r.add(o)}else hn(i,n,t,e),r.add(i)}}),N=ne.pop(),ie!==null&&ie.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=ft.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ct.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let _n=null;function vn(){bn.stop()}function yn(){bn.start()}let bn=new cp;function xn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)N.pushLight(e),e.castShadow&&N.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?Te:we;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&rt.setFromMatrixPosition(e.matrixWorld).applyMatrix4(tt);let i=yt.update(e),a=e.material;a.visible&&M.push(e,i,a,n,rt.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?Te:we;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=yt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),rt.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),rt.copy(e.boundingSphere.center)),rt.applyMatrix4(e.matrixWorld).applyMatrix4(tt)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&M.push(e,i,c,n,rt.z,s,t)}}else a.visible&&M.push(e,i,a,n,rt.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)xn(i[e],t,n,r)}function Sn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;N.setupLightsView(n),Ee===!0&&en.setGlobalState(F.clippingPlanes,n),r&&z.viewport(de.copy(r)),i.length>0&&wn(i,t,n),a.length>0&&wn(a,t,n),o.length>0&&wn(o,t,n),z.buffers.depth.setTest(!0),z.buffers.depth.setMask(!0),z.buffers.color.setMask(!0),z.setPolygonOffset(!1)}function Cn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(N.state.transmissionRenderTarget[r.id]===void 0){let e=ct.has(`EXT_color_buffer_half_float`)||ct.has(`EXT_color_buffer_float`);N.state.transmissionRenderTarget[r.id]=new nr(1,1,{generateMipmaps:!0,type:e?g:l,minFilter:c,samples:Math.max(4,lt.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:gn.workingColorSpace})}let a=N.state.transmissionRenderTarget[r.id],o=r.viewport||de;a.setSize(o.z*F.transmissionResolutionScale,o.w*F.transmissionResolutionScale);let s=F.getRenderTarget(),u=F.getActiveCubeFace(),d=F.getActiveMipmapLevel();F.setRenderTarget(a),F.getClearColor(me),(he=F.getClearAlpha())<1&&F.setClearColor(0xffffff,.5),F.clear(),at&&nn.render(n);let f=F.toneMapping;F.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),N.setupLightsView(r),Ee===!0&&en.setGlobalState(F.clippingPlanes,r),wn(e,n,r),pt.updateMultisampleRenderTarget(a),pt.updateRenderTargetMipmap(a),ct.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Tn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(pt.updateMultisampleRenderTarget(a),pt.updateRenderTargetMipmap(a))}F.setRenderTarget(s,u,d),F.setClearColor(me,he),p!==void 0&&(r.viewport=p),F.toneMapping=f}function wn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Tn(o,t,n,s,l,c)}}function Tn(e,t,n,r,i,a){ie!==null&&i.isNodeMaterial&&ie.setObject(e,i),e.onBeforeRender(F,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(F,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,F.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,F.renderBufferDirect(n,t,r,i,e,a),i.side=2):F.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(F,t,n,r,i,a)}function En(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function tr(e,t,n){t.isScene!==!0&&(t=it);let r=ft.get(e),i=N.state.lights,a=N.state.shadowsArray,o=i.state.version,s=xt.getParameters(e,i.state,a,t,n,N.state.lightProbeGridArray),c=xt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=mt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,mn),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return ir(e,s),d}else s.uniforms=xt.getUniforms(e),ie!==null&&e.isNodeMaterial&&ie.build(e,n,s),e.onBeforeCompile(s,F),d=xt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=en.uniform),ir(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=En(N.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function rr(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=e_.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function ir(e,t){let n=ft.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ar(e){let t=ft.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=lt.textureFormatReadable(e.format),t.__typeReadable=lt.textureTypeReadable(e.type)),t}bn.setAnimationLoop(function(e){_n&&_n(e)}),typeof self<`u`&&bn.setContext(self),this.setAnimationLoop=function(e){_n=e,un.setAnimationLoop(e),e===null?bn.stop():bn.start()},un.addEventListener(`sessionstart`,vn),un.addEventListener(`sessionend`,yn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){Ct(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(re===!0)return;ie!==null&&ie.renderStart(e,t);let n=un.enabled===!0&&un.isPresenting===!0,r=P!==null&&(ce===null||n)&&P.begin(F,ce);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),un.enabled===!0&&un.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(un.cameraAutoUpdate===!0&&un.updateCamera(t),t=un.getCamera()),e.isScene===!0&&e.onBeforeRender(F,e,t,ce),N=Et.get(e,ne.length),N.init(t),N.state.textureUnits=pt.getTextureUnits(),ne.push(N),tt.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?Te.setFromArrayCamera(t):we.setFromProjectionMatrix(tt,_t,t.reversedDepth),et=this.localClippingEnabled,Ee=en.init(this.clippingPlanes,et),M=Tt.get(e,te.length),M.init(),te.push(M),this.info.render.frame++,un.enabled===!0&&un.isPresenting===!0){let e=F.xr.getDepthSensingMesh();e!==null&&xn(e,t,-1/0,F.sortObjects)}xn(e,t,0,F.sortObjects),M.finish(),ie!==null&&ie.updateLights(N.state.lightsArray),F.sortObjects===!0&&M.sort(ye,be),(at=un.enabled===!1||un.isPresenting===!1||un.hasDepthSensing()===!1)&&nn.addToRenderList(M,e),this.info.autoReset===!0&&this.info.reset(),Ee===!0&&en.beginShadows();let i=N.state.shadowsArray;if(tn.render(i,e,t),Ee===!0&&en.endShadows(),(r&&P.hasRenderPass())===!1){let n=M.opaque,r=M.transmissive;if(N.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)Cn(n,r,e,i[t]);at&&nn.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Sn(M,e,n,n.viewport)}}else r.length>0&&Cn(n,r,e,t),at&&nn.render(e),Sn(M,e,t)}ce!==null&&se===0&&(pt.updateMultisampleRenderTarget(ce),pt.updateRenderTargetMipmap(ce)),r&&P.end(F),e.isScene===!0&&e.onAfterRender(F,e,t),cn.resetDefaultState(),le=-1,ue=null,ne.pop(),ne.length>0?(N=ne[ne.length-1],pt.setTextureUnits(N.state.textureUnits),Ee===!0&&en.setGlobalState(F.clippingPlanes,N.state.camera)):N=null,te.pop(),M=te.length>0?te[te.length-1]:null,ie!==null&&ie.renderEnd()},this.getActiveCubeFace=function(){return oe},this.getActiveMipmapLevel=function(){return se},this.getRenderTarget=function(){return ce},this.setRenderTargetTextures=function(e,t,n){let r=ft.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),ft.get(e.texture).__webglTexture=t,ft.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=ft.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){ce=e,oe=t,se=n;let r=null,i=!1,a=!1;if(e){let o=ft.get(e);if(o.__useDefaultFramebuffer!==void 0){z.bindFramebuffer(R.FRAMEBUFFER,o.__webglFramebuffer),de.copy(e.viewport),fe.copy(e.scissor),pe=e.scissorTest,z.viewport(de),z.scissor(fe),z.setScissorTest(pe),le=-1;return}if(o.__webglFramebuffer===void 0)pt.setupRenderTarget(e);else if(o.__hasExternalTextures)pt.rebindTextures(e,ft.get(e.texture).__webglTexture,ft.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&ft.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);pt.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=ft.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&pt.useMultisampledRTT(e)===!1?ft.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,de.copy(e.viewport),fe.copy(e.scissor),pe=e.scissorTest}else de.copy(xe).multiplyScalar(ve).round(),fe.copy(Se).multiplyScalar(ve).round(),pe=Ce;if(n!==0&&(r=I),z.bindFramebuffer(R.FRAMEBUFFER,r)&&z.drawBuffers(e,r),z.viewport(de),z.scissor(fe),z.setScissorTest(pe),i){let r=ft.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=ft.get(e.textures[r]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=ft.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,t.__webglTexture,n)}le=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){Ct(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=ft.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=z.getBoundFramebuffer(R.READ_FRAMEBUFFER);z.bindFramebuffer(R.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let u=ar(o);if(u.__formatReadable===!1){Ct(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){Ct(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&R.readPixels(t,n,r,i,sn.convert(c),sn.convert(l),a)}finally{z.bindFramebuffer(R.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=ft.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=z.getBoundFramebuffer(R.READ_FRAMEBUFFER);z.bindFramebuffer(R.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let f=ar(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,p),R.bufferData(R.PIXEL_PACK_BUFFER,a.byteLength,R.STREAM_READ),R.readPixels(t,n,r,i,sn.convert(u),sn.convert(d),0),R.bindBuffer(R.PIXEL_PACK_BUFFER,null),z.bindFramebuffer(R.READ_FRAMEBUFFER,o);let m=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(R,m,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,p),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,a),R.bindBuffer(R.PIXEL_PACK_BUFFER,null),R.deleteBuffer(p),R.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;pt.setTexture2D(e,0),z.activeTexture(R.TEXTURE0),R.copyTexSubImage2D(R.TEXTURE_2D,n,0,0,o,s,i,a),z.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=sn.convert(t.format),_=sn.convert(t.type),v;t.isData3DTexture?(pt.setTexture3D(t,0),v=R.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(pt.setTexture2DArray(t,0),v=R.TEXTURE_2D_ARRAY):(pt.setTexture2D(t,0),v=R.TEXTURE_2D),z.activeTexture(R.TEXTURE0),z.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,t.flipY),z.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),z.pixelStorei(R.UNPACK_ALIGNMENT,t.unpackAlignment);let y=z.getParameter(R.UNPACK_ROW_LENGTH),b=z.getParameter(R.UNPACK_IMAGE_HEIGHT),x=z.getParameter(R.UNPACK_SKIP_PIXELS),S=z.getParameter(R.UNPACK_SKIP_ROWS),C=z.getParameter(R.UNPACK_SKIP_IMAGES);z.pixelStorei(R.UNPACK_ROW_LENGTH,h.width),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,h.height),z.pixelStorei(R.UNPACK_SKIP_PIXELS,l),z.pixelStorei(R.UNPACK_SKIP_ROWS,u),z.pixelStorei(R.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=ft.get(e),r=ft.get(t),h=ft.get(n.__renderTarget),g=ft.get(r.__renderTarget);z.bindFramebuffer(R.READ_FRAMEBUFFER,h.__webglFramebuffer),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,ft.get(e).__webglTexture,i,d+n),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,ft.get(t).__webglTexture,a,m+n)),R.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,R.DEPTH_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||ft.has(e)){let n=ft.get(e),r=ft.get(t);z.bindFramebuffer(R.READ_FRAMEBUFFER,L),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,ae);for(let e=0;e<c;e++)w?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,n.__webglTexture,i),T?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,r.__webglTexture,a),i===0?T?R.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):R.copyTexSubImage2D(v,a,f,p,l,u,o,s):R.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,R.COLOR_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?R.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h);z.pixelStorei(R.UNPACK_ROW_LENGTH,y),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,b),z.pixelStorei(R.UNPACK_SKIP_PIXELS,x),z.pixelStorei(R.UNPACK_SKIP_ROWS,S),z.pixelStorei(R.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&R.generateMipmap(v),z.unbindTexture()},this.initRenderTarget=function(e){ft.get(e).__webglFramebuffer===void 0&&pt.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?pt.setTextureCube(e,0):e.isData3DTexture?pt.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?pt.setTexture2DArray(e,0):pt.setTexture2D(e,0),z.unbindTexture()},this.resetState=function(){oe=0,se=0,ce=null,z.reset(),cn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return _t}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=gn._getDrawingBufferColorSpace(e),t.unpackColorSpace=gn._getUnpackColorSpace()}},a0=4096,o0=2048,s0=40960,c0={x:0,z:905,yaw:0},l0=[{id:`flowers`,name:`花海`,x:-430,z:290,r:230},{id:`tree`,name:`孤樹丘`,x:390,z:210,r:150},{id:`creek`,name:`溪谷`,x:260,z:-480,r:160},{id:`wind`,name:`風口稜線`,x:1290,z:330,r:220},{id:`pasture`,name:`舊牧場`,x:-1200,z:520,r:260},{id:`lake`,name:`湖邊`,x:-1010,z:-600,r:240},{id:`stones`,name:`巨石原`,x:720,z:-1270,r:220}],u0=Object.fromEntries(l0.map(e=>[e.id,[e.x,e.z]]));u0.flowers,u0.pasture,u0.flowers,u0.tree,u0.wind,u0.tree,u0.creek,u0.stones,u0.pasture,u0.lake,u0.wind,u0.stones,u0.wind;var d0=[{id:`t1`,name:`稜線下花海`,from:[0,880],to:[-430,290]},{id:`t2`,name:`風口俯衝`,from:[1290,300],to:[260,-470]},{id:`t3`,name:`越溪到湖`,from:[390,190],to:[-1e3,-590]}],f0=[[-905,432,95,42,1.1,.74],[-1125,-110,110,48,.25,.8],[-610,-560,105,38,1.35,.44],[-395,-545,120,50,1.75,.84],[-120,-520,90,40,1.4,.44],[440,-805,110,48,.5,.86],[590,-1050,80,38,.3,.44],[812,-985,110,45,.2,.82],[930,-640,100,52,-.35,.44],[1035,-350,120,50,.15,.88],[1185,45,90,60,.9,.8],[1e3,292,40,150,.1,.84],[665,250,34,112,-.25,.44],[250,250,34,100,.2,.78]];function p0(e){let t=e>>>0||1;return()=>{t|=0,t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}var G=(e,t,n)=>e<t?t:e>n?n:e,K=e=>e<0?0:e>1?1:e,q=(e,t,n)=>e+(t-e)*n,J=(e,t,n)=>{let r=K((n-e)/(t-e));return r*r*(3-2*r)},m0=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-n*r));function h0(e,t,n=0){let r=Math.imul(e|0,374761393)^Math.imul(t|0,668265263)^Math.imul(n|0,0x4bf19f61);return r=Math.imul(r^r>>>13,0x4bf19f61),r^=r>>>16,(((r=Math.imul(r,0x85ebca6b))^r>>>13)>>>0)/4294967296}var g0=[],_0=[];for(let e=0;e<256;e++)g0[e]=Math.cos(e/256*Math.PI*2),_0[e]=Math.sin(e/256*Math.PI*2);function v0(e,t,n=0){let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*a*(a*(a*6-15)+10),c=o*o*o*(o*(o*6-15)+10),l=(e,t,r,i)=>{let a=h0(e,t,n)*256|0;return g0[a]*r+_0[a]*i},u=l(r,i,a,o),d=l(r+1,i,a-1,o),f=l(r,i+1,a,o-1),p=l(r+1,i+1,a-1,o-1);return(u+(d-u)*s+(f-u)*c+(u-d-f+p)*s*c)*1.5}function y0(e,t,n=5,r=0,i=.5,a=2.03){let o=1,s=0,c=0;for(let l=0;l<n;l++){s+=o*v0(e,t,r+l*17),c+=o,o*=i;let n=e*a*.8-t*a*.6;t=e*a*.6+t*a*.8,e=n}return s/c}function b0(e,t,n=5,r=0){let i=1,a=0,o=0,s=1;for(let c=0;c<n;c++){let n=1-Math.abs(v0(e,t,r+c*31));n*=n*s,s=K(n*1.6),a+=n*i,o+=i,i*=.5;let l=(e*.8-t*.6)*2.07;t=(e*.6+t*.8)*2.07,e=l}return a/o}function x0(e,t,n,r){let i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=o*o,l=c*o,u=s*s,d=u*s,f=(1-3*o+3*c-l)/6,p=(4-6*c+3*l)/6,m=(1+3*o+3*c-3*l)/6,h=l/6,g=(1-3*s+3*u-d)/6,_=(4-6*u+3*d)/6,v=(1+3*s+3*u-3*d)/6,y=d/6,b=t-1,x=e=>e<0?0:e>b?b:e,S=x(i-1),C=x(i),w=x(i+1),T=x(i+2),E=n=>{let r=x(n)*t;return e[r+S]*f+e[r+C]*p+e[r+w]*m+e[r+T]*h};return E(a-1)*g+E(a)*_+E(a+1)*v+E(a+2)*y}function S0(e,t,n,r){let i=t*t,a=new Uint16Array(i),o=new Float32Array(i),s=(r-n)/65535;for(let r=0;r<i;r++){let c=r%t,l=e[r]|e[i+r]<<8,u=c?a[r-1]:0,d=r>=t?a[r-t]:0,f=c&&r>=t?a[r-t-1]:0;a[r]=l+u+d-f,o[r]=n+a[r]*s}return o}var C0=class{constructor({height:e,far:t,cover:n,shore:r,world:i}){this.world=i,this.h=S0(e,o0,i.lo,i.hi),this.f=S0(t,512,i.flo,i.fhi),this.detail=function(){let e=new Float32Array(65536),t=(e,t,n,r)=>{let i=e/256,a=t/256,o=(e,t)=>v0(e*n,t*n,r);return o(i,a)*(1-i)*(1-a)+o(i-1,a)*i*(1-a)+o(i,a-1)*(1-i)*a+o(i-1,a-1)*i*a};for(let n=0;n<256;n++)for(let r=0;r<256;r++)e[n*256+r]=t(r,n,9,1)*.03+t(r,n,23,2)*.014+t(r,n,51,3)*.005;return e}();let a=this.coverN=i.coverN,o=a*a,s=this.cover=new Uint8Array(o*4);for(let e=0;e<4;e++)for(let t=0;t<o;t++)s[t*4+e]=n[e*o+t]+(t%a?s[(t-1)*4+e]:0)&255;let c=this.yellow=new Uint8Array(o),l=a0/a;for(let[e,t,n,r,i,o]of f0){let u=Math.max(n,r)*1.5,d=Math.cos(i),f=Math.sin(i),p=Math.max(0,Math.floor((e-u+a0/2)/l)),m=Math.min(a-1,Math.ceil((e+u+a0/2)/l)),h=Math.max(0,Math.floor((t-u+a0/2)/l)),g=Math.min(a-1,Math.ceil((t+u+a0/2)/l));for(let i=h;i<=g;i++)for(let u=p;u<=m;u++){let p=(u+.5)*l-a0/2,m=(i+.5)*l-a0/2,h=((p-e)*f-(m-t)*d)/n,g=((p-e)*d+(m-t)*f)/r+.3*Math.sin(h*2.6+e),_=Math.hypot(h,g)+.2*Math.sin(p*.071+t)*Math.cos(m*.063+e)+.13*Math.sin(p*.19+m*.13+e),v=Math.min(1,Math.max(0,(1.02-_)/.42)),y=(i*a+u)*4;v<=0||(s[y+3]=Math.max(s[y+3],Math.round(255*o*Math.min(1,v*1.7))),s[y+2]=Math.round(s[y+2]+(Math.min(s[y+2],o<.45?78:96)-s[y+2])*.85*v),o<.45&&(c[i*a+u]=Math.max(c[i*a+u],Math.round(255*Math.min(1,v*1.7)))))}}let u=this.shore=new Uint8Array(o);for(let e=0;e<o;e++)u[e]=r[e]+(e%a?u[e-1]:0)&255;this.lake=i.lake,this.creekGrid=new Map;let d=this.creekGrid,f=i.creek;for(let e=0;e<f.length-1;e++){let[t,n]=f[e];for(let r=-1;r<=1;r++)for(let i=-1;i<=1;i++){let a=Math.floor(t/16)+r+`,`+(Math.floor(n/16)+i);d.has(a)||d.set(a,[]),d.get(a).push(e)}}this.obst=new Map;let p=(e,t,n,r,i)=>{let a=Math.floor(e/16)+`,`+Math.floor(t/16);this.obst.has(a)||this.obst.set(a,[]),this.obst.get(a).push({x:e,z:t,r:n,h:r,kind:i})};for(let e of i.trees)p(e[0],e[1],.26*e[2]+.05,5,`tree`);for(let e of i.rocks)e[2]>.42&&p(e[0],e[1],e[2]*.8,e[2]*1.1,`rock`);this.shrubs=this.makeShrubs();for(let e of this.shrubs)p(e[0],e[1],.95*e[2],1.9*e[2],`bush`)}makeShrubs(){let e=4711,t=()=>{e=e+0x6d2b79f5|0;let t=Math.imul(e^e>>>15,1|e);return(((t=t+Math.imul(t^t>>>7,61|t)^t)^t>>>14)>>>0)/4294967296},n=[],r={},i=[...this.world.trees.map(e=>[e[0],e[1],5.5]),...this.world.rocks.filter(e=>e[2]>.8).map(e=>[e[0],e[1],e[2]+3])],a=(e,t,n)=>Math.abs(e)>1960||Math.abs(t)>1960||this.water(e,t)>this.height(e,t)-.35||(this.coverAt(e,t,r),r.pathDist<n||r.flower>.45)?!1:this.normal(e,t).y>.93&&!((e,t)=>d0.some(({from:[n,r],to:[i,a]})=>{let o=i-n,s=a-r,c=Math.max(0,Math.min(1,((e-n)*o+(t-r)*s)/(o*o+s*s)));return Math.hypot(e-n-o*c,t-r-s*c)<8}))(e,t)&&!i.some(n=>Math.abs(n[0]-e)<n[2]&&Math.hypot(n[0]-e,n[1]-t)<n[2])&&Math.hypot(e-c0.x,t-c0.z)>90&&!l0.some(n=>Math.hypot(e-n.x,t-n.z)<(n.id===`creek`?30:n.r*.5)),o=[c0,c0,...[0,4,5,2,6,3,1].map(e=>l0[e])];for(let e=0;e<6e4&&n.length<2400;e++){let r=(t()-.5)*3900,i=(t()-.5)*3900;if(e&1){let e=t()*8|0,n=t(),a=(t()-.5)*(e<2?700:320),s=o[e],c=o[Math.max(2,e+1)],l=Math.hypot(c.x-s.x,c.z-s.z);r=s.x+(c.x-s.x)*n-(c.z-s.z)/l*a,i=s.z+(c.z-s.z)*n+(c.x-s.x)/l*a}let s=v0(r/170,i/170,91)*.65+v0(r/60,i/60,92)*.35;if(t()>(s+.2)*1.1||!a(r,i,7))continue;let c=1+Math.floor(t()*t()*8),l=t();for(let e=0;e<c;e++){let o=t()*6.283,s=e?1.6+2.2*Math.sqrt(e)*(.6+t()):0,c=r+Math.cos(o)*s,u=i+Math.sin(o)*s;(!e||a(c,u,5)&&!n.some(e=>Math.hypot(e[0]-c,e[1]-u)<1.5*e[2]))&&n.push([c,u,(e?.78:.95)+.6*t()*t(),t()*6.283,l])}}return n}macro(e,t){let n=(e+a0/2)/2-.5,r=(t+a0/2)/2-.5;return n>2&&r>2&&n<2045&&r<2045?x0(this.h,o0,n,r):x0(this.f,512,(e+s0/2)/80-.5,(t+s0/2)/80-.5)}det(e,t){let n=e/32*256-.5,r=t/32*256-.5,i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=this.detail,l=c[(a&255)*256+(i&255)],u=c[(a&255)*256+(i+1&255)],d=c[(a+1&255)*256+(i&255)],f=c[(a+1&255)*256+(i+1&255)];return l+(u-l)*o+(d-l)*s+(l-u-d+f)*o*s}height(e,t){return this.macro(e,t)+this.det(e,t)}normal(e,t,n={x:0,y:1,z:0},r=.5){let i=(this.macro(e-r,t)-this.macro(e+r,t))/(2*r),a=(this.macro(e,t-r)-this.macro(e,t+r))/(2*r),o=1/Math.hypot(i,1,a);return n.x=i*o,n.y=o,n.z=a*o,n}coverAt(e,t,n={}){let r=this.coverN,i=(e+a0/2)/a0*r-.5,a=(t+a0/2)/a0*r-.5,o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=e=>e<0?0:e>=r?r-1:e,d=this.cover,f=e=>{let t=d[(u(s)*r+u(o))*4+e],n=d[(u(s)*r+u(o+1))*4+e],i=d[(u(s+1)*r+u(o))*4+e],a=d[(u(s+1)*r+u(o+1))*4+e];return(t+(n-t)*c+(i-t)*l+(t-n-i+a)*c*l)/255};return n.pathDist=f(0)*12,n.moist=f(1),n.grass=f(2),n.flower=f(3),n}water(e,t){let n=this.lake,r=-1/0;Math.hypot(e-n.x,t-n.z)<n.r+150&&(r=n.level);let i=this.creekGrid.get(Math.floor(e/16)+`,`+Math.floor(t/16));if(i){let n=this.world.creek,a=1e9;for(let o of i){let i=n[o],s=n[o+1],c=s[0]-i[0],l=s[1]-i[1],u=Math.max(0,Math.min(1,((e-i[0])*c+(t-i[1])*l)/(c*c+l*l))),d=Math.hypot(e-i[0]-c*u,t-i[1]-l*u),f=i[3]*1.35;d<a&&d<f&&(a=d,r=Math.max(r,i[2]+(s[2]-i[2])*u))}}return r}obstacles(e,t,n,r){let i=Math.floor(e/16),a=Math.floor(t/16);for(let o=-1;o<=1;o++)for(let s=-1;s<=1;s++){let c=this.obst.get(i+o+`,`+(a+s));if(c)for(let i of c)Math.hypot(i.x-e,i.z-t)<i.r+n&&r(i)}}};async function w0(e=`./world/`){let t=async t=>{let n=await fetch(e+t),r=new Uint8Array(await n.arrayBuffer());return r[0]===31&&r[1]===139&&(r=new Uint8Array(await new Response(new Blob([r]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer())),r},[n,r,i,a,o]=await Promise.all([t(`height.bin`),t(`far.bin`),t(`cover.bin`),t(`shore.bin`),fetch(e+`world.json`).then(e=>e.json())]);return new C0({height:n,far:r,cover:i,shore:a,world:o})}var T0=(e=0,t=0,n=0)=>({value:new V(e,t,n)}),E0=e=>({value:e}),Y={uTime:E0(0),uCam:T0(),uSunDir:T0(0,1,0),uSunCol:T0(),uTrueSun:T0(0,1,0),uMoonDir:T0(0,-1,0),uNight:E0(0),uAmbK:E0(1),uAmbT:T0(1,1,1),uTwK:E0(0),uFarK:E0(0),uExposure:E0(1),tH:E0(null),tF:E0(null),tC:E0(null),tW:E0(null),tD:E0(null),tN:E0(null),tN2:E0(null),tSlope:E0(null),tSky:E0(null),tTrans:E0(null),tAmb:E0(null),uHaze:E0(3e-5),uMist:E0(0),uMistH:E0(40),uFogTint:T0(1,1,1),tShadow:E0(null),uShM:{value:[0,1,2,3].map(()=>new H)},uShR:{value:new er(8,32,120,420)},uShOn:E0(1),uIslP:{value:Array.from({length:8},()=>new er)},uIslR:{value:Array.from({length:8},()=>new er(1,1,1,0))},tIslS:E0(null),uIslX:T0(1,0,0),uIslY:T0(0,1,0),uIslS:{value:Array.from({length:8},()=>new er(0,0,0,1))},uCloud:{value:new er(.42,0,0,1900)},uWind:{value:new er(.8,.6,1,0)},tTramp:E0(null),uTramp:{value:new er(0,0,1/96,0)},uCoreGlow:T0(),uWet:E0(0),uPulse:{value:new er(0,0,0,0)}},ev=`
precision highp float; precision highp sampler2D; precision highp sampler2DShadow;
#define PI 3.14159265
uniform vec3 uAmbT;uniform float uTwK;uniform float uTime,uNight,uAmbK,uFarK,uHaze,uMist,uMistH,uShOn,uWet; uniform vec3 uCam,uSunDir,uSunCol,uTrueSun,uMoonDir,uFogTint,uCoreGlow;
uniform sampler2D tH,tF,tC,tW,tD,tN,tN2,tSlope,tSky,tAmb,tTramp,tIslS; uniform sampler2DShadow tShadow;
uniform mat4 uShM[4]; uniform vec4 uShR,uCloud,uWind,uTramp,uPulse; uniform vec4 uIslP[8],uIslR[8],uIslS[8]; uniform vec3 uIslX,uIslY;
float sat(float x){return clamp(x,0.,1.);} vec3 sat3(vec3 x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float h1(uint s){return float(pcg(s))*(1./4294967296.);}
vec4 h4(uvec2 p){uint a=pcg(p.x+pcg(p.y));uint b=pcg(a),c=pcg(b),d=pcg(c);return vec4(a,b,c,d)*(1./4294967296.);}
vec4 h4i(ivec2 p){return h4(uvec2(p+ivec2(1<<20)));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec4 bspl(sampler2D t,vec2 uv,float n){vec2 p=uv*n-.5,i=floor(p),f=p-i,f2=f*f,f3=f2*f;
 vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3;
 vec2 a=(i-.5+w1/g0)/n,b=(i+1.5+w3/g1)/n; // 四次雙線性
 return g0.y*(g0.x*textureLod(t,a,0.)+g1.x*textureLod(t,vec2(b.x,a.y),0.))+g1.y*(g0.x*textureLod(t,vec2(a.x,b.y),0.)+g1.x*textureLod(t,b,0.));}
float macroH(vec2 p){vec2 u=p/${a0}.+.5;vec2 q=abs(p);if(max(q.x,q.y)<${a0/2-8}.)return bspl(tH,u,${o0}.).r;return bspl(tF,p/${s0}.+.5,512.).r;}
float detH(vec2 p){return textureLod(tD,p/32.,0.).r;}
float groundH(vec2 p){return macroH(p)+detH(p);}
vec3 groundN(vec2 p){vec2 q=abs(p);vec2 s;if(max(q.x,q.y)<${a0/2-8}.)s=textureLod(tSlope,p/${a0}.+.5,0.).rg;else{float e=60.;s=vec2(macroH(p+vec2(e,0))-macroH(p-vec2(e,0)),macroH(p+vec2(0,e))-macroH(p-vec2(0,e)))/(2.*e);}return normalize(vec3(-s.x,1.,-s.y));}
vec4 cover(vec2 p){vec2 q=abs(p);vec4 c=textureLod(tC,p/${a0}.+.5,0.);float e=smoothstep(1900.,2040.,max(q.x,q.y));return mix(c,vec4(1.,.5,.6,.05),e);}
// 離水邊的距離（公尺，負值在水裡，最多 12）
float shoreD(vec2 p){return textureLod(tW,p/4096.+.5,0.).r*16.-4.;}
float yellowF(vec2 p){return textureLod(tW,p/4096.+.5,0.).g;}/* 黃花的範圍 */
// 結局的光波：三圈往外擴散，草尖先亮
/* 河床卵石一層：一顆顆圓石疊在 b 上，石縫留給底下那層；k 是疏密 */vec3 cobble(vec3 b,vec2 p,float s,float k){vec2 c=p/s;ivec2 i=ivec2(floor(c));float a=9.;vec4 hh=vec4(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 q=i+ivec2(x,y);vec4 h=h4i(q);if(h.x>k)continue;vec2 e=vec2(q)+.1+.8*vec2(h.y,fract(h.x*7.3))-c;float t=h.z*3.14,cs=cos(t),sn=sin(t);e=vec2(e.x*cs+e.y*sn,(e.y*cs-e.x*sn)*(1.15+.55*h.w));float r=length(e)/(.34+.26*fract(h.w*5.7));if(r<a){a=r;hh=h;}}float m=smoothstep(1.,.88,a);vec3 g=mix(vec3(.15,.145,.125),vec3(.33,.30,.25),hh.w);g=mix(g,vec3(.27,.19,.12),step(.82,fract(hh.z*3.7))*.6);g*=.42+.66*sqrt(max(0.,1.-a*a*.92));return mix(b*mix(1.,.55,smoothstep(1.45,.9,a)),g,m);}
vec3 pulse(vec2 p){if(uPulse.w<=0.)return vec3(0);float d=distance(p,uPulse.xy),s=0.;for(int i=0;i<3;i++){float r=uPulse.z-float(i)*130.;if(r<0.)continue;float x=(d-r)/(3.+r*.035);s+=exp(-x*x)*(1.-.25*float(i))+.055*(1.-smoothstep(-1.,0.,x))*exp(min(x,0.)*.06);}return vec3(.50,.66,1.)*s*uPulse.w;}
// gF：每像素涵蓋幾個 1 m 雜訊 texel 的 log2，只有地表片段著色器會設定；頂點端維持最細
float gF=-99.;vec4 nzS(vec2 p,float S){return textureLod(tN,p,max(0.,gF-log2(S)));}
vec4 nz(vec2 p){return texture(tN,p);} vec4 nzL(vec2 p,float l){return textureLod(tN,p,l);}
// ---- 天空 LUT：x 方位（相對太陽 -pi..pi），y 仰角（地平線附近較密）----
vec2 skyUV(vec3 d){float az=atan(d.x,-d.z),el=asin(clamp(d.y,-1.,1.));float v=.5+.5*sign(el)*sqrt(abs(el)/(PI*.5));return vec2(az/(2.*PI)+.5,v);}
vec3 skyAt(vec3 d){return textureLod(tSky,skyUV(d),0.).rgb;}
// ---- 風：陣風是在草面上推進的低頻波 ----
float gust(vec2 p){vec2 d=uWind.xy,n=vec2(-d.y,d.x);vec2 q=p-d*uTime*8.5;q+=(nzS(p/260.+.2,260.).rg-.5)*46.;vec2 w=vec2(dot(q,d),dot(q,n));float a=nzS(w/vec2(165.,430.),165.).r,b=nzS(w/vec2(74.,190.)+.37,74.).g,c=nzS((p-d*uTime*4.5)/23.,23.).r;float e=sat(smoothstep(.40,.66,a*.60+b*.40)*.92+(c-.5)*.30);if(uPulse.w>0.){float x=(distance(p,uPulse.xy)-uPulse.z)/(2.5+uPulse.z*.03);e=max(e,min(1.,uPulse.w*3.)*exp(-x*x));}return e;}
// ---- 太陽遮蔽 ----
/* 島投在地上與雲上的影子：每座島從太陽方向看過去的真實剪影（含承環、門框、桁架），已依落地距離糊出半影；見 islands.js shadow() */
float islandShade(vec3 p){float s=1.,ik=mix(.16,.85,smoothstep(.16,.50,uSunDir.y));/* 太陽低時幾公里厚的空氣把影子洗淡，黃昏的草原才留得住金光；正午也留一成多的散射光 */for(int i=0;i<8;i++){vec3 o=p-uIslP[i].xyz;o.y-=uIslR[i].w;vec4 r=uIslS[i];float t=dot(o,uSunDir)*r.w;if(t>0.)continue;vec2 q=vec2(dot(o,uIslX),dot(o,uIslY))*r.w;if(max(abs(q.x),abs(q.y))>.995)continue;s*=1.-textureLod(tIslS,r.xy+(q*.5+.5)*r.z*vec2(1.,4./3.),0.).r*smoothstep(0.,-.35,t)*ik;}return s;}
float cloudCov(vec2 wp){vec2 q=wp+uCloud.yz;float a=textureLod(tN2,q/13000.,0.).r*.62+textureLod(tN2,q/7100.+.21,0.).g*.38;float c=smoothstep(1.-uCloud.x-.04,1.-uCloud.x+.16,a);return c*mix(.10,1.,smoothstep(3600.,8500.,distance(wp,uIslP[0].xz)));}
float cloudShade(vec3 p){float t=(uCloud.w-p.y)/max(uSunDir.y,.12);vec2 q=p.xz+uSunDir.xz*t;return 1.-.66*smoothstep(.12,.55,cloudCov(q));}
float shTap(vec2 uv,float z){return texture(tShadow,vec3(uv,z));}
float csm(vec3 p,vec3 n,float dist){if(uShOn<.5)return 1.;int c=dist<uShR.x?0:dist<uShR.y?1:dist<uShR.z?2:dist<uShR.w?3:4;if(c>3)return 1.;
 float tx=(c==0?uShR.x:c==1?uShR.y:c==2?uShR.z:uShR.w)*2.4/2048.;vec4 q=uShM[c]*vec4(p+n*tx*1.6+uSunDir*tx,1.);vec2 uv=q.xy*.5+.5;if(any(lessThan(uv,vec2(.004)))||any(greaterThan(uv,vec2(.996))))return 1.;
 #ifdef REVZ
 float z=q.z;if(z<=0.)return 1.;
 #else
 float z=q.z*.5+.5;if(z>=1.)return 1.;
 #endif
 uv=(uv+vec2(c&1,c>>1))*.5;vec2 e=vec2(1./4096.);float s=0.;s+=shTap(uv+e*vec2(-.5,-1.5),z);s+=shTap(uv+e*vec2(1.5,-.5),z);s+=shTap(uv+e*vec2(-1.5,.5),z);s+=shTap(uv+e*vec2(.5,1.5),z);s*=.25;
 return mix(s,1.,c==3?smoothstep(uShR.w*.8,uShR.w,dist):0.);}
float farShade(vec3 p){return mix(min(islandShade(p),cloudShade(p)),1.,uFarK);}/* 太陽貼近地平線後光來自整片餘暉，雲影要淡掉 */
// ---- 環境光：六方向 ambient cube ----
vec3 ambient(vec3 n){vec3 q=n*n;return uAmbK*uAmbT*(q.x*texelFetch(tAmb,ivec2(n.x>0.?0:1,0),0).rgb+q.y*texelFetch(tAmb,ivec2(n.y>0.?2:3,0),0).rgb+q.z*texelFetch(tAmb,ivec2(n.z>0.?4:5,0),0).rgb);}
// ---- 空氣：瑞利 + 霾 + 谷地薄霧。無限遠時收斂到天空 LUT 的顏色 ----
vec3 aerial(vec3 col,vec3 wp){vec3 v=wp-uCam;float d=length(v);vec3 r=v/d;
 float H=1400.,y0=max(uCam.y,0.),k=r.y*d/H;float hz=uHaze*exp(-y0/H)*d*(abs(k)>1e-3?(1.-exp(-k))/k:1.);
 float HR=8000.,kr=r.y*d/HR;float ra=d*exp(-y0/HR)*(abs(kr)>1e-3?(1.-exp(-kr))/kr:1.);
 vec3 tau=ra*vec3(5.8e-6,13.5e-6,30e-6)+hz;vec3 T=exp(-tau);
 vec3 hd=normalize(vec3(r.x,max(r.y,.015)*1.,r.z));vec3 sky=skyAt(hd)*uFogTint;/* 日落後低處的空氣在地球的影子裡，只剩頭頂的藍紫天光；照抄地平線的橘色，山腳會像岩漿 */if(uTwK>0.){vec3 cool=texelFetch(tAmb,ivec2(2,0),0).rgb*vec3(.86,.84,1.22);sky=mix(sky,cool+sky*.10,uTwK*.96*exp(-d/80000.));}
 col=col*T+sky*(1.-T);
 if(uMist>0.){/* 濃淡在霧頂的高度取樣、越遠越柔；照地面取樣會被透視壓成一條條，像鹽灘 */float hm=13.,te=(uMistH+9.-uCam.y)/min(r.y,-1e-4),ll=clamp(log2(d/300.),0.,3.5);vec2 mp=(uCam+r*(r.y<0.&&te>0.?min(te,d):d)).xz;float nz1=nzL(mp/1300.+uTime*.0009,3.+ll).r,nz2=nzL(mp/420.-uTime*.0015,3.+ll).g;float y0=uMistH+(nz1-.5)*16.,a=(uCam.y-y0)/hm,b=(wp.y-y0)/hm;float o;if(abs(b-a)<.01)o=exp(-clamp(a,-6.,30.));else o=(exp(-clamp(a,-6.,30.))-exp(-clamp(b,-6.,30.)))/(b-a);float n=.38+.78*smoothstep(.28,.74,nz1*.6+nz2*.4);/* 人在霧裡時減量；往上看的霧收斂到天空色——天空本身沒有霧，不收斂的話遠山與島會變成一片死白 */float od=min(uMist*o*d*n*.72,2.1)*mix(.55,1.,smoothstep(-14.,26.,uCam.y-uMistH)),m=1.-exp(-od),upK=smoothstep(-.012,.045,r.y);m*=1.-.45*upK;
  /* 霧被陽光照亮：朝太陽的方向透亮，雲影落在霧面上是暗的，越厚越白 */float mu=max(dot(r,uSunDir),0.),cs=mix(.52,1.,smoothstep(.26,1.,cloudShade(vec3(mp.x,uMistH,mp.y))));vec3 mc=texelFetch(tAmb,ivec2(2,0),0).rgb*(1.+.26*(uAmbK-1.))*(.62+.22*m)+mix(uSunCol,vec3(dot(uSunCol,vec3(.3,.6,.1))),.42)*cs*(.045+.050*(1.-exp(-od*.7))+.06*mu*mu+.30*pow(mu,10.));col=mix(col,mix(mc,sky,upK*.92),m);}
 return col;}
vec3 envSpec(vec3 r,float rough){vec3 s=skyAt(normalize(vec3(r.x,max(r.y,.02),r.z)));vec3 g=texelFetch(tAmb,ivec2(3,0),0).rgb;vec3 e=mix(g*.7,s,smoothstep(-.12-.4*rough,.1+.4*rough,r.y));return mix(e,ambient(r),sat(rough*1.3-.25));}
// 掠射高光可以比白色亮上百倍，MSAA 平均後仍是全白，輪廓就成了一串亮點；先壓到 2.6 以內
vec3 glint(vec3 c){float m=max(c.r,max(c.g,c.b));return m>1.5?c*(1.5+(m-1.5)/(1.+(m-1.5)*.9))/m:c;}
// 逆光時布料細毛與邊緣透出的一圈亮邊；fs 是太陽有沒有照到
vec3 backRim(vec3 a,vec3 n,vec3 v,float fs){float e=pow(1.-sat(dot(n,v)),2.4);return (a*.9+.006)*uSunCol*fs*e*smoothstep(-.50,.15,dot(n,uSunDir))*sq(sat(dot(-v,uSunDir)));}
/* 逆光輪廓專用的陰影：往外偏 7 公分取樣，否則輪廓那一圈剛好被自己擋住，永遠不亮 */
float rimShade(vec3 p,vec3 n,vec3 v,float d){return dot(-v,uSunDir)>.05?farShade(p)*csm(p+n*.07,n,d):0.;}
struct Surf{vec3 alb;vec3 n;float rough;float metal;float ao;vec3 trans;vec3 emi;float shade;};
vec3 light(Surf s,vec3 wp){vec3 v=normalize(uCam-wp),l=uSunDir,h=normalize(l+v);float nl=dot(s.n,l),nv=max(dot(s.n,v),.02),nh=sat(dot(s.n,h)),vh=sat(dot(v,h));
 vec3 f0=mix(vec3(.04),s.alb,s.metal),dif=s.alb*(1.-s.metal);float a=max(s.rough*s.rough,.003),a2=a*a,d=a2/(PI*sq(nh*nh*(a2-1.)+1.));float k=a*.5+.0;float g=1./((max(nl,0.)*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
 float ln=max(nl,0.);vec3 dir=(dif/PI+min(d*g,60.)*F)*ln;
 dir+=s.trans/PI*(sat(-nl)*.75+.25*pow(sat(dot(-v,l)),4.));
 vec3 c=dir*uSunCol*s.shade;
 vec3 r=reflect(-v,s.n);vec4 rr=s.rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(rr.x*rr.x,exp2(-9.28*nv))*rr.x+rr.y;vec2 ab=vec2(-1.04,1.04)*a4+rr.zw;
 c+=(dif+s.trans*.5)*ambient(s.n)*s.ao+envSpec(r,s.rough)*(f0*ab.x+ab.y)*s.ao*mix(1.,.6+.4*s.shade,.7);
 c+=uCoreGlow*dif*.0; return c+s.emi;}
// 草叢場：0 叢間、1 叢頂。葉片高度、葉色與遠處地表共用（l<0 自動選 mip）
// 草叢座標：先用大尺度雜訊把座標推歪，8 公尺的貼圖才不會在遠處排成格子
vec2 warpQ(vec2 p){return p*mat2(.86,.51,-.51,.86)+(nzS(p/310.+.3,310.).rg-.5)*88.+(nzS(p/97.+.6,97.).gb-.5)*17.;}
float tuftK(vec2 p,float l){vec2 q=warpQ(p);float a,b,c;if(l<0.){a=mix(nz(q/8.3).r,.5,smoothstep(7.2,9.2,gF));b=mix(nz(q/2.7+.31).g,.5,smoothstep(5.2,7.2,gF));c=nz(q/21.+.7).r;}else{a=nzL(q/8.3,l).r;b=nzL(q/2.7+.31,l).g;c=nzL(q/21.+.7,l).r;}return smoothstep(.34,.66,a*.42+b*.33+c*.25);}
// ---- 草色：地表著色器與草葉共用，遠近才接得起來 ----
// 品種：x 藍綠薹草、y 紅褐抽穗草、z 嫩綠新草（公尺級色塊，邊緣用小尺度雜訊打散）
// 燈心草：深色直挺的草墩，一格約 1.9 m，成片長在濕一點的地方；草、地表共用
float rush(vec2 p,vec4 cv){float z=smoothstep(.46,.56,nzS(p/113.+.45,113.).g*.62+nzS(p/27.+.15,27.).r*.38+(cv.g-.5)*.10)*smoothstep(.09,.16,cv.b)*(1.-smoothstep(.10,.35,cv.a))*smoothstep(.10,.22,cv.r);return z<=0.?0.:z*smoothstep(.56,.72,nzS(p*mat2(.93,.37,-.37,.93)/52.,52.).b);}
// 草墩的顏色：濕地是深藍綠的燈心草，乾坡是乾黃的叢生禾草；w = 乾黃的程度
vec4 rushCol(vec2 p,vec4 cv){float b=smoothstep(.45,.55,nzS(p/231.+.35,231.).b*.7+nzS(p/19.+.4,19.).b*.3+(.5-cv.g)*.12);return vec4(mix(vec3(.026,.058,.036),vec3(.245,.205,.098),b),b);}
// 叢面明暗：草叢朝太陽的一側亮、背後暗（草沒有進陰影貼圖，靠這個讀出一墩一墩的起伏）。太陽越低越明顯
float relief(vec2 a,float r8,float r21){float l=length(uSunDir.xz);vec2 m=uSunDir.xz/max(l,.05)*mat2(.86,.51,-.51,.86);float d=(nzS((a+m*.75)/8.3,8.3).r-r8)*3.1+(nzS((a+m*2.)/21.+.7,21.).r-r21)*4.4;return clamp(1.-d*smoothstep(.1,.75,l)*1.2,.46,1.34);}
float relief(vec2 p){vec2 a=warpQ(p);return relief(a,nzS(a/8.3,8.3).r,nzS(a/21.+.7,21.).r);}
vec3 species(vec2 p){vec4 a=nzS(p/53.+.21,53.),b=nzS(p/12.7+.6,12.7);float e=b.r*.34;return vec3(smoothstep(.50,.60,a.r*.66+e),smoothstep(.51,.62,a.g*.66+b.g*.34),smoothstep(.53,.62,nzS(p/29.+.8,29.).g*.66+e));}
// 花的遠色：rgb 是顏色，a 是濃度
vec4 bloomC(vec2 p,float a){float yw=smoothstep(.15,.8,yellowF(p));vec3 c=mix(vec3(.62,.50,.30),mix(vec3(.55,.20,.32),vec3(.34,.26,.60),nzL(p/61.,0.).g),smoothstep(.40,.62,nzL(p/143.,0.).r));return vec4(mix(c,vec3(.74,.60,.10),yw),max(smoothstep(.22,.90,a),yw*(.25+.65*smoothstep(.36,.62,nzL(p/19.,0.).g*.6+nzL(p/7.1+.3,0.).b*.4)))*(.30+.46*smoothstep(.42,.72,nzL(p/6.3,0.).r)));}
vec3 grassCol(vec2 p,vec4 cv,out float dry){vec4 a=nzS(p/420.,420.),b=nzS(p/83.+.13,83.),c=nzS(p/17.+.7,17.);
 dry=sat(.19+(a.r-.5)*2.3+(b.g-.5)*1.3+(c.r-.5)*.45-(cv.g-.45)*1.05);
 vec3 lush=vec3(.060,.104,.022),mid=vec3(.112,.138,.036),str=vec3(.232,.198,.086);
 vec3 g=mix(lush,mid,smoothstep(.0,.5,dry));g=mix(g,str,smoothstep(.42,1.,dry)*.85);vec3 sp=species(p);g=mix(g,vec3(.128,.172,.040),sp.z*.55*(1.-dry));g=mix(g,vec3(.058,.112,.046),sp.x*.55);g=mix(g,vec3(.200,.132,.080),sp.y*.40);return g*(.86+.28*b.r);}
`,tv=!1,nv=e=>{tv=e},rv=()=>tv;function iv({vs:e,fs:t,uniforms:n={},defines:r={},...i}){return new fd({glslVersion:gt,uniforms:{...Y,...n},defines:{...tv?{REVZ:1}:{},...r},vertexShader:ev+e,fragmentShader:ev+`layout(location=0) out vec4 oC;
`+t,...i})}var av=new vf(-1,1,1,-1,0,1),ov=new mo;ov.setAttribute(`position`,new wa(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),ov.setAttribute(`uv`,new wa(new Float32Array([0,0,2,0,0,2]),2));var sv=new _s(ov);sv.frustumCulled=!1;var cv=new _i;cv.add(sv);function lv(e,t={},n={}){return new fd({glslVersion:gt,uniforms:t,vertexShader:`out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`precision highp float;precision highp sampler2D;precision highp sampler3D;in vec2 vUv;layout(location=0) out vec4 oC;
`+e,depthTest:!1,depthWrite:!1,...n})}function uv(e,t,n,r=0){sv.material=t,e.setRenderTarget(n,r),e.render(cv,av)}var dv=(e,t,n={})=>new nr(e,t,{type:g,format:w,minFilter:o,magFilter:o,depthBuffer:!1,generateMipmaps:!1,...n}),fv=ev.replace(/precision[^;]+;/g,``),pv=`uniform float uZ;uint P(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
vec3 H3(ivec3 p,int per,uint s){p=((p%per)+per)%per;uint a=P(uint(p.x)+P(uint(p.y)+P(uint(p.z)+P(s))));uint b=P(a),c=P(b);return vec3(a,b,c)/4294967296.;}
float W(vec3 p,int per,uint s){p*=float(per);vec3 i=floor(p),f=p-i;float d=9.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 o=vec3(x,y,z);vec3 e=o+H3(ivec3(i+o),per,s)-f;d=min(d,dot(e,e));}return 1.-min(sqrt(d),1.);}
float G(vec3 p,int per,uint s){p*=float(per);vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);float r=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,k>>2);vec3 g=normalize(H3(ivec3(i+o),per,s)*2.-1.+1e-4);vec3 w=mix(1.-u,u,o);r+=w.x*w.y*w.z*dot(g,f-o);}return r;}`,mv=class{constructor(e){this.P=e;let t=e.r,n=(e,n)=>{let r=new ar(e,e,e,{type:l,format:w,minFilter:o,magFilter:o,depthBuffer:!1});r.texture.wrapS=r.texture.wrapT=r.texture.wrapR=To;let i=lv(pv+n,{uZ:{value:0}});for(let n=0;n<e;n++)i.uniforms.uZ.value=(n+.5)/e,uv(t,i,r,n);return r};this.base=n(96,`void main(){vec3 p=vec3(vUv,uZ);float pn=0.,a=1.,n=0.;for(int i=0;i<4;i++){pn+=a*G(p,4<<i,uint(i)+3u);n+=a;a*=.5;}pn=clamp(pn/n*1.4+.5,0.,1.);float w1=W(p,5,9u),w2=W(p,10,19u),w3=W(p,20,29u);float w=w1*.6+w2*.27+w3*.13;float pw=clamp((pn-(w-1.))/(2.-w),0.,1.);oC=vec4(mix(pw,w,.35),w1,w2,w3);}`),this.det=n(32,`void main(){vec3 p=vec3(vUv,uZ);float a=W(p,4,51u),b=W(p,8,61u),c=W(p,16,71u);oC=vec4(a*.6+b*.27+c*.13,a,b,c);}`);let r=rv()?{REVZ:1}:{};this.u={...Y,tB:{value:this.base.texture},tDt:{value:this.det.texture},tZ:{value:null},uIVP:{value:new H},uFr:{value:0},uNS:{value:300},uLS:{value:5},uSt:{value:1},uCSun:{value:new V(0,1,0)},uCCol:{value:new V},uTop:{value:3500}},this.mat=lv(fv+`precision highp sampler3D;uniform sampler3D tB,tDt;uniform sampler2D tZ;uniform mat4 uIVP;uniform float uFr,uTop;uniform int uNS,uLS;uniform float uSt;uniform vec3 uCSun,uCCol;
     /* 遠雲的雲底高低與疏密（每一步更新一次）：全部同高同密的話，透視壓縮後就是一條條等距橫紋 */float gO=0.,gC=1.,gB=0.;
     float dens(vec3 p,bool fine,float soft){vec2 q=p.xz+uCloud.yz;float bk=0.,cl=0.;for(int i=0;i<7;i++){vec2 e=(p.xz-uIslP[i].xz)/(uIslR[i].x*1.75);float r=dot(e,e);if(r>1.)continue;cl=max(cl,smoothstep(1.,.35,r));float yb=uIslP[i].y-uIslR[i].y*2.9;float y=(p.y-yb)/(uIslR[i].x*.050+55.);float an=atan(e.y,e.x);float sd=smoothstep(.15,.9,sin(an*1.+float(i)*2.4+1.1)*.6+sin(an*2.-float(i))*.4);bk=max(bk,(1.-r)*exp(-y*y)*sd);}
      float c=0.,g=0.;float h=(p.y-uCloud.w-gO)/(uTop-uCloud.w);if(h>0.&&h<1.){vec2 wb=vec2(sin(p.y*.0041+q.y*.0019),sin(p.y*.0047+q.x*.0023+2.1))*240.+vec2(sin(p.y*.0113+q.x*.0061+.7),sin(p.y*.0097+q.y*.0067))*90.;c=min(cloudCov(p.xz+wb)*gC,1.);c=max(0.,c-cl*.45);float ht=h/(.16+.84*c);g=ht<1.?smoothstep(0.,.05,h)*(1.-pow(ht,1.7)):0.;}float cg=max(sqrt(c)*g*mix(.76,.80,gB),bk*.60);if(cg<=.02)return 0.;h=sat(h);
      vec3 w=vec3(q.x,p.y*1.25,q.y);vec4 b=textureLod(tB,vec3(w.x*.809+w.z*.588,w.y,w.z*.809-w.x*.588)/3300.,0.);float n=smoothstep(.34,.74,b.r);if(gB>0.)n=mix(n,smoothstep(.36,.68,textureLod(tB,vec3(w.x*.809+w.z*.588,w.y*1.3,w.z*.809-w.x*.588)/9700.+.43,0.).r),gB*.62);float d=n-(1.-cg);if(d<=0.)return 0.;
      /* 中尺度：花椰菜般一團團往外鼓（沃利噪聲的格心是凸的），上面鼓得多、雲底較平 */
      vec4 m=textureLod(tB,w/1320.+.37,0.);float bl=sat((m.g*.50+m.b*.32+m.a*.18-.30)*2.4);d-=(1.-bl)*mix(.08,.30,sat(h*4.))*(1.-sat(d*.8));if(d<=0.)return 0.;float gn=soft;
      if(fine){vec3 wd=w+vec3(uTime*3.,-uTime*2.,0.);vec3 a=textureLod(tDt,wd/640.,0.).gba,f=textureLod(tDt,wd.zxy/171.+.3,0.).gba;float pd=distance(p,uCam),nr=smoothstep(11000.,3000.,pd),n2=smoothstep(5200.,1800.,pd);float e=a.x*.34+a.y*.24+f.x*.20+mix(.11,f.y*.22,nr);if(n2>0.){vec2 k=textureLod(tDt,wd.yzx/61.+.7,0.).gb;e+=((k.x*.6+k.y*.4)-.52)*.42*n2;}e=sat((e-.30)*2.5);gn=mix(6.,3.6,n2);d-=mix(e*.6,1.-e,sat(h*7.))*.34*(1.-sat(d*1.35));}return sat(d*gn);}
     float hg(float c,float g){return (1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*c,1.5));}
     void main(){/* 半解析度像素中心剛好落在四個深度格的交角，偏半格才不會取樣搖擺 */float z=textureLod(tZ,vUv+.5/vec2(textureSize(tZ,0)),0.).r;vec4 q=uIVP*vec4(vUv*2.-1.,
      #ifdef REVZ
      max(z,1e-7)
      #else
      z*2.-1.
      #endif
      ,1.);vec3 wp=q.xyz/q.w;vec3 r=normalize(wp-uCam);float sd=distance(wp,uCam);
      #ifdef REVZ
      if(z<=1e-7)sd=1e9;
      #else
      if(z>=1.)sd=1e9;
      #endif
      oC=vec4(0,0,0,1);if(r.y<=.004&&uCam.y<950.){return;}
      float t0=(950.-uCam.y)/r.y,t1=(uTop-uCam.y)/r.y;if(t0>t1){float k=t0;t0=t1;t1=k;}t0=max(t0,0.);t1=min(t1,min(sd,t0+26000.));if(t1<=t0||t0>46000.)return;
      float jit=ign(gl_FragCoord.xy+uFr*5.588),jl0=ign(gl_FragCoord.yx+uFr*5.588+31.);float T=1.;vec3 C=vec3(0);float md=0.,mw=0.;float mu=dot(r,uCSun);
      float ph=mix(hg(mu,.72),hg(mu,-.22),.42)+.05;vec3 amb=texelFetch(tAmb,ivec2(2,0),0).rgb,gnd=texelFetch(tAmb,ivec2(3,0),0).rgb;
      /* 日落後背對夕陽那一側：地球的影子從雲底往上爬，只剩雲頂是粉紅的 */float es=uTwK*smoothstep(.35,-.55,mu);float t=t0,gone=0.;bool in_=false;t+=jit*clamp(t0*.012,40.,220.);
      for(int i=0;i<uNS;i++){if(t>=t1)break;float dt=clamp(t*.0050,16.,150.)*uSt;vec3 p=uCam+r*t;if(t>5000.){vec2 k=textureLod(tN,(p.xz+uCloud.yz)/27000.+.3,2.).rg;float w=smoothstep(5000.,13000.,t);gO=(k.r-.40)*900.*w;gC=mix(1.,smoothstep(.36,.60,k.g)*1.4,w*.88);/* 遠處併成幾座大雲堆，中間留大片空檔；到處都是一樣大的小雲像爆米花 */gB=w;}
       if(!in_){if(dens(p,false,6.)<=0.){t+=dt*4.;continue;}in_=true;t-=dt*3.6*(.35+.65*jit);gone=0.;t=max(t,t0);continue;}
       float d=dens(p,true,6.);if(d<=.002){gone+=1.;if(gone>7.)in_=false;}else gone=0.;if(d>.002){float s=d*.030;float od=0.,sl=uLS<5?42.:34.;/* 朝太陽走的每一段在段內隨機取點、越遠越柔：固定取點會讓雲底出現一圈圈迷彩般的色塊 */float lt=0.,jl=fract(jl0+float(i)*.618);for(int j=0;j<uLS;j++){vec3 lp=p+uCSun*(lt+sl*(.25+jl));od+=dens(lp,j<2,j<2?6.:j<3?3.:2.2)*sl*(j<3?.0165:.021);lt+=sl;sl*=uLS<5?2.4:2.;jl=fract(jl+.382);}
        float h=sat((p.y-uCloud.w)/(uTop-uCloud.w));vec3 S=vec3(0);float A=1.,B=1.;for(int o=0;o<3;o++){S+=A*exp(-od*B)*mix(ph,1./(4.*PI),float(o)*.4);A*=.46;B*=.30;}
        float pw=1.-exp(-d*5.-h*2.);vec3 l=uCCol*S*mix(1.42,.75,uNight)*mix(1.,mix(.30,1.35,smoothstep(.0,.55,h)),es)*mix(1.,pw,.72)*mix(.26,1.,islandShade(p))/* 島影裡的雲仍有四周雲光滲進來，不會黑成墨漬 */+amb*(.16+.84*sq(h))*.55*(.55+.45*exp(-od*.5))+(gnd*.07+amb*vec3(.80,1.,1.22)*.30)*(1.-h)*.55+uCoreGlow*(.0012*(1.-h)+.011*exp(-sq(distance(p.xz,uIslP[0].xz)/(uIslR[0].x*1.3))));
        float st=exp(-s*dt);C+=T*l*(1.-st);float w=T*(1.-st);md+=t*w;mw+=w;T*=st;if(T<.01){T=0.;break;}}t+=dt;}
      if(mw>0.){md/=mw;float al=1.-T;vec3 ap=aerial(C/max(al,1e-4),uCam+r*md);float fa=(1.-smoothstep(26000.,45000.,md))*mix(1.,.70,smoothstep(8000.,26000.,md));oC=vec4(ap*al*fa,1.-al*fa);}}`,this.u,{defines:r}),this.mix=lv(`uniform sampler2D tS,tC,tZ,tZh;uniform vec2 uLo;float lin(float z){
      #ifdef REVZ
      return 1./max(z,1e-7);
      #else
      return 1./max(1.-z,1e-7);
      #endif
      }
      vec4 up(float z){vec2 p=vUv*uLo-.5,i=floor(p),f=p-i;vec4 c=vec4(0);float w=0.;for(int k=0;k<4;k++){vec2 o=vec2(k&1,k>>1);vec2 u=(i+o+.5)/uLo;float zz=lin(texture(tZ,u+.5/vec2(textureSize(tZ,0))).r);float a=mix(1.-f.x,f.x,o.x)*mix(1.-f.y,f.y,o.y)+.001;/* 容差要放寬到 1.5%：太嚴時奇數欄剛好對到同一深度就整格照抄、偶數欄用混的，島緣會冒出兩像素一齒的梳子 */a*=1./(1.5e-2+abs(zz-z)/max(z,zz));c+=texture(tC,u)*a;w+=a;}return c/w;}
      /* 深度是單一取樣、顏色是 MSAA：輪廓上的像素改用鄰點深度各算一次再平均，島緣才不會有階梯 */
      void main(){float z=lin(texture(tZ,vUv).r);vec4 c=up(z);vec2 e=.5/uLo*1.02;float wt=1.;for(int k=0;k<4;k++){vec2 o=k==0?vec2(e.x,0.):k==1?vec2(-e.x,0.):k==2?vec2(0.,e.y):vec2(0.,-e.y);float zn=lin(texture(tZ,vUv+o).r);if(abs(zn-z)>.12*min(z,zn)){c+=up(zn)*.42;wt+=.42;}}c/=wt;/* 半解析度放大會把雲緣抹開：往外推，但夾在鄰點的範圍內，邊緣變利而不生光暈 */if(wt<1.01&&c.a<.999){vec2 l=1./uLo;vec4 a=texture(tC,vUv+vec2(l.x,0.)),b=texture(tC,vUv-vec2(l.x,0.)),d=texture(tC,vUv+vec2(0.,l.y)),g=texture(tC,vUv-vec2(0.,l.y));vec4 mn=min(min(a,b),min(d,g)),mx=max(max(a,b),max(d,g));c=clamp(c+(c-(a+b+d+g)*.25)*1.5,min(mn,c),max(mx,c));}vec3 o=texture(tS,vUv).rgb;if(any(isnan(c))||any(isinf(c)))c=vec4(0,0,0,1);if(any(isnan(o))||any(isinf(o)))o=vec3(0);oC=vec4(min(o,vec3(4000.))*c.a+c.rgb,1.);}`,{tS:{value:null},tC:{value:null},tZ:{value:null},tZh:{value:null},uLo:{value:new B}},{defines:r}),this.blur=lv(`uniform sampler2D tC,tZ;uniform vec2 uPx;uniform float uK;float Z(vec2 u){float z=texture(tZ,u+.1*uPx).r;
      #ifdef REVZ
      return 1./max(z,1e-7);
      #else
      return 1./max(1.-z,1e-7);
      #endif
      }
      void main(){vec4 c=texture(tC,vUv),s=c*.02;float w=.02,z0=Z(vUv); /* 中心保底：鄰點全被剔除時不會 0/0 */for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 u=vUv+(vec2(x,y)-.5)*uPx;vec4 q=texture(tC,u);float z=Z(u);vec2 g=vec2(x,y)-.5;float k=exp(-dot(g,g)*uK)*exp(-abs(q.a-c.a)*3.)*(abs(z-z0)>.2*min(z,z0)?0.:1.);s+=q*k;w+=k;}oC=s/w;}`,{tC:{value:null},tZ:{value:null},uPx:{value:new B},uK:{value:.34}},{defines:r})}setSize(e,t){this.t0?.dispose(),this.t1?.dispose(),this.t2?.dispose();let n=Math.max(2,e>>1),r=Math.max(2,t>>1);this.t0=dv(n,r),this.t1=dv(n,r),this.t2=dv(e,t)}render(e,t,n,r){let i=this.u;i.tZ.value=n,i.uIVP.value.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse).invert();let a=this.P.taaOn;i.uFr.value=a?this.P.taa.n%16:0,this.blur.uniforms.uK.value=a?.85:.34;let o=this.P.q.rays===0;i.uSt.value=o?1.6:1,i.uLS.value=o?4:5,i.uCSun.value.copy(this.P.sky.cSun),i.uCCol.value.copy(this.P.sky.cCol),this.P.mark(`cloud`),uv(e,this.mat,this.t0),this.blur.uniforms.tC.value=this.t0.texture,this.blur.uniforms.tZ.value=n,this.blur.uniforms.uPx.value.set(1/this.t0.width,1/this.t0.height),uv(e,this.blur,this.t1);let s=this.mix.uniforms;if(s.tS.value=t,s.tC.value=this.t1.texture,s.tZ.value=n,s.uLo.value.set(this.t1.width,this.t1.height),uv(e,this.mix,this.t2),this.after){let t=this.afterU;t.tZb.value=n,t.tClb.value=this.t1.texture,t.uRb.value.set(this.t2.width,this.t2.height);let i=e.autoClear;e.autoClear=!1,e.setRenderTarget(this.t2),e.render(this.after,r),e.autoClear=i}return this.P.mark(`post`),this.t2.texture}},hv=`
#define PI 3.14159265
const float Rg=6360.,Rt=6460.; // km
const vec3 bR=vec3(5.802e-3,13.558e-3,33.1e-3);const vec3 bO=vec3(.65e-3,1.881e-3,.085e-3);
uniform float uMie;
void med(float h,out vec3 sR,out float sM,out vec3 ext){float dR=exp(-h/8.),dM=exp(-h/1.2),dO=max(0.,1.-abs(h-25.)/15.);sR=bR*dR;sM=uMie*dM;ext=sR+vec3(sM*1.11)+bO*dO;}
float raySph(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,D=b*b-c;if(D<0.)return -1.;D=sqrt(D);float t0=-b-D,t1=-b+D;return t0>0.?t0:t1;}
vec2 tUV(float h,float mu){float H=sqrt(Rt*Rt-Rg*Rg),r=Rg+h,rho=sqrt(max(r*r-Rg*Rg,0.)),d=max(-r*mu+sqrt(max(r*r*(mu*mu-1.)+Rt*Rt,0.)),0.),dm=Rt-r,dM=rho+H;return vec2((d-dm)/(dM-dm),rho/H);}
`,gv=hv+`void main(){float H=sqrt(Rt*Rt-Rg*Rg),rho=H*vUv.y,r=sqrt(rho*rho+Rg*Rg),dm=Rt-r,dM=rho+H,d=dm+vUv.x*(dM-dm);float mu=d==0.?1.:clamp((H*H-rho*rho-d*d)/(2.*r*d),-1.,1.);
vec3 o=vec3(0,r,0),v=vec3(sqrt(1.-mu*mu),mu,0),t=vec3(0);float L=raySph(o,v,Rt);for(int i=0;i<40;i++){vec3 p=o+v*L*(float(i)+.5)/40.;vec3 a,e;float m;med(length(p)-Rg,a,m,e);t+=e*L/40.;}oC=vec4(exp(-t),1.);}`,_v=hv+`uniform sampler2D tT;void main(){float mu=vUv.x*2.-1.,h=vUv.y*(Rt-Rg)*.98+.05;vec3 o=vec3(0,Rg+h,0),s=vec3(sqrt(1.-mu*mu),mu,0),L=vec3(0),F=vec3(0);
for(int i=0;i<8;i++)for(int j=0;j<8;j++){float th=PI*(float(i)+.5)/8.*2.,ph=acos(1.-2.*(float(j)+.5)/8.);vec3 v=vec3(cos(th)*sin(ph),cos(ph),sin(th)*sin(ph));float tg=raySph(o,v,Rg),tt=raySph(o,v,Rt);bool g=tg>0.;float D=g?tg:tt;vec3 T=vec3(1),l=vec3(0),f=vec3(0);
for(int k=0;k<16;k++){float t=D*(float(k)+.5)/16.;vec3 p=o+v*t;vec3 a,e;float m;med(length(p)-Rg,a,m,e);vec3 st=exp(-e*D/16.);float hs=length(p)-Rg,ms=dot(p,s)/length(p);vec3 up=normalize(p);float sh=raySph(p,s,Rg)>0.?0.:1.;vec3 S=(a+m)*(1./(4.*PI))*texture(tT,tUV(hs,ms)).rgb*sh;l+=T*(S-S*st)/e;f+=T*((a+m)-(a+m)*st)/e;T*=st;}
if(g){vec3 p=o+v*D;float ms=dot(p,s)/length(p);l+=T*.25/PI*max(ms,0.)*texture(tT,tUV(0.,ms)).rgb;}L+=l/64.;F+=f/64.;}
oC=vec4(L/(1.-F),1.);}`,vv=hv+`uniform sampler2D tT,tM;uniform vec3 uS,uM;uniform float uE,uEm,uTw;uniform vec3 uNightC;
vec3 scat(vec3 o,vec3 v,vec3 s,float D,bool g){vec3 T=vec3(1),L=vec3(0);float c=dot(v,s),pr=3./(16.*PI)*(1.+c*c),G=.78,pm=3./(8.*PI)*(1.-G*G)*(1.+c*c)/((2.+G*G)*pow(1.+G*G-2.*G*c,1.5));float t0=0.;
for(int k=0;k<36;k++){float t1=D*pow((float(k)+1.)/36.,1.7),t=mix(t0,t1,.4),dt=t1-t0;t0=t1;vec3 p=o+v*t;vec3 a,e;float m;med(max(length(p)-Rg,0.),a,m,e);vec3 st=exp(-e*dt);float h=length(p)-Rg,ms=dot(p,s)/length(p);float sh=raySph(p,s,Rg)>0.?0.:1.;vec3 tr=texture(tT,tUV(max(h,0.),ms)).rgb*sh,mm=texture(tM,vec2(ms*.5+.5,h/(Rt-Rg))).rgb;vec3 S=(a*pr+m*pm)*tr+(a+m)*mm;L+=T*(S-S*st)/e;T*=st;}return L;}
void main(){float az=(vUv.x-.5)*2.*PI,q=vUv.y*2.-1.,el=sign(q)*q*q*PI*.5;vec3 v=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el)),o=vec3(0,Rg+.12,0);float tg=raySph(o,v,Rg);bool g=tg>0.&&v.y<0.;float D=g?tg:raySph(o,v,Rt);
vec3 c=scat(o,v,uS,D,g)*uE;if(uEm>0.)c+=scat(o,v,uM,D,g)*uEm;/* 藍調時刻：臭氧吸掉黃橙光，天頂轉深藍，地平線留住暖色 */c*=mix(vec3(1),vec3(.50,.84,1.34),uTw*smoothstep(.02,.42,v.y));c+=uNightC*(.55+.45*exp(-max(v.y,0.)*5.));oC=vec4(c,1.);}`,yv=ev.replace(/precision[^;]+;/g,``)+`uniform vec3 uGnd;/* 積雲：被太陽照亮的雲比藍天亮得多，背光面靠它補光；少了這項，晴天的陰影會死黑 */
vec3 dome(vec3 d,vec3 c){float k=min(uCloud.x*1.05,.85)*smoothstep(.02,.22,d.y)*(1.-.45*smoothstep(.45,1.,d.y));return mix(skyAt(d),c,k);}
void main(){int i=int(gl_FragCoord.x);vec3 n=i==0?vec3(1,0,0):i==1?vec3(-1,0,0):i==2?vec3(0,1,0):i==3?vec3(0,-1,0):i==4?vec3(0,0,1):vec3(0,0,-1);
vec3 up=vec3(0),s=vec3(0);float w=0.;vec3 cl=uSunCol*.070*smoothstep(-.02,.30,uSunDir.y)+skyAt(vec3(0,1,0))*.9;
for(int a=0;a<16;a++)for(int b=0;b<8;b++){float ph=(float(a)+.5)/16.*2.*PI,z=(float(b)+.5)/8.;float r=sqrt(1.-z*z);vec3 d=vec3(cos(ph)*r,z,sin(ph)*r);up+=dome(d,cl)*z*2./128.;}
vec3 g=uGnd*(up+uSunCol*max(uSunDir.y,0.)/PI);
for(int a=0;a<16;a++)for(int b=0;b<16;b++){float ph=(float(a)+.5)/16.*2.*PI,z=(float(b)+.5)/8.-1.;float r=sqrt(1.-z*z);vec3 d=vec3(cos(ph)*r,z,sin(ph)*r);float c=max(dot(d,n),0.);s+=(z>0.?dome(d,cl):g)*c;w+=c;}oC=vec4(s/w,1.);}`,bv=.003996,xv=class{constructor(e){this.r=e,this.tT=dv(256,64),this.tM=dv(32,32),this.tS=dv(256,192,{wrapS:To}),this.tA=dv(6,1,{minFilter:dl,magFilter:dl}),this.cSun=new V(0,1,0),this.cCol=new V;let t={value:bv};this.mie=t,this.mT=lv(gv,{uMie:t}),this.mM=lv(_v,{uMie:t,tT:{value:this.tT.texture}}),this.uS={uMie:t,tT:{value:this.tT.texture},tM:{value:this.tM.texture},uS:Y.uTrueSun,uM:Y.uMoonDir,uE:{value:12},uEm:{value:0},uTw:{value:0},uNightC:{value:new V}},this.mS=lv(vv,this.uS),this.mA=lv(yv,{...Y,uGnd:{value:new V(.1,.115,.045)}}),Y.tSky.value=this.tS.texture,Y.tAmb.value=this.tA.texture,Y.tTrans.value=this.tT.texture,this.lastMie=-1;let n=new mo;n.setAttribute(`position`,new wa(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),this.mesh=new _s(n,iv({depthWrite:!1,uniforms:{uInvVP:{value:new H},uSunDisc:{value:new V},uStarRot:{value:new fn},uAur:{value:0}},vs:`uniform mat4 uInvVP;out vec3 vD;void main(){
      #ifdef REVZ
      float z=0.;
      #else
      float z=1.;
      #endif
      gl_Position=vec4(position.xy,z,1.);vec4 p=uInvVP*vec4(position.xy,.5,1.);vD=p.xyz/p.w-uCam;}`,fs:`in vec3 vD;uniform vec3 uSunDisc;uniform mat3 uStarRot;uniform float uAur;
      vec3 stars(vec3 d){vec3 c=vec3(0);d=uStarRot*d;vec3 a=abs(d);float m=max(a.x,max(a.y,a.z));vec2 uv;int f;if(m==a.x){uv=d.yz/a.x;f=d.x>0.?0:1;}else if(m==a.y){uv=d.xz/a.y;f=d.y>0.?2:3;}else{uv=d.xy/a.z;f=d.z>0.?4:5;}
       for(int k=0;k<2;k++){float S=k==0?64.:230.;vec2 q=uv*S;vec2 i=floor(q);vec4 h=h4(uvec2(ivec2(i)+4096*(f+1)+k*999));vec2 e=q-i-.15-.7*h.xy;float b=pow(h.z,k==0?90.:22.);float w=fwidth(q.x)*(k==0?.42+.55*b:.40)+.010;b*=k==0?3.6:.42;float tw=.8+.2*sin(uTime*(2.+5.*h.w)+h.x*40.);c+=b*tw*exp(-dot(e,e)/(w*w))*mix(vec3(1.,.82,.62),vec3(.7,.84,1.),h.w);}
       vec3 gn=normalize(vec3(.3,.55,.78));float g=dot(d,gn);float mw=exp(-g*g*16.);vec3 ga=normalize(cross(gn,vec3(0,0,1))),gb=cross(gn,ga);vec2 mu=vec2(atan(dot(d,gb),dot(d,ga)),g);float n=nzL(mu*vec2(.9,1.2),0.).r*.6+nzL(mu*3.1,0.).g*.4,dk=nzL(mu*2.1+.3,0.).r;c+=mw*(vec3(.34,.42,.66)*.10+vec3(.72,.55,.46)*.11*exp(-g*g*55.))*smoothstep(.25,.75,n)*(1.-.75*smoothstep(.5,.68,dk)*exp(-g*g*90.));return c;}
      void main(){vec3 d=normalize(vD);vec3 c=skyAt(d);float mu=dot(d,uTrueSun);float hz=smoothstep(-.012,.004,d.y);
       c+=uSunDisc*(smoothstep(.99994,.999965,mu)+.0022*pow(max(mu,0.),1800.)+.0004*pow(max(mu,0.),160.))*hz;
       if(uNight>.001){vec3 s=stars(d)*smoothstep(.30,1.,uNight)*smoothstep(.02,.45,d.y)*.13;float mm=dot(d,uMoonDir);float md=smoothstep(.99992,.99995,mm);vec3 mt=normalize(cross(uMoonDir,vec3(0,1,0)));vec2 mq=vec2(dot(d,mt),dot(d,cross(mt,uMoonDir)))*90.;float mr=.62+.5*nzL(mq*.14+.2,0.).r;float ph=smoothstep(-.35,.5,dot(normalize(vec3(mq,.6)),normalize(vec3(.75,.3,.6))));c+=s*(1.-md)+uNight*hz*(md*mr*ph*vec3(.95,.93,.86)*.55+vec3(.5,.6,.8)*(.012*pow(max(mm,0.),700.)+.004*pow(max(mm,0.),60.)));}
       oC=vec4(c,1.);}`})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=900}trans(e,t=.1){let n=Math.max(e,-.03),r=6360+t,i=r*n,a=-i+Math.sqrt(i*i-r*r+41731600),o=[0,0,0],s=0;for(let e=0;e<60;e++){let t=a*((e+1)/60)**2,i=(s+t)/2,c=t-s;s=t;let l=Math.max(0,Math.sqrt(r*r+i*i+2*r*i*n)-6360),u=Math.exp(-l/8),d=Math.exp(-l/1.2)*this.mie.value*1.11,f=Math.max(0,1-Math.abs(l-25)/15);o[0]+=(.005802*u+d+65e-5*f)*c,o[1]+=(.013558*u+d+.001881*f)*c,o[2]+=(.0331*u+d+85e-6*f)*c}return o.map(e=>Math.exp(-e))}update(e,t,n){let r=46*Math.PI/180,i=21*Math.PI/180,a=(e-12)/24*Math.PI*2,o=Math.sin(r)*Math.sin(i)+Math.cos(r)*Math.cos(i)*Math.cos(a),s=Math.sin(i)*Math.cos(r)-Math.cos(i)*Math.cos(a)*Math.sin(r),c=-Math.cos(i)*Math.sin(a),l=Y.uTrueSun.value.set(c,o,-s).normalize(),u=(((e-22.6)%24+36)%24-12)/24*Math.PI*2,d=Math.sin(.62)*Math.cos(u*.9);Y.uMoonDir.value.set(Math.sin(u-.75)*.8,Math.max(d,-.5),-Math.cos(u-.75)*.8).normalize();let f=this.night=Y.uNight.value=J(-.04,-.16,l.y),p=l.y<-.075,m=l.y,h=m>.3?q(.8,.58,J(.35,.88,m)):m>.05?q(1.22,.8,J(.05,.3,m)):m>-.06?q(2.5,1.22,J(-.06,.05,m)):q(12.5,2.5,J(-.2,-.06,m)),g=J(-.018,.02,l.y),_=this.trans(l.y),v=Y.uSunCol.value;if(!p){Y.uSunDir.value.copy(l),l.y<.02&&Y.uSunDir.value.setY(.02).normalize(),v.set(_[0],_[1],_[2]).multiplyScalar(12*g);let e=v.x*.3+v.y*.6+v.z*.1;v.lerp(new V(e,e,e),.12+.2*(1-J(.05,.35,l.y)));let t=J(.1,.052,l.y)*J(-.02,.03,l.y);v.x*=1+.14*t,v.y*=1+.36*t,v.z*=1+.55*t}if(p){Y.uFarK.value=Math.max(.52,.92*J(-.13,-.075,l.y));let e=Y.uMoonDir.value;Y.uSunDir.value.copy(e),e.y<.1&&Y.uSunDir.value.setY(.1).normalize();let t=J(-.075,-.115,l.y)*J(-.1,.5,e.y)*.27*Math.min(12.5/h,2.4)*q(.5,.92,J(-.09,-.19,l.y));v.set(.66*t,.8*t,+t)}else{let e=J(.105,-.005,l.y);if(Y.uFarK.value=.92*e,e>0){let t=this.trans(l.y+.03,1.6),n=e*(1-J(-.052,-.075,l.y))*1.05;v.x+=t[0]*n*.58,v.y+=t[1]*n*1.35+.1*n,v.z+=t[2]*n*1.8+.15*n;let r=J(.012,-.028,l.y)*(1-J(-.055,-.075,l.y));v.x+=.46*r,v.y+=.42*r,v.z+=.48*r,v.y=Math.max(v.y,v.x*.64),v.z=Math.max(v.z,v.x*.32),Y.uSunDir.value.setY(Math.max(l.y,q(.02,.17,e))).normalize()}}{let e=this.cSun,t=this.cCol;if(!p&&l.y>-.075){e.copy(l);let n=this.trans(l.y+.022,1.6);t.set(n[0],n[1],n[2]).multiplyScalar(12*J(-.072,-.004,l.y));let r=t.x*.3+t.y*.6+t.z*.1,i=J(.03,-.045,l.y);t.lerp(new V(r*(1+i*.62),r*(1+i*.1),r*(1+i*.42)),.1+.52*i).multiplyScalar(1-.3*i)}else e.copy(Y.uSunDir.value),t.copy(v)}this.mesh.material.uniforms.uSunDisc.value.set(_[0],_[1],_[2]).multiplyScalar(3120*J(-.03,0,l.y));let y=this.tw=J(.055,-.05,l.y)*(1-J(-.13,-.21,l.y));this.uS.uTw.value=y,Y.uTwK.value=J(.03,-.045,l.y)*(1-J(-.13,-.21,l.y)),Y.uAmbT.value.set(q(1,.7,y),q(1,1,y),q(1,1.34,y)),Y.uAmbK.value=1+.7*f+.45*Math.exp(-(((l.y-.045)/.04)**2))+6.5*y*(1-f*.45)+5.5*Math.exp(-(((l.y+.082)/.026)**2)),Y.uAmbK.value*=1-.44*Math.exp(-(((l.y+.044)/.02)**2))+.16*Math.exp(-(((l.y+.003)/.012)**2)),this.uS.uE.value=12*(1+15*J(.005,-.125,l.y)**1.6*(1-J(-.125,-.215,l.y))),this.uS.uEm.value=f*.026*J(0,.2,Y.uMoonDir.value.y),this.uS.uNightC.value.set(.0026,.0044,.009).multiplyScalar(f),this.mesh.material.uniforms.uStarRot.value.setFromMatrix4(new H().makeRotationAxis(new V(0,.7,-.7).normalize(),e*.26+n*4e-4)),Y.uCloud.value.x=t.cloud,Y.uHaze.value=t.haze,Y.uMist.value=t.mist,this.mie.value=bv*(.7+t.haze*9e3),this.grade(m,(e+24)%24<12),Y.uExposure.value=h,this.lastMie!==this.mie.value&&(this.lastMie=this.mie.value,uv(this.r,this.mT,this.tT),uv(this.r,this.mM,this.tM)),uv(this.r,this.mS,this.tS),uv(this.r,this.mA,this.tA)}grade(e,t){let n=J(.03,-.075,e),r=this.G??={pk:0,pr:0,gd:0,sh:new V(1,1,1),hi:new V(1,1,1),k:new er(1,1,0,0)},i=[[-.22,[.8,.95,1.24],[.95,1,1.07],[.98,1.14,0,.08]],[-.09,[.84,.95,1.24],[1.05,.97,1.02],[1.12,1.08,.08,.04]],[.04,...t?[[.9,.97,1.17],[1.05,.985,.985],[.94,1.02,.06,.17]]:[[.9,.965,1.15],[1.07,.99,.92],[1.04,1.06,.055,.1]]],[.26,[.93,.985,1.1],t?[1.02,1,.985]:[1.045,1,.945],[t?.98:1.03,1.07,.08,.1]],[.55,[.955,1,1.065],[1,1,1],[1.05,1.1,.13,.02]]],a=i[0],o=i[0];for(let t=0;t<i.length;t++){if(e>=i[t][0]&&(a=i[t]),e<i[t][0]){o=i[t];break}o=i[t]}let s=a===o?0:J(a[0],o[0],e),c=(e,t)=>e.map((e,n)=>q(e,t[n],s));r.pk=n*.8,r.pr=J(-.09,-.19,e),r.gd=q(.05,.32,J(.15,.6,e)),r.sh.set(...c(a[1],o[1])),r.hi.set(...c(a[2],o[2])),r.k.set(...c(a[3],o[3]))}},Sv=(e,t)=>{let n=1,r=0;for(;e>0;)n/=t,r+=e%t*n,e=e/t|0;return r},Cv=Array.from({length:8},(e,t)=>[Sv(t+1,2)-.5,Sv(t+1,3)-.5]),wv=class{constructor(e){this.P=e,this.n=0,this.jit=[0,0],this.has=!1,this.pVP=new H,this.pRig=new H,this.pCam=new V,this.pFwd=new V,this.pFov=0;let t=()=>({value:new H});this.u={tS:{value:null},tH:{value:null},tZ:{value:null},uIVP:t(),uPVP:t(),uRigD:t(),uRigP:{value:new er},uPx:{value:new B},uJ:{value:new B},uE:{value:1},uCut:{value:1}},this.mat=lv(`uniform sampler2D tS,tH,tZ;uniform mat4 uIVP,uPVP,uRigD;uniform vec4 uRigP;uniform vec2 uPx,uJ;uniform float uE,uCut;
      /* 先壓成 0..1 再混，單一超亮像素才不會主導 */vec3 T(vec3 c){c=max(c,0.)*uE;return c/(1.+max(c.r,max(c.g,c.b)));}vec3 I(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),1e-3)/uE;}
      vec3 Y(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 R(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
      vec3 cub(vec2 u){vec2 s=1./uPx,p=u*s,c=floor(p-.5)+.5,f=p-c,f2=f*f,f3=f2*f;vec2 w0=f2-.5*(f3+f),w1=1.5*f3-2.5*f2+1.,w3=.5*(f3-f2),w2=1.-w0-w1-w3,w=w1+w2,a=(c+w2/w)*uPx,b=(c-1.)*uPx,d=(c+2.)*uPx;
       vec4 r=vec4(texture(tH,a).rgb,1.)*w.x*w.y;r+=vec4(texture(tH,vec2(b.x,a.y)).rgb,1.)*w0.x*w.y;r+=vec4(texture(tH,vec2(d.x,a.y)).rgb,1.)*w3.x*w.y;r+=vec4(texture(tH,vec2(a.x,b.y)).rgb,1.)*w.x*w0.y;r+=vec4(texture(tH,vec2(a.x,d.y)).rgb,1.)*w.x*w3.y;return max(r.rgb/r.a,0.);}
      void main(){ivec2 ip=ivec2(gl_FragCoord.xy);ivec2 mx=textureSize(tS,0)-1;vec3 s=vec3(0),m1=vec3(0),m2=vec3(0);float w=0.;float zb=texelFetch(tZ,ip,0).r;
       for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 q=clamp(ip+ivec2(x,y),ivec2(0),mx);vec3 c=texelFetch(tS,q,0).rgb;if(any(isnan(c))||any(isinf(c)))c=vec3(0);c=Y(T(c));m1+=c;m2+=c*c;vec2 d=vec2(x,y)-uJ;float k=exp(-2.29*dot(d,d));s+=c*k;w+=k;float z=texelFetch(tZ,q,0).r;
        #ifdef REVZ
        zb=max(zb,z);
        #else
        zb=min(zb,z);
        #endif
       }
       vec3 cur=s/w;if(uCut>.5){oC=vec4(I(R(cur)),1.);oC.rgb=texelFetch(tS,ip,0).rgb;if(any(isnan(oC.rgb))||any(isinf(oC.rgb)))oC.rgb=vec3(0);return;}
       #ifdef REVZ
       vec4 p=uIVP*vec4(vUv*2.-1.,max(zb,1e-7),1.);
       #else
       vec4 p=uIVP*vec4(vUv*2.-1.,zb*2.-1.,1.);
       #endif
       vec3 P=p.xyz/p.w;/* 車與車手跟著鏡頭走，要用車身自己的位移 */vec3 rd=P-uRigP.xyz;if(uRigP.w>.5&&dot(rd.xz,rd.xz)<1.1&&rd.y>.10&&rd.y<2.4)P=(uRigD*vec4(P,1.)).xyz;
       vec4 h=uPVP*vec4(P,1.);vec2 u=h.xy/h.w*.5+.5;if(h.w<=0.||any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1)))){oC=vec4(I(R(cur)),1.);return;}
       m1/=9.;vec3 sg=sqrt(max(m2/9.-m1*m1,0.))*1.15;vec3 H=Y(T(cub(u)));vec3 d=H-m1,a=abs(d)/max(sg,vec3(1e-4));float k=max(a.x,max(a.y,a.z));if(k>1.)H=m1+d/k;
       float v=length((u-vUv)/uPx);oC=vec4(I(max(R(mix(H,cur,mix(.09,.62,smoothstep(.8,10.,v)) /* 動得快的地方以當格為主，近草才不會糊成水彩 */)),0.)),1.);}`,this.u,{defines:rv()?{REVZ:1}:{}})}setSize(e,t){this.a?.dispose(),this.b?.dispose(),this.a=dv(e,t),this.b=dv(e,t),this.w=e,this.h=t,this.has=!1}begin(e){e.updateMatrixWorld();let t=e.getWorldDirection(new V),n=new V().setFromMatrixPosition(e.matrixWorld);this.cut=!this.has||n.distanceTo(this.pCam)>3||t.dot(this.pFwd)<.97||Math.abs(e.fov-this.pFov)>4,this.pCam.copy(n),this.pFwd.copy(t),this.pFov=e.fov,this.VP=new H().multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this.n=this.cut?0:this.n+1;let r=this.cut?[0,0]:Cv[this.n%8];this.jit=r,this.save=[e.projectionMatrix.elements[8],e.projectionMatrix.elements[9]],e.projectionMatrix.elements[8]-=r[0]*2/this.w,e.projectionMatrix.elements[9]-=r[1]*2/this.h,e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}end(e){e.projectionMatrix.elements[8]=this.save[0],e.projectionMatrix.elements[9]=this.save[1],e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}render(e,t,n,r){let i=this.u;if(i.tS.value=t,i.tH.value=this.a.texture,i.tZ.value=n,i.uIVP.value.copy(this.VP).invert(),i.uPVP.value.copy(this.pVP),i.uPx.value.set(1/this.w,1/this.h),i.uJ.value.set(this.jit[0],this.jit[1]),i.uE.value=this.P.exposure(),i.uCut.value=+!!this.cut,r){let e=r.elements;i.uRigP.value.set(e[12],e[13],e[14],1),i.uRigD.value.copy(r).invert().premultiply(this.pRig),this.pRig.copy(r),this.cut&&i.uRigD.value.identity()}else i.uRigP.value.w=0;return uv(e,this.mat,this.b),[this.a,this.b]=[this.b,this.a],this.pVP.copy(this.VP),this.has=!0,this.a.texture}},Tv=class{constructor(e){this.u={tS:{value:null},tZ:{value:null},uAB:{value:new B},uFp:{value:new B(.5,.5)},uK:{value:0},uH:{value:1080},uAsp:{value:1.8},uMx:{value:10}},this.mat=lv(`uniform sampler2D tS,tZ;uniform vec2 uAB,uFp;uniform float uK,uH,uAsp,uMx;
    float dst(vec2 u){float z=textureLod(tZ,u,0.).r;${rv()?``:`z=z*2.-1.;`}return uAB.y/max(uAB.x+z,1e-7);}
    /* 模糊半徑（像素）：無窮遠約 uK 倍畫面高；前景最多三倍，免得糊成一片 */
    float coc(float d,float f){return min(uK*uH*abs(d-f)/max(d,.05)*min(1.,9./f+.02),uMx);}
    void main(){float f=1e5;for(int i=0;i<5;i++){vec2 o=i==0?vec2(0):vec2(cos(float(i)*1.57),sin(float(i)*1.57))*.006;f=min(f,dst(uFp+o*vec2(1./uAsp,1.)));}f=max(f,.25);
     float d0=dst(vUv),c0=coc(d0,f);vec3 a=texture(tS,vUv).rgb;float w=1.;float gr=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;const int N=${e?56:150};
     for(int i=0;i<N;i++){float t=(float(i)+.5)/float(N),r=sqrt(t)*uMx,g=float(i)*2.39996+gr;vec2 u=vUv+vec2(cos(g)/uAsp,sin(g))*r/uH;if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))continue;float d=dst(u),c=coc(d,f);if(d>d0*1.02)c=min(c,c0*1.6);float m=smoothstep(r-1.4,r+1.4,c);vec3 s=min(texture(tS,u).rgb,vec3(60.));a+=mix(a/w,s,m);w+=1.;}
     oC=vec4(a/w,1.);}`,this.u)}render(e,t,n,r,i,a,o){this.t&&this.t.width===i&&this.t.height===a||(this.t?.dispose(),this.t=dv(i,a));let s=this.u,c=r.projectionMatrix.elements;return s.tS.value=t,s.tZ.value=n,s.uAB.value.set(c[10],c[14]),s.uFp.value.set(o.x,o.y),s.uK.value=o.k,s.uH.value=a,s.uAsp.value=i/a,s.uMx.value=Math.max(2,o.k*a*2.2),uv(e,this.mat,this.t),this.t.texture}dispose(){this.t?.dispose(),this.t=null}},Ev=ev.replace(/precision[^;]+;/g,``),ey={high:{scale:1,msaa:4,shadow:2048,grass:1,bloom:6,rays:1},mid:{scale:.85,msaa:4,shadow:1024,grass:.55,bloom:5,rays:1},low:{scale:.7,msaa:0,shadow:1024,grass:.28,bloom:4,rays:0}},ty=class{constructor(e){let t=this.r=new i0({canvas:e,antialias:!1,reversedDepthBuffer:!0,powerPreference:`high-performance`,stencil:!1});t.setPixelRatio(1),t.outputColorSpace=z,t.toneMapping=0,t.autoClear=!1,t.info.autoReset=!1,nv(t.capabilities.reversedDepthBuffer),this.sky=new xv(t),this.q=ey.high,this.casters=[],this.shScene=new _i,this.timers={},this.look={sat:1.04,vig:.22,bloom:.055,grain:.012,blur:0,sharp:.35},this.frame=0;let n=this.nt=dv(512,512,{type:l,wrapS:To,wrapT:To,minFilter:c,generateMipmaps:!0,anisotropy:16}),r=`uint P(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
      float H(ivec2 p,int per,uint s){p=((p%per)+per)%per;return float(P(uint(p.x)+P(uint(p.y)+P(s))))/4294967296.;}
      float G(vec2 p,int per,uint s){vec2 i=floor(p),f=p-i;ivec2 I=ivec2(i);vec2 u=f*f*f*(f*(f*6.-15.)+10.);
       #define K(a,b) dot(vec2(cos(6.2831*H(I+ivec2(a,b),per,s)),sin(6.2831*H(I+ivec2(a,b),per,s))),f-vec2(a,b))
       return mix(mix(K(0,0),K(1,0),u.x),mix(K(0,1),K(1,1),u.x),u.y);}
      float F(vec2 p,int per,uint s,int o){float a=1.,t=0.,n=0.;for(int i=0;i<o;i++){t+=a*G(p*float(per),per,s+uint(i));n+=a;a*=.55;per*=2;}return clamp(t/n*1.25+.5,0.,1.);}
      float W(vec2 p,int per,uint s){p*=float(per);vec2 i=floor(p),f=p-i;float d=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 q=ivec2(i)+ivec2(x,y);vec2 o=vec2(H(q,per,s),H(q,per,s+7u))+vec2(x,y)-f;d=min(d,dot(o,o));}return sqrt(d);}
      `;uv(t,lv(r+`void main(){oC=vec4(F(vUv,5,11u,6),F(vUv,7,41u,6),1.-W(vUv,24,5u),F(vUv,48,91u,3));}`),n),Y.tN.value=n.texture;let i=this.n2=dv(256,256,{wrapS:To,wrapT:To});uv(t,lv(r+`void main(){oC=vec4(F(vUv,5,211u,2),F(vUv,7,241u,3),F(vUv,11,271u,2),F(vUv,17,291u,2));}`),i),Y.tN2.value=i.texture,this.makeShadow(2048),this.comp=lv(Ev+`uniform sampler2D tS,tB,tR;uniform float uSharp,uExposure,uSat,uVig,uBloom,uGrain,uFrame,uFade,uAsp;uniform vec3 uSunS,uSh,uHi;uniform vec4 uGk;uniform vec2 uPx;uniform vec3 uPg;
      vec3 tone(vec3 x){ // Uchimura 曲線
       const float P=1.,a=1.06,m=.26,l=.32,c=1.26,b=0.;float l0=((P-m)*l)/a,S0=m+l0,S1=m+a*l0,C2=(a*P)/(P-S1),CP=-C2/P;vec3 w0=1.-smoothstep(0.,m,x),w2=step(m+l0,x),w1=1.-w0-w2;return (m*pow(x/m,vec3(c))+b)*w0+(m+a*(x-m))*w1+(P-(P-S1)*exp(CP*(x-S0)))*w2;}
      void main(){vec2 q=vUv-.5;vec3 c=texture(tS,vUv).rgb;
       /* TAA 會稍微變軟，補一點銳化；在壓縮過的亮度上做、並夾在鄰點範圍附近，亮邊才不會炸開 */if(uSharp>0.){vec3 a=texture(tS,vUv+vec2(uPx.x,0.)).rgb,b=texture(tS,vUv-vec2(uPx.x,0.)).rgb,d=texture(tS,vUv+vec2(0.,uPx.y)).rgb,e=texture(tS,vUv-vec2(0.,uPx.y)).rgb;float k=uExposure;vec4 l=vec4(dot(a,vec3(.33)),dot(b,vec3(.33)),dot(d,vec3(.33)),dot(e,vec3(.33)))*k;l/=1.+l;float L0=dot(c,vec3(.33))*k;float L1=L0/(1.+L0);float av=dot(l,vec4(.25)),lo=min(min(l.x,l.y),min(l.z,l.w)),hi=max(max(l.x,l.y),max(l.z,l.w));float L2=clamp(L1+(L1-av)*uSharp*2.,min(lo,L1)*.92,min(max(hi,L1)*1.05,.985));c*=(L2/(1.-L2))/max(L0,1e-5);}
       c=mix(c,texture(tB,vUv).rgb,uBloom);c+=texture(tR,vUv).rgb;
       c*=uExposure;c*=1.-uVig*smoothstep(.1,1.05,dot(q,q)*2.2);
       /* 草被低角度陽光照到會變成刺眼的芥末黃：黃色像素往綠推、去一點彩 */float mx=max(c.r,max(c.g,c.b)),yl=sat(min(c.r,c.g)-c.b>0.?(min(c.r,c.g)-c.b)/max(mx,1e-5):0.);c.r*=1.-yl*uGk.z;c.b+=yl*uGk.w*min(c.r,c.g);c*=1.-uPg.y*yl*smoothstep(.10,.38,mx);{/* 暗處的綠往藍推，亮的艙燈、螢火蟲不動 */float w=uPg.x*(1.-smoothstep(.10,.60,mx))*(1.-smoothstep(1.25,2.2,c.r/max(c.g,1e-5)));c.b=mix(c.b,max(c.b,c.g*mix(1.30,1.16,uPg.z)),w);c.r*=1.-w*mix(.08,.24,uPg.z);c.g*=1.-w*.06*(1.-uPg.z);}
       float L=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(L),c,uSat*uGk.x);L=max(L,1e-5);c*=pow(min(L,.9)/.18,uGk.y-1.);
       c*=mix(uSh,uHi,smoothstep(.015,.55,L));
       float pk=max(c.r,max(c.g,c.b));vec3 t=tone(max(c,0.));float tp=tone(vec3(pk)).x;vec3 hue=c/max(pk,1e-5)*tp;t=mix(t,hue,.35);t=mix(t,vec3(tp),smoothstep(.9,1.,tp)*.35);
       t=pow(clamp(t,0.,1.),vec3(1./2.2));float n=ign(gl_FragCoord.xy+uFrame*5.588)-.5;t+=n*uGrain*(1.-.6*min(L,1.))/* L 是 HDR，不夾住的話太陽圓盤上雜訊會被放大成黑白棋盤 */+(ign(gl_FragCoord.yx+uFrame*3.1)-.5)/255.;oC=vec4(t*uFade,1.);}`,{...Y,tS:{value:null},tB:{value:null},tR:{value:null},uSharp:{value:0},uSat:{value:1},uVig:{value:.2},uBloom:{value:.05},uGrain:{value:.01},uFrame:{value:0},uFade:{value:1},uAsp:{value:1},uSh:{value:new V(1,1,1)},uHi:{value:new V(1,1,1)},uGk:{value:new er(1,1,0,0)},uPx:{value:new B},uPg:{value:new V}}),this.down=lv(`uniform sampler2D tS;uniform vec2 uPx;uniform float uFirst;vec3 S(vec2 o){vec3 c=texture(tS,vUv+o*uPx).rgb;return uFirst>.5?c/(1.+max(c.r,max(c.g,c.b))*.06):c;}
      void main(){vec3 a=S(vec2(-2,-2))+S(vec2(2,-2))+S(vec2(-2,2))+S(vec2(2,2)),b=S(vec2(-1,-1))+S(vec2(1,-1))+S(vec2(-1,1))+S(vec2(1,1)),c=S(vec2(0,-2))+S(vec2(0,2))+S(vec2(-2,0))+S(vec2(2,0)),d=S(vec2(0));oC=vec4(a*.03125+b*.125+c*.0625+d*.125,1.);}`,{tS:{value:null},uPx:{value:new B},uFirst:{value:0}}),this.up=lv(`uniform sampler2D tS,tP;uniform vec2 uPx;uniform float uW;void main(){vec3 c=vec3(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)c+=texture(tS,vUv+vec2(x,y)*uPx).rgb*float((2-abs(x))*(2-abs(y)))/16.;oC=vec4(mix(texture(tP,vUv).rgb,c,uW),1.);}`,{tS:{value:null},tP:{value:null},uPx:{value:new B},uW:{value:.6}}),this.rays=lv(`uniform sampler2D tS,tZ;uniform vec3 uSunS;uniform vec3 uCol;float D(vec2 u){float z=texture(tZ,u).r;
      #ifdef REVZ
      return z<=1e-7?1.:0.;
      #else
      return z>=1.?1.:0.;
      #endif
      }
      float ig(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){vec2 d=(uSunS.xy-vUv);float a=0.,w=1.,t=0.;vec2 s=d/28.*.9;vec2 u=vUv+s*ig(gl_FragCoord.xy);for(int i=0;i<28;i++){vec2 c=clamp(u,.001,.999);vec3 k=texture(tS,c).rgb;float l=min(dot(k,vec3(.3,.6,.1)),12.);a+=D(c)*l*w;t+=w;w*=.965;u+=s;}a/=t;float f=exp(-dot(d,d)*2.6);oC=vec4(uCol*a*f*uSunS.z,1.);}`,{tS:{value:null},tZ:{value:null},uSunS:{value:new V},uCol:{value:new V}},{defines:rv()?{REVZ:1}:{}}),this.black=dv(1,1),t.setRenderTarget(this.black),t.setClearColor(0,0),t.clear(),t.setRenderTarget(null),this.post=[],this.taa=new wv(this),this.taaOn=!/[?&]taa=0/.test(location.search)}exposure(){return Y.uExposure.value}makeShadow(e){this.shN=e,this.sh?.dispose();let t=new gc(e*2,e*2,m);t.compareFunction=rv()?518:515,t.minFilter=t.magFilter=o,this.sh=new nr(e*2,e*2,{depthTexture:t,depthBuffer:!0,generateMipmaps:!1,minFilter:dl,magFilter:dl}),Y.tShadow.value=t,this.shCam=[0,1,2,3].map(()=>new vf(-1,1,1,-1,1,1e3))}setSize(e,t){e=Math.max(2,Math.round(e)),t=Math.max(2,Math.round(t)),this.W=e,this.H=t,this.r.setSize(e,t,!1),this.main?.dispose(),this.main?.depthTexture?.dispose(),this.bl?.forEach(e=>e.dispose()),this.bu?.forEach(e=>e.dispose()),this.rr?.dispose();let n=new gc(e,t,h);n.format=T,n.minFilter=n.magFilter=dl,this.main=dv(e,t,{depthBuffer:!0,depthTexture:n,samples:this.q.msaa}),this.bl=[],this.bu=[];let r=e,i=t;for(let e=0;e<this.q.bloom;e++)r=Math.max(2,r>>1),i=Math.max(2,i>>1),this.bl.push(dv(r,i)),this.bu.push(dv(r,i));this.rr=dv(Math.max(2,e>>2),Math.max(2,t>>2)),this.post.forEach(n=>n.setSize?.(e,t)),this.taa.setSize(e,t)}shadows(e,t){let n=this.r,r=Y.uShR.value,i=[r.x,r.y,r.z,r.w];n.setRenderTarget(this.sh),n.setViewport(0,0,this.shN*2,this.shN*2),n.setScissorTest(!1),n.clear(!0,!0,!1);let a=Y.uSunDir.value,o=Math.abs(a.y)>.95?new V(1,0,0):new V(0,1,0),s=e.getWorldDirection(new V);this.casters.map(e=>e.visible);for(let r=0;r<4;r++){let c=this.shCam[r],l=i[r]*1.12,u=e.position.clone().addScaledVector(s,r<1?i[r]*.5:i[r]*.12);r<2&&t&&u.lerp(t,.5);let d=60+l*2;c.left=c.bottom=-l,c.right=c.top=l,c.near=1,c.far=d*2,c.up.copy(o),c.position.set(0,0,0),c.lookAt(a.clone().negate()),c.updateMatrixWorld();let f=c.quaternion.clone().invert(),p=u.clone().applyQuaternion(f),m=2*l/this.shN;p.x=Math.round(p.x/m)*m,p.y=Math.round(p.y/m)*m,u.copy(p.applyQuaternion(c.quaternion)),c.position.copy(u).addScaledVector(a,d),c.updateMatrixWorld(),c.updateProjectionMatrix(),n.setViewport((r&1)*this.shN,(r>>1)*this.shN,this.shN,this.shN);for(let e of this.casters)e.onShadow?.(r,u,l);n.render(this.shScene,c),Y.uShM.value[r].multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)}n.setViewport(0,0,this.W,this.H)}render(e,t,n={}){let r=this.r,i=this.look;this.frame++,r.info.reset(),t.updateMatrixWorld(),Y.uCam.value.setFromMatrixPosition(t.matrixWorld),this.mark(`shadow`),this.shadows(t,n.focus),this.mark(`main`),n.pre?.(this,t),this.taaOn&&this.taa.begin(t),this.sky.mesh.material.uniforms.uInvVP.value.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse).invert(),r.setRenderTarget(this.main),r.setViewport(0,0,this.W,this.H),r.clear(!0,!0,!1),r.render(e,t),this.mark(`post`);let a=this.main.texture;for(let e of this.post)a=e.render(r,a,this.main.depthTexture,t)||a;this.taaOn&&(this.taa.end(t),a=this.taa.render(r,a,this.main.depthTexture,n.rig)),n.dof?a=(this.dof??=new Tv(!this.q.rays)).render(r,a,this.main.depthTexture,t,this.W,this.H,n.dof):this.dof?.t&&this.dof.dispose(),this.down.uniforms.tS.value=a;let o=this.W,s=this.H;this.bl.forEach((e,t)=>{this.down.uniforms.uPx.value.set(1/o,1/s),this.down.uniforms.uFirst.value=+!t,uv(r,this.down,e),this.down.uniforms.tS.value=e.texture,o=e.width,s=e.height});let c=this.bl[this.bl.length-1];for(let e=this.bl.length-2;e>=0;e--)this.up.uniforms.tS.value=c.texture,this.up.uniforms.tP.value=this.bl[e].texture,this.up.uniforms.uPx.value.set(1/c.width,1/c.height),uv(r,this.up,this.bu[e]),c=this.bu[e];let l=this.comp.uniforms,u=new V().copy(Y.uCam.value).addScaledVector(Y.uTrueSun.value,1e3).project(t),d=t.getWorldDirection(new V).dot(Y.uTrueSun.value)>0,f=this.black.texture;if(this.q.rays&&d&&Math.abs(u.x)<1.7&&Math.abs(u.y)<1.7&&Y.uTrueSun.value.y>-.02){let e=this.rays.uniforms;e.tS.value=this.bl[1].texture,e.tZ.value=this.main.depthTexture;let t=Math.max(Math.abs(u.x),Math.abs(u.y));e.uSunS.value.set(u.x*.5+.5,u.y*.5+.5,Math.min(1,Math.max(0,(1.7-t)/.7))),e.uCol.value.copy(Y.uSunCol.value).multiplyScalar(.022*q(.55,1,J(.04,.2,Y.uTrueSun.value.y))),uv(r,this.rays,this.rr),f=this.rr.texture}l.tS.value=a,l.tB.value=c.texture,l.tR.value=f;{let e=this.sky.G;e&&(l.uSh.value.copy(e.sh),l.uHi.value.copy(e.hi),l.uGk.value.copy(e.k),l.uPg.value.set(e.pk,e.gd,e.pr))}l.uSharp.value=this.taaOn&&!this.taa.cut?i.sharp:0,l.uPx.value.set(1/this.W,1/this.H),l.uSat.value=i.sat,l.uVig.value=i.vig,l.uBloom.value=i.bloom,l.uGrain.value=i.grain,l.uFrame.value=this.frame%64,l.uFade.value=n.fade??1,l.uAsp.value=this.W/this.H,uv(r,this.comp,null),this.mark(null)}mark(e){if(!this.timing)return;let t=this.r.getContext(),n=this.tq??=t.getExtension(`EXT_disjoint_timer_query_webgl2`);if(n){if(this.curQ&&=(t.endQuery(n.TIME_ELAPSED_EXT),null),e){let r=t.createQuery();t.beginQuery(n.TIME_ELAPSED_EXT,r),this.curQ=r,(this.pend??=[]).push([e,r])}this.pend=(this.pend||[]).filter(([e,n])=>{if(n===this.curQ||!t.getQueryParameter(n,t.QUERY_RESULT_AVAILABLE))return!0;let r=t.getQueryParameter(n,t.QUERY_RESULT)/1e6;return(this.timers[e]??=[]).push(r),t.deleteQuery(n),!1})}}},ny=128,ry=11,iy=.25,ay=(e,t,n,r,i=o,a=Ec,s=!1)=>{let l=new ys(e,t,t,r,n);return l.minFilter=s?c:i,l.magFilter=i,l.wrapS=l.wrapT=a,l.generateMipmaps=s,l.needsUpdate=!0,l},oy=class{constructor(e,t){Y.tH.value=ay(t.h,o0,h,D),Y.tF.value=ay(t.f,512,h,D),Y.tD.value=ay(t.detail,256,h,D,o,To),Y.tC.value=ay(t.cover,t.coverN,l,w,o,Ec);{let e=t.shore.length,n=new Uint8Array(e*2);for(let r=0;r<e;r++)n[r*2]=t.shore[r],n[r*2+1]=t.yellow[r];Y.tW.value=ay(n,t.coverN,l,k),Y.tW.value.unpackAlignment=1}let n=this.slope=dv(o0,o0,{format:k,generateMipmaps:!0,minFilter:c,anisotropy:8});uv(e,lv(`uniform highp sampler2D tH;float t(ivec2 p){return texelFetch(tH,clamp(p,ivec2(0),ivec2(${o0-1})),0).r;}
      void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec2 s=vec2(0);for(int j=-1;j<2;j++){float w=j==0?4./6.:1./6.;s.x+=w*(t(p+ivec2(1,j))-t(p+ivec2(-1,j)));s.y+=w*(t(p+ivec2(j,1))-t(p+ivec2(j,-1)));}oC=vec4(s/4.,0.,1.);}`,{tH:Y.tH}),n),Y.tSlope.value=n.texture,this.group=new ci;let r=new Float32Array(49923);for(let e=0;e<129;e++)for(let t=0;t<129;t++)r[(e*129+t)*3]=t,r[(e*129+t)*3+2]=e;let i=new wa(r,3),a=(e,t)=>{let n=[];for(let r=0;r<ny;r++)for(let i=0;i<ny;i++){if(e!==null&&i>=e&&i<e+ny/2&&r>=t&&r<t+ny/2)continue;let a=r*129+i;i+r&1?n.push(a,a+129,a+1,a+1,a+129,a+129+1):n.push(a,a+129,a+129+1,a,a+129+1,a+1)}return n},s=e=>{let t=new mo;return t.setAttribute(`position`,i),t.setIndex(e),t};this.full=s(a(null)),this.rings=[0,1,2,3].map(e=>s(a(ny/4+(e&1),ny/4+(e>>1)))),this.levels=[];let u=`uniform vec3 uLv;out vec3 vW;out float vDist;void main(){vec2 g=position.xz,p=uLv.xy+g*uLv.z;vec2 c=abs(g-${ny/2}.)/${ny/2}.;float m=smoothstep(.72,.94,max(c.x,c.y));vec2 od=fract(g*.5)*2.;vec2 q=p-od*uLv.z*m;float d=distance(q,uCam.xz);float h=macroH(q)+detH(q)*(1.-smoothstep(20.,60.,d));vW=vec3(q.x,h,q.y);vDist=d;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;for(let e=0;e<ry;e++){let t=iv({vs:u,fs:`in vec3 vW;in float vDist;
    /* 枯草屑：每格一根，方向、長度、彎度、顏色各自亂數；壓在下面的邊上有一道暗影 */
    vec3 litter(vec3 c,vec2 p,float S,int sd){vec2 g=p/S,i0=floor(g);float aw=max(fwidth(p.x),fwidth(p.y)),top=-1.;vec3 o=c;float dk=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 q=ivec2(i0)+ivec2(x,y);vec4 h=h4i(q+ivec2(sd*517,sd*131));if(h.w<.10||h.w<top)continue;vec2 d=(g-vec2(q)-.15-.7*h.xy)*S;float a=h.z*6.2832,u=dot(d,vec2(cos(a),sin(a))),k=fract(h.w*17.3),v=dot(d,vec2(-sin(a),cos(a)))+(k-.5)*u*u*14.;float L=S*(.35+.50*fract(h.w*7.7)),w=(.0012+.0030*k*k)*(1.-.6*abs(u)/L);float m=(1.-smoothstep(w-aw*.5,w+aw*.5,abs(v)))*step(abs(u),L);dk=max(dk,(1.-smoothstep(w,w+.004,abs(v+.002)))*step(abs(u),L)*.55);if(m>.01){vec3 s=mix(vec3(.115,.082,.042),vec3(.34,.27,.145),pow(fract(h.w*31.),1.6));s=mix(s,mix(vec3(.10,.115,.040),vec3(.085,.135,.030),fract(h.w*53.)),step(.56,k)*.8);o=mix(c,s*(.75+.5*abs(u)/L),m);top=h.w;}}return top>0.?o:c*(1.-dk);}
    /* 遠坡的草叢顆粒：草是直立的，掠射看過去一叢仍是一叢，不會像地面花紋那樣壓扁。所以沿視線方向拉長 6 倍取樣，
       投影後剛好是幾像素大的顆粒；八個固定方位、兩個倍頻之間混合，花紋釘在地上不會游動。la、lb：一像素的橫向與縱深寬度 */
    float sward(vec2 p,float la,float lb){vec2 v=p-uCam.xz;float th=atan(v.y,v.x)*8./PI,i0=floor(th),f=th-i0,o=log2(max(la*13.,8.)),o0=floor(o),of=o-o0,s=0.;for(int k=0;k<2;k++)for(int j=0;j<2;j++){float A=(i0+float(k))*PI/8.,S=exp2(o0+float(j));vec2 e=vec2(cos(A),sin(A)),q=vec2(dot(p,e)/(S*6.),dot(p,vec2(-e.y,e.x))/S)+e.yx*3.7;s+=(k==0?1.-f:f)*(j==0?1.-of:of)*(textureLod(tN,q,max(0.,log2(512.*max(la*1.1/S,lb*.30/(S*6.))))).r-.5);}return s;}
    void main(){vec2 p=vW.xz;float pa,pb;{float a=length(dFdx(p)),b=length(dFdy(p));pa=min(a,b);pb=max(a,b);gF=log2(512.*max(min(a,b)*2.,max(a,b)*.3)+1e-6);}vec4 cv=cover(p);vec3 N0=groundN(p);float dist=distance(vW,uCam);float dry;vec3 g=grassCol(p,cv,dry);
     vec4 a=nz(p/3.1),b=nz(p/.83+.3),m=nz(p/37.);
     float pathD=cv.r*12.;float ed=(m.r-.5)*1.4+(a.g-.5)*.9;float path=1.-smoothstep(.35,1.25,pathD+ed*.5);
     vec3 soil=mix(vec3(.105,.074,.046),vec3(.185,.140,.092),a.r)*(.72+.5*b.g);soil=mix(soil,vec3(.33,.30,.26),smoothstep(.66,.8,b.b)*.55);
     float far=smoothstep(14.,70.,dist);
     // 遠處的草坡：草葉平均色＋成叢明暗＋迎光草尖
     float tk=tuftK(p,-1.),c3=nz(p/.6).a;float tuft=(c3-.5)*.8*(1.-smoothstep(40.,160.,dist));
     {float ru=rush(p,cv);if(ru>0.)g=mix(g,rushCol(p,cv).rgb,ru*.80);}float gu=mix(gust(p),.42,.75*smoothstep(600.,1500.,dist)),nv0=sat(dot(N0,normalize(uCam-vW)));g=mix(g,dot(g,vec3(.35,.5,.15))*vec3(1.16,1.18,.86),gu*.30*far);vec3 gr=g*1.16*(mix(.95,mix(.60,1.30,tk),mix(1.,.30,smoothstep(220.,900.,dist)))+tuft)*(1.+.66*(gu-.42)*far)*(1.+.45*pow(1.-nv0,4.)*far);float sw=dist>380.?sward(p,pa,pb)*smoothstep(380.,900.,dist):0.;gr*=max(.4,1.+mix(2.9,1.9,smoothstep(2500.,7000.,dist))*sw);float slope=1.-N0.y;float rock=smoothstep(.16,.30,slope+(m.r-.5)*.12+(a.r-.5)*.05);
     float cover0=mix(.30,.96,far)*(.55+.45*smoothstep(.1,.5,cv.b));float lt=nz(p*mat2(.8,.6,-.6,.8)/vec2(.42,.13)).r*.4+nz(p*mat2(.5,-.866,.866,.5)/vec2(.36,.11)+.4).a*.35+nz(p*mat2(.3,.954,-.954,.3)/vec2(.21,.034)).r*.25;float tall=smoothstep(.10,.45,cv.b);
     float nr=1.-smoothstep(1.5,7.,dist);vec3 th=mix(vec3(.040,.036,.018),vec3(.175,.140,.070),smoothstep(.36,.66,lt));
     if(nr>0.){vec3 lit=mix(vec3(.034,.027,.016),vec3(.062,.047,.028),b.g)*(.55+.8*nz(p/.31).a);lit=litter(lit,p,.050,1);lit=litter(lit,p*mat2(.8,.6,-.6,.8),.105,2);lit=litter(lit,p*mat2(.34,-.94,.94,.34)+.03,.078,3);lit=litter(lit,p*mat2(-.5,.866,-.866,-.5),.062,4);/* 高草底下整片壓暗後，只剩一塊深色地板：讓亮的草屑更亮、暗的縫更暗，平均不變 */float ll=dot(lit,vec3(.3,.6,.1));lit*=mix(1.,clamp(.45+ll*11.,.55,3.4),tall);th=mix(th,lit*1.25*mix(vec3(.80,1.22,.62),vec3(.92,1.08,.85),tall),nr);}th=mix(th,g*mix(.28,1.45,smoothstep(.36,.64,lt)),.72*(1.-tall)*(1.-.62*nr));th*=mix(1.,.55,tall);/* 貼近時看得到真的草葉與草屑，不必再混平均草色，那會把草屑的明暗沖平 */cover0*=1.-.85*nr*tall*(1.-path);vec3 alb=mix(mix(th,soil*.62,path),gr,cover0);alb=mix(alb,soil,path*mix(1.,.65,far));
     float fl=cv.a;if(fl>.2){vec4 fc=bloomC(p,fl);alb=mix(alb,fc.rgb*.62,fc.a*far);}
     vec3 rk=mix(vec3(.17,.165,.155),vec3(.30,.285,.26),a.r)*(.7+.6*b.r);alb=mix(alb,rk,rock);
     float wd=shoreD(p)+(a.g-.5)*1.6+(b.r-.5)*.6;float bank=1.-smoothstep(-.5,1.5,wd);vec2 pr=p*mat2(.6,.8,-.8,.6);float pz=nz(p/5.3).g,p1=smoothstep(.56,.74,nz(p/4.1).b)*smoothstep(.46,.56,pz),p2=smoothstep(.52,.72,nz(pr/1.5).b)*smoothstep(.40,.54,nz(p/2.9+.4).r),p3=smoothstep(.50,.72,nz(p/.62).b)*.55;vec3 peb=mix(mix(vec3(.13,.112,.085),vec3(.25,.218,.170),a.r),mix(vec3(.15,.15,.145),vec3(.37,.345,.31),nz(pr/2.2).a),max(p1,max(p2*.9,p3)))*(.72+.5*b.g);alb=mix(alb,peb,bank*.92);{float nb=bank*smoothstep(30.,10.,dist);if(nb>.01){float sp=smoothstep(.36,.62,nz(p/3.3).g*.6+nz(p/9.).b*.4),lo=smoothstep(1.4,-.2,wd);vec3 q=cobble(alb,p,.060,.18+.50*sp*lo);q=cobble(q,p+3.1,.125,.10+.52*sp*lo);q=cobble(q,p+7.7,.27,.04+.22*sp);alb=mix(alb,q,nb);}}float wetK=1.-smoothstep(-.2,.9,wd);alb*=mix(1.,.55,wetK);
     float d2=length(p);float mt=smoothstep(3000.,6000.,d2);float forest=smoothstep(.48,.62,nz(p/2300.).r*.7+nz(p/610.).g*.3)*smoothstep(1700.,2600.,d2);alb=mix(alb,vec3(.028,.046,.018)*(.7+.8*nz(p/190.).g),forest*.85);
     float snow=smoothstep(820.,1150.,vW.y+ (nz(p/1500.).r-.5)*500.-slope*600.);alb=mix(alb,mix(vec3(.20,.19,.18),alb,.4),smoothstep(420.,760.,vW.y));alb=mix(alb,vec3(.75),snow);
     vec3 n=N0;float bump=(1.-smoothstep(50.,260.,dist));vec2 e=vec2(.35,0.)*(1.+dist*.02);float s0=nz(p/5.).r;vec2 dn=vec2(nz((p+e.xy)/5.).r-s0,nz((p+e.yx)/5.).r-s0);n=normalize(n-vec3(dn.x,0.,dn.y)*2.1*bump*(1.-path*.4)*(1.-.65*bank));
     vec3 L=uSunDir,V=normalize(uCam-vW);float gt=(1.-path)*(1.-rock)*(1.-bank);
     Surf s;s.alb=alb;s.n=normalize(mix(n,vec3(0,1,0),.25*gt*far));s.rough=mix(.95,mix(.52,.80,smoothstep(5.,40.,distance(vW,uCam))),wetK);/* 遠處的濕礫石不能像鏡面，逆光會整條死白 */s.metal=0.;s.ao=mix(.55+.35*b.g,1.,far);s.emi=vec3(0);s.trans=g*vec3(1.1,1.25,.5)*gt*far*.8*(.35+.65*pow(sat(dot(-V,L)),2.));
     vec4 trp=vec4(0);if(max(abs(p.x-uTramp.x),abs(p.y-uTramp.y))<44.)trp=texture(tTramp,p*uTramp.z);s.alb=mix(s.alb,soil*mix(.5,.8,b.g)*(1.-.25*sat(trp.w-1.)),min(1.,trp.w*.8)*(1.-far)*(1.-wetK));float fsh=farShade(vW);s.ao*=mix(.68,1.,fsh);/* 島與雲的影子裡，頭頂的天光也被擋掉一部分 */s.shade=fsh*csm(vW,N0,dist)*(far*gt>.01?mix(1.,relief(p),far*gt*smoothstep(.10,.30,cv.b)):1.);{/* 高草底下的地面曬不太到太陽。畫質低時草疏，露出來的地會一塊亮一塊暗，所以壓得更暗、更接近草色 */float th0=uTramp.w,dk=(1.-.7*trp.z*(1.-.8*th0))*tall*(1.-path)*(1.-bank)*(1.-far);s.alb=mix(s.alb,g*mix(.22,1.25,smoothstep(.40,.62,lt)),.66*th0*dk);/* 帶著草絲的紋理，不然是一塊綠氈 */s.ao*=mix(1.,mix(.60,.95,th0),dk);s.shade*=mix(1.,mix(.50,.30,th0),dk);/* 低畫質的草只長到 420 公尺，再過去只剩地表，要壓暗一點才接得上 */s.alb*=1.-.36*smoothstep(.7,1.,th0)*smoothstep(290.,430.,dist)*(1.-.7*smoothstep(900.,2600.,dist));}
     vec3 c=light(s,vW);
     // 逆光草尖的亮邊（遠坡）
     c+=g*vec3(1.2,1.15,.6)*uSunCol*s.shade*gt*far*pow(sat(dot(-V,L)),5.)*.30*(.5+tuft);
     c+=pulse(p)*(dot(g,vec3(.33))*.4+g*.9);oC=vec4(aerial(c,vW),1.);}`,uniforms:{uLv:{value:new V}}}),n=new _s(e?this.rings[0]:this.full,t);n.frustumCulled=!1,n.renderOrder=100+e,this.levels.push(n),this.group.add(n)}}update(e){let t=0,n=0;for(let r=0;r<ry;r++){let i=iy*2**r,a=this.levels[r],o=Math.floor(e.x/(2*i))*2*i,s=Math.floor(e.z/(2*i))*2*i;a.material.uniforms.uLv.value.set(o-ny/2*i,s-ny/2*i,i),r&&(a.geometry=this.rings[+(t-o>=i)+(n-s>=i?2:0)]),t=o,n=s}}},sy=64,cy=1400,ly=1024;function uy(e,t=sy){let n=[],r=[];for(let i=0;i<t;i++){let t=n.length/3;for(let t=0;t<e;t++)n.push(-1,t/e,i,1,t/e,i);n.push(0,1,i);for(let n=0;n<e-1;n++){let e=t+n*2;r.push(e,e+1,e+2,e+1,e+3,e+2)}let a=t+(e-1)*2;r.push(a,a+1,a+2)}let i=new yf;return i.setAttribute(`position`,new wa(new Float32Array(n),3)),i.setIndex(r),i}var dy=`
in vec4 iT;uniform float uTile,uDens,uFade0,uFade1,uIn0,uIn1,uMaxL,uPxA,uNR;
out vec3 vW,vN,vTan;out vec4 vC;out vec4 vA;out vec3 vAmb;flat out vec4 vR;out vec3 vCol2;
float densAt(float d){return uDens*pow(min(1.,uNR/max(d,.01)),1.28);}
void main(){
 int id=int(iT.z+.5)*${sy}+int(position.z+.5);vec4 r=h4(uvec2(ivec2(floor(iT.xy/uTile+.5))+ivec2(1<<18))*uvec2(3u,7u)+uvec2(id*131,id*17+int(uTile)));vec4 r2=h4(uvec2(uint(id)+uint(r.x*65535.),uint(r.y*65535.)));
 vec2 p=iT.xy+r.xy*uTile;float dist=distance(vec3(p.x,uCam.y,p.y),uCam);float D=densAt(dist)*smoothstep(uFade1,uFade0,dist)*smoothstep(uIn0,uIn1,dist);
 float rank=(float(id)+.5)/(uMaxL*${sy}.);float th=D*uTile*uTile/(uMaxL*${sy}.);float keep=smoothstep(0.,.22,(th-rank)/max(th,1e-5));
 // 排不上號、或整根在畫面外的，後面的幾十次貼圖取樣都省下來
 if(keep<=0.){gl_Position=vec4(2,2,2,1);return;}float gh=groundH(p);{vec4 q=projectionMatrix*viewMatrix*vec4(p.x,gh+.3,p.y,1.);vec2 e=q.ww+1.7*(vec2(projectionMatrix[0][0],projectionMatrix[1][1])+1.);if(any(greaterThan(abs(q.xy),e))){gl_Position=vec4(2,2,2,1);return;}}
 vec4 cv=cover(p);float dry;vec3 col=grassCol(p,cv,dry);
 // 成叢：找最近的叢心，同叢共享方向、高度與色調
 vec2 cp=p/.62;ivec2 ci=ivec2(floor(cp));float bd=9.;vec4 ch=vec4(0);vec2 cc=vec2(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 q=ci+ivec2(x,y);vec4 h=h4i(q);vec2 e=vec2(q)+h.xy-cp;float d=dot(e,e);if(d<bd){bd=d;ch=h;cc=e;}}
 float pd=cv.r*12.+(nzL(p/37.,0.).r-.5)*.7;float path=1.-smoothstep(.35,1.35,pd);vec2 wq=warpQ(p);float r8=nzL(wq/8.3,0.).r,r21=nzL(wq/21.+.7,0.).r,tk=smoothstep(.34,.66,r8*.42+nzL(wq/2.7+.31,0.).g*.33+r21*.25);/* 同 tuftK */
 vec3 spc=species(p);float cs=smoothstep(.10,.42,cv.b);float H=cv.b*mix(.99,.62+.75*ch.z,cs)*mix(.26,1.24,pow(r2.x,.85))*mix(1.,.20,path)*(1.+.18*spc.y-.12*spc.x);H*=.62+.78*tk;H=max(H,.045);float ru=rush(p,cv);H=mix(H,max(H*1.1,.56+.46*r2.x),ru);if(ru>0.){vec4 rc=rushCol(p,cv);rc.rgb=mix(rc.rgb,mix(vec3(.125,.100,.050),vec3(.075,.105,.036),rc.w),step(.78,r2.y)*.8);col=mix(col,rc.rgb,ru*.90);dry=mix(dry,rc.w,ru);}
 float kind=r2.y;float stalk=step(.965-.05*spc.y,kind)*(1.-path)*step(.22,cv.b)*step(20.+14.*r2.w,dist);float weed=step(kind,.045)*(1.-path);H*=1.+stalk*.55;H*=1.-weed*.35;H*=1.+.45*smoothstep(320.,800.,dist);
 vec3 N0=groundN(p);keep*=smoothstep(.30,.85,dist);float wd=shoreD(p)+(tk-.5)*2.6+(r2.x-.5)*.7;if((wd<.60&&r2.y<.94)||shoreD(p)<.0)keep=0.;H*=mix(.40,1.,smoothstep(.7,3.4,wd));if(1.-N0.y>.20+.1*r2.w+.22*(1.-smoothstep(3.,6.,shoreD(p)))||path>.6+.8*r2.w)keep=0.;
 if(keep<=0.){gl_Position=vec4(2,2,2,1);return;}
 vec4 tr=vec4(0);vec2 tc=abs(p-uTramp.xy);float inT=1.-smoothstep(44.,47.,max(tc.x,tc.y));if(inT>0.){tr=textureLod(tTramp,p*uTramp.z,0.);tr.z*=inT;}
 float fold=sat(tr.z)*mix(.25,1.,smoothstep(.10,.30,cv.b));/* 短草壓不出明顯的痕 */if(fold>.01){/* 倒伏的草：順著倒的方向看是亮的葉面，迎著看是暗的葉背 */vec2 lv=normalize(p-uCam.xz+1e-3);col=mix(col,dot(col,vec3(.35,.5,.15))*vec3(1.22,1.16,.80),fold*.45)*(1.+fold*(.14+.42*dot(tr.xy,lv)));}
 float ang=(ch.w*2.*cs+r2.z*mix(2.,1.1,cs)+r.w*.5)*PI;vec2 f=vec2(cos(ang),sin(ang));vec2 fc=normalize(f+cc*-.9*cs+1e-4);
 float g=gust(p);float lean=.20+.62*r2.w*r2.w+.24*ch.y+weed*.5-stalk*.2+.45*(1.-r2.x)*r.x;lean*=1.-.55*ru;
 vec2 bend=fc*lean;float fl=sin(uTime*(3.2+2.*r.z)+r.w*40.+dot(p,uWind.xy)*1.7);
 bend+=uWind.xy*uWind.z*(.10+.95*g*g+.06*fl*(.4+g))*(1.-.5*weed)*(.55+H);
 bend=mix(bend,tr.xy*2.6+f*.25,fold);H*=(1.-.35*fold)*(1.-.82*sat(tr.w-1.));
 float bl=length(bend);float a=atan(bl)*1.18;vec2 bd2=bend/max(bl,1e-4);
 float t=position.y;vec3 up=normalize(mix(vec3(0,1,0),N0,.45));
 // 二次曲線的草葉：下半挺、上半垂，長度大致不變；壓倒時整根貼地
 float droop=(.15+.55*r2.z*r2.z)*(1.-stalk*.6)*smoothstep(.10,.34,H);float a1=mix(a*.42,1.30,fold),a2=mix(a*1.55+droop,1.50,fold);vec3 dn=vec3(bd2.x,0,bd2.y);
 vec3 P1=(up*cos(a1)+dn*sin(a1))*H*.52,P2=P1+(up*cos(a2)+dn*sin(a2))*H*.56;vec3 c=vec3(p.x,gh-.02,p.y)+P1*(2.*t*(1.-t))+P2*t*t;c.y=max(c.y,gh+.012*t-.02*(1.-t));vec3 tan_=normalize(P1*(1.-t)+(P2-P1)*t);
 float wide=pow(uDens/max(D,1e-3),.52);/* 少掉的根數由寬度補，但補太多中景就像玉米葉 */float w=(.0013+.0021*r.z*r.z)*clamp(sqrt(H/.42),.78,1.12)*(1.+weed*2.2+.35*spc.x-stalk*.3)*min(wide,60.)*mix(1.55,1.,smoothstep(.08,.26,H));
 float prof=stalk>.5?(t>.80?1.9*(1.-smoothstep(.93,1.,t))+.3:.45):mix(.75,1.,smoothstep(0.,.25,t))*(1.-pow(t,2.6)*.92);w*=prof;float mw=dist*uPxA*mix(mix(.50,.36,t),mix(.66,.50,t),smoothstep(60.,200.,dist));/* 中景的最小寬度收窄，否則一像素多的葉子讀起來像玉米葉 */
 vec3 vd=normalize(uCam-c);vec3 side=normalize(vec3(-f.y,0,f.x)+1e-4);vec3 sv=normalize(cross(tan_,vd));sv*=sign(dot(side,sv)+1e-4);side=normalize(mix(side,sv,.35+.55*smoothstep(8.,40.,dist)));vec3 off=side*w+sv*max(0.,mw-w*dot(side,sv));
 vec3 wp=c+off*position.x*keep;wp=mix(vec3(p.x,gh-.05,p.y),wp,keep);
 vec3 n=normalize(cross(side,tan_));if(dot(n,vd)<0.)n=-n;
 vW=wp;vN=n;vTan=side;float gfar=smoothstep(12.,70.,dist);col=mix(col,dot(col,vec3(.35,.5,.15))*vec3(1.16,1.18,.86),g*.30);col*=(1.+.66*(g-.42)*mix(.45,1.,gfar))*mix(1.,mix(.60,1.30,tk),mix(.45,1.,gfar));{/* 四十公尺外花就小到看不見了：先讓一部分草葉的上半帶花色，兩百公尺外再整片上色 */float fk=smoothstep(200.,420.,dist),fm=smoothstep(35.,95.,dist)*(1.-fk);if(fk+fm>0.&&cv.a>.2){vec4 fc=bloomC(p,cv.a);col=mix(col,fc.rgb*.62,fc.a*fk);float pick=step(fract(r2.w*13.7),fc.a*1.05);col=mix(col,fc.rgb*1.05,pick*fm*smoothstep(.30,.75,t));}}/* 花海的遠色，跟地表同一套 */vC=vec4(col,dry);vA=vec4(position.x,t,H,dist);vR=vec4(r2.xyz,stalk+weed*2.);
 float near=1.-smoothstep(12.,55.,dist);vAmb=ambient(normalize(mix(vec3(0,1,0),n,.35)));vR.w+=0.;
 vCol2=vec3(farShade(wp)*mix(1.,relief(wq,r8,r21),smoothstep(3.,14.,dist)*smoothstep(.10,.30,cv.b)),g,fold);
 gl_Position=keep<=0.?vec4(2,2,2,1):projectionMatrix*viewMatrix*vec4(wp,1.);}`,fy=`
in vec3 vW,vN,vTan;in vec4 vC;in vec4 vA;in vec3 vAmb;flat in vec4 vR;in vec3 vCol2;
void main(){float t=vA.y,dist=vA.w;vec3 v=normalize(uCam-vW),l=uSunDir;float far=smoothstep(10.,60.,dist);
 vec3 n=normalize(vN+vTan*vA.x*.75*(1.-far));n=normalize(mix(n,vec3(0,1,0),.25+.45*far));if(dot(n,v)<0.&&far<.5)n=normalize(n-2.*dot(n,v)*v*.5);
 vec3 base=vC.rgb;float mid=smoothstep(30.,130.,dist);float live=fract(vR.x*7.31+vR.y*3.7);base=mix(base,vec3(.062,.118,.024)*(.8+.5*vR.z),smoothstep(.45,.75,live)*(.62-.25*vC.a)*(1.-mid));base=mix(base,vec3(.235,.195,.095),step(live,.12)*.40*(1.-mid));float dead=step(.90,vR.x)*(1.-vC.a*.5)*(1.-.7*mid);base=mix(base,vec3(.27,.215,.105),dead*.6);base=mix(base,vec3(.27,.21,.12),step(.5,vR.w)*(1.-step(1.5,vR.w))*smoothstep(.5,.85,t)*.85);base=mix(base,vec3(.055,.10,.026),step(1.5,vR.w)*.7);
 base*=(1.+.30*vCol2.z*(1.-far*.5))*mix(.74+.52*vR.y,1.,mid*.75)*(1.-.20*(1.-smoothstep(.0,.34,abs(vA.x)))*(1.-far));base=mix(base,vec3(.24,.175,.080),smoothstep(.70,1.,t)*step(.66,vR.z)*.55*(1.-far*.6));base=mix(base,vec3(.19,.155,.08),(1.-smoothstep(.0,.26,t))*.32*(1.-far));vec3 tip=mix(base*vec3(1.16,1.24,1.02),vec3(.30,.255,.12),vC.a*.24*t);
 vec3 alb=mix(base*vec3(.62,.70,.55),tip,smoothstep(.0,.9,t));alb=mix(alb,base*1.02,mid*.55);alb*=.9+.2*abs(vA.x)*(1.-far);
 float ao=mix(.11,1.,pow(sat(t*1.12+.02),.90+.75*(1.-far)));ao=mix(ao,1.,far*.35+.38*mid)*(1.-.3*vCol2.z);
 float sh=vCol2.x*csm(vW,vec3(0,1,0),dist);sh*=mix(ao,1.,.14);
 float nl=dot(n,l);vec3 c=alb/PI*(max(nl,0.)*.85+.15)*uSunCol*sh;
 float vl=sat(dot(-v,l));vec3 tr=alb*vec3(.86,1.22,.46);c+=tr/PI*uSunCol*sh*(sat(-nl)*.55+.18+1.9*pow(vl,4.))*(1.-.80*uNight)*smoothstep(.05,.7,t)*.95;
 vec3 h=normalize(l+v);float sp=pow(sat(dot(n,h)),38.)*(.05+.95*pow(1.-sat(dot(v,h)),5.));c+=uSunCol*sh*sp*mix(.40,1.7,uNight)*smoothstep(.2,.8,t)*(1.+vCol2.y+uWet*2.);
 c=glint(c);c+=alb*vAmb*ao*1.05*mix(.68,1.,vCol2.x);c+=pulse(vW.xz)*(dot(alb,vec3(.33))*vec3(.7)+alb*1.7)*t*t*t;oC=vec4(aerial(c,vW),1.);}`,py=`
in vec4 iT;in vec2 aF;uniform float uTile,uMaxL,uPxA;out vec3 vW,vN;out vec4 vA;flat out vec3 vFc,vFd;out vec2 vS;
void main(){int id=int(iT.z+.5)*16+int(position.z+.01);vec4 r=h4(uvec2(ivec2(floor(iT.xy/uTile+.5))+ivec2(1<<18))*uvec2(11u,5u)+uvec2(id*77,id*31));vec4 r2=h4(uvec2(uint(r.x*65535.),uint(r.w*65535.)+uint(id)));
 vec2 p=iT.xy+r.xy*uTile;float dist=distance(vec3(p.x,uCam.y,p.y),uCam);vec4 cv=cover(p);float pd=cv.r*12.;
 float cl=nzL(p/5.7,0.).r;float yel=smoothstep(.3,.8,yellowF(p));float den=max(cv.a*cv.a*1.1,.95*yel)*smoothstep(.34,.62,cl+max(cv.a,.95*yel)*.35)+.012*step(.55,cl);
 int kd=int(position.z+.01)&3;/* 穗狀與球狀各自成片，不是均勻混在一起 */if(kd==2)den*=mix(2.1*smoothstep(.44,.60,nzL(p/47.+.3,0.).r*.6+nzL(p/11.,0.).g*.4)+.05,.06,yel);if(kd==3)den*=mix(1.8*smoothstep(.45,.60,nzL(p/39.+.7,0.).b*.6+nzL(p/9.+.4,0.).r*.4)+.10,.15,yel);float fall=1.;float keep=step(r.z,den*1.)*step(.55,pd)*step(.8,shoreD(p))*(1.-smoothstep(150.,190.,dist))*step(r2.w,fall);
 float zone=nzL(p/143.,0.).r,z2=nzL(p/61.,0.).g;float ty=r2.x+(zone-.5)*2.4;vec3 fc=ty<.33?vec3(.80,.72,.42):ty<.62?vec3(.72,.14,.30):ty<.85?vec3(.30,.22,.68):vec3(.86,.84,.80);if(yel>.3?r2.y>.1:cv.a<.45&&r2.y>.4)fc=mix(vec3(.84,.66,.10),vec3(1.05,.80,.06),yel);if(kd==2)fc=r2.x<.62?mix(vec3(.20,.17,.62),vec3(.36,.20,.66),r2.w):r2.x<.86?vec3(.66,.22,.44):vec3(.78,.74,.78);if(kd==3)fc=mix(vec3(.60,.12,.42),vec3(.72,.36,.60),r2.w);
 float H=(cv.b*.95+.20+.10*yel)*(.75+.5*r2.z)*(kd==3?.88:1.);float g=gust(p);vec2 b=vec2(cos(r.w*6.28),sin(r.w*6.28))*.12+uWind.xy*uWind.z*(.05+.5*g*g+.03*sin(uTime*3.+r.w*30.));
 vec4 tr=vec4(0);vec2 tc=abs(p-uTramp.xy);if(max(tc.x,tc.y)<46.)tr=textureLod(tTramp,p*uTramp.z,0.);b=mix(b,tr.xy*2.,sat(tr.z));
 int part=int(fract(position.z)*8.+.5);float gh=groundH(p);vec3 up=normalize(vec3(b.x,1.,b.y));vec3 root=vec3(p.x,gh,p.y),uh=up;vec3 wp;vec3 n;vS=position.xy;vec2 q2=position.xy;
 vec3 tx=normalize(cross(up,vec3(.3,.1,.9))),tz=cross(tx,up);
 if(part==0){vec3 vd=normalize(uCam-root);vec3 sd=normalize(cross(up,vd));float t=position.y;wp=root+up*H*t*t+vec3(0,1,0)*H*(t-t*t)+sd*position.x*max(.0017,dist*uPxA*.5);n=vd;vFd=vec3(.07,.11,.03);}
 else{float R=(.015+.014*r2.y)*(1.+dist*.030)*mix(cv.a>.45?1.2:.9,1.45,yel)*(.72+.62*r.x*r.x);vec3 c=root+up*H;/* 每朵朝自己的方向歪 */{vec3 fn=normalize(up+vec3(cos(r.y*40.),0.,sin(r.y*40.))*(.15+.75*r2.w*r2.w));tx=normalize(cross(fn,vec3(.3,.1,.9)));tz=cross(tx,fn);up=fn;}vec2 q=position.xy;float rr=length(q);float cup=.35+.5*r2.z;wp=c+(tx*q.x+tz*q.y)*R+up*R*rr*cup;n=normalize(up-(tx*q.x+tz*q.y)*cup*.9);vFd=vec3(1.);}
 if(part>=2){float ds=1.+dist*.030,sa=aF.y+r.x*6.28;vec3 rd=tx*cos(sa)+tz*sin(sa),sd=normalize(cross(up,rd)),c0=root+uh*H,dr;float S;if(part==2){/* 穗：由下往上變小，頂端是還沒開的花苞 */float L=(.10+.10*r2.y)*min(ds,2.5);c0+=up*L*(aF.x-.35)+rd*.004*ds;S=mix(.021,.007,aF.x*aF.x)*ds;dr=normalize(rd+up*mix(.25,1.6,aF.x));vFd=vec3(1.-.45*aF.x);}else{/* 球：半球面上三圈小花 */float e=mix(1.57,.10,aF.x);S=(.013+.008*r2.y)*ds;dr=normalize(rd*cos(e)+up*sin(e)+up*.12);vFd=vec3(1.15-.4*aF.x);}wp=c0+dr*S*q2.y+sd*S*.62*q2.x*(part==3?.75:1.);n=normalize(dr*.5+rd*.35+up*.55);}
 vFc=fc;vW=wp;vN=n;vA=vec4(float(part),position.y,H,dist);if(keep<.5)gl_Position=vec4(2,2,2,1);else gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,my=`in vec3 vW,vN;in vec4 vA;flat in vec3 vFc,vFd;in vec2 vS;void main(){vec3 v=normalize(uCam-vW),n=normalize(vN);if(dot(n,v)<0.)n=-n;vec3 a=vFd;float tr=.4;if(vA.x>1.5){a=vFc*vFd*mix(.55,1.12,vS.y);tr=.8;}else if(vA.x>.5){float r=length(vS);a=mix(vFc*.62,vFc,smoothstep(.2,.9,r));a=mix(vec3(.62,.42,.06),a,smoothstep(.22,.34,r));a*=a*.55+.45;tr=.9;}
 float sh=farShade(vW)*csm(vW,n,vA.w);float nl=dot(n,uSunDir);vec3 c=a/PI*uSunCol*sh*(max(nl,0.)+.12+tr*(1.-.6*uNight)*(sat(-nl)*.6+pow(sat(dot(-v,uSunDir)),4.)*.8))+a*ambient(n)+pulse(vW.xz)*a*1.6;oC=vec4(aerial(c,vW),1.);}`,hy=`
in vec4 iT;in float aQ;uniform float uTile,uPxA;out vec3 vW,vN;out vec4 vA;flat out vec3 vCc;
void main(){int id=int(iT.z+.5)*16+int(position.z+.01);vec4 r=h4(uvec2(ivec2(floor(iT.xy/uTile+.5))+ivec2(1<<18))*uvec2(13u,9u)+uvec2(id*57,id*23));vec4 r2=h4(uvec2(uint(r.x*65535.)+uint(id),uint(r.w*65535.)));
 vec2 p=iT.xy+r.xy*uTile;float dist=distance(vec3(p.x,uCam.y,p.y),uCam);vec4 cv=cover(p);vec3 sp=species(p);float pd=cv.r*12.;
 float cl=nzL(p/6.1+.3,0.).g;float den=(.16+.84*sp.y+.25*smoothstep(.5,.62,cl))*smoothstep(.16,.34,cv.b)*(1.-.6*sp.x);
 float keep=step(r.z,den)*step(.9,pd)*step(1.9,shoreD(p))*step(dist,21.+13.*r2.w)*smoothstep(.75,1.7,dist)*smoothstep(.8,1.3,distance(p,uTramp.xy));/* 貼著車手的草穗會像印在衣服上的圖案 */
 float ty=r2.x+sp.y*.45;float H=cv.b*(1.12+.50*r2.y)+.10;float g=gust(p);float ang=r.w*6.28;vec2 b=vec2(cos(ang),sin(ang))*(.10+.16*r2.z)+uWind.xy*uWind.z*(.06+.62*g*g+.05*sin(uTime*(2.6+r.w)+r.w*30.)*(.4+g));
 vec4 tr=vec4(0);vec2 tc=abs(p-uTramp.xy);if(max(tc.x,tc.y)<46.)tr=textureLod(tTramp,p*uTramp.z,0.);float fold=sat(tr.z);b=mix(b,tr.xy*2.4,fold);
 float bl=length(b);vec2 bd=b/max(bl,1e-4);vec3 dn=vec3(bd.x,0,bd.y),up=vec3(0,1,0);float a=atan(bl);float nod=(ty<.40?.10:ty<.75?.35:.75)*(.6+.8*r2.z);float a1=mix(a*.5,1.3,fold),a2=mix(a*1.35+nod,1.5,fold);
 vec3 P1=(up*cos(a1)+dn*sin(a1))*H*.62,P2=P1+(up*cos(a2)+dn*sin(a2))*H*.42;vec3 root=vec3(p.x,groundH(p)-.01,p.y);vec3 vd=normalize(uCam-root-P1);vec3 wp,n;float t;float L=ty<.40?.055+.05*r2.z:.11+.09*r2.z;
 vec3 stem=mix(vec3(.13,.145,.045),vec3(.27,.21,.095),r2.z);
 if(aQ<.5){t=position.y;vec3 T=normalize(P1*(1.-t)+(P2-P1)*t);vec3 sd=normalize(cross(T,vd));wp=root+P1*2.*t*(1.-t)+P2*t*t+sd*position.x*max(.00085,dist*uPxA*.42);n=normalize(cross(sd,T));vCc=stem;vA=vec4(0.,t*.8,H,dist);}
 else{float k=(aQ-1.)/23.;float t0=1.-L/H*(1.-k);t=t0;vec3 T=normalize(P1*(1.-t)+(P2-P1)*t),c=root+P1*2.*t*(1.-t)+P2*t*t;float az=aQ*2.399+r.w*6.;vec3 e1=normalize(cross(T,vec3(.31,.2,.93))),e2=cross(T,e1),rd=e1*cos(az)+e2*sin(az);
  float open_=ty<.40?.0035:L*(ty<.75?.24:.17)*(1.-.75*k);vec3 ax=normalize(T*(ty<.40?1.3:.9)+rd*(ty<.40?.45:.6)-up*(ty>.75?.35:0.));float ls=(ty<.40?L*.10+.005:.0052+.0040*r2.w)*(1.+dist*.045),ws=(ty<.40?.0030:.0015)*(1.+dist*.07);ws=max(ws,dist*uPxA*.55);
  vec3 sd=normalize(cross(ax,vd)+1e-4);vec3 q=position.y<.25?c-T*open_*.8:c+rd*open_+ax*((position.y-.25)*ls*1.33)+sd*position.x*ws;wp=q;n=normalize(vd+rd*.8);vec3 hc=ty<.40?mix(vec3(.24,.25,.10),vec3(.40,.31,.16),r2.z):ty<.75?mix(vec3(.23,.125,.095),vec3(.36,.24,.14),r2.z):mix(vec3(.31,.245,.125),vec3(.25,.155,.105),r2.w*.8);vCc=hc*(.8+.4*fract(aQ*.37));vA=vec4(1.,.8+.2*k,H,dist);}
 vW=wp;vN=n;gl_Position=keep<=.02?vec4(2,2,2,1):projectionMatrix*viewMatrix*vec4(mix(root,wp,keep),1.);}`,gy=`in vec3 vW,vN;in vec4 vA;flat in vec3 vCc;void main(){vec3 v=normalize(uCam-vW),n=normalize(vN),l=uSunDir;if(dot(n,v)<0.)n=-n;float ao=mix(.2,1.,sat(vA.y*1.2));float sh=farShade(vW)*csm(vW,vec3(0,1,0),vA.w)*mix(ao,1.,.3);float nl=dot(n,l),vl=sat(dot(-v,l));
 vec3 c=vCc/PI*uSunCol*sh*(max(nl,0.)*.8+.22+(sat(-nl)*.5+2.4*pow(vl,5.))*mix(.5,1.,vA.x));c+=vCc*ambient(normalize(n+vec3(0,1.5,0)))*ao;oC=vec4(aerial(c,vW),1.);}`,_y=`
in vec4 iT;in float aQ;uniform float uTile,uPxA;out vec3 vW,vN;out vec4 vA;out vec2 vS;flat out vec4 vR;
void main(){int id=int(iT.z+.5)*4+int(position.z+.01);vec4 r=h4(uvec2(ivec2(floor(iT.xy/uTile+.5))+ivec2(1<<18))*uvec2(19u,23u)+uvec2(id*91,id*37));vec4 r2=h4(uvec2(uint(r.x*65535.)+uint(id)*7u,uint(r.w*65535.)));
 vec2 p=iT.xy+r.xy*uTile;float dist=distance(vec3(p.x,uCam.y,p.y),uCam);vec4 cv=cover(p);float pd=cv.r*12.;float c1=nzL(p/9.3+.1,0.).g,c2=nzL(p/21.+.6,0.).b;
 float ros=step(r2.x,.40);float den=ros>.5?.40+.9*smoothstep(.45,.62,c1):.10+smoothstep(.44,.60,c2)*(.55+.8*smoothstep(.42,.6,c1));
 float keep=step(r.z,den)*step(ros>.5?.35:.8,pd)*step(1.2,shoreD(p))*step(.10,cv.b)*(1.-smoothstep(ros>.5?12.:42.,ros>.5?17.:54.,dist))*smoothstep(.45,1.1,dist);
 float H=ros>.5?.05:(cv.b*(1.02+.42*r2.y)+.12);float g=gust(p);vec2 b=vec2(cos(r.w*6.28),sin(r.w*6.28))*.10+uWind.xy*uWind.z*(.04+.34*g*g+.03*sin(uTime*2.7+r.w*30.));
 vec4 tr=vec4(0);vec2 tc=abs(p-uTramp.xy);if(max(tc.x,tc.y)<46.)tr=textureLod(tTramp,p*uTramp.z,0.);float fold=sat(tr.z);b=mix(b,tr.xy*2.2,fold);H*=(1.-.3*fold)*(1.-.8*sat(tr.w-1.));
 vec3 up=normalize(vec3(b.x,1.,b.y)),root=vec3(p.x,groundH(p)-.01,p.y),wp,n;vec3 vd=normalize(uCam-root-up*H);float kd=0.;
 #define ST(t) (root+vec3(0,1,0)*H*(t)*(1.-.12*(t))+vec3(b.x,0,b.y)*H*(t)*(t))
 if(aQ<.5){float t=position.y;vec3 sd=normalize(cross(up,vd));wp=ST(t)+sd*position.x*max(.0016*(1.25-t*.7),dist*uPxA*.42)*(1.-ros);n=normalize(cross(sd,up));vA=vec4(0.,t,H,dist);}
 else if(aQ<6.5){float k=aQ-1.,t=position.y,az=k*2.4+r.w*6.28+r2.z;vec3 rd=vec3(cos(az),0,sin(az));float L=ros>.5?(.085+.10*r2.y)*(.7+.5*fract(r2.w*7.+k*.37)):(.075+.05*r2.y)*(1.15-.10*k),W=L*(ros>.5?.24:.11);
  vec3 o=ros>.5?root+vec3(0,.015,0):ST(.10+.12*k);float el=ros>.5?mix(.95,.30,fract(k*.41+r2.z)):.75;el*=1.-.75*fold;/* 葉子先往上再垂 */vec3 c=o+rd*L*t*cos(el*.6)+vec3(0,1,0)*L*(t*sin(el)-t*t*(.40+.25*r2.w));
  vec3 sd=normalize(cross(rd,vec3(0,1,0)));float pr=pow(sin(PI*pow(min(t*.94+.06,1.),.72)),.8);float fx=position.x;wp=c+sd*fx*max(W*pr,dist*uPxA*.4*step(.01,pr))+vec3(0,1,0)*abs(fx)*W*pr*.42;n=normalize(vec3(0,1,0)-rd*.35+sd*fx*-.55);vA=vec4(1.,t,H,dist);kd=abs(fx);}
 else{float k=aQ-7.,a=k*2.399+r.w*5.,q=sqrt((k+.4)/14.),R=(.018+.020*r2.y);vec3 top=ST(1.);vec3 e1=normalize(cross(up,vec3(.31,.2,.93))),e2=cross(up,e1);float s=(.0052+.002*fract(k*.37))*(1.+dist*.030);vec3 c=top+(e1*cos(a)+e2*sin(a))*R*q*(1.+dist*.010)+up*(.004-.008*q*q);
  vec3 sx=normalize(cross(vd,vec3(0,1,0))),sy=mix(cross(sx,vd),e2,.5);float on=(1.-ros)*step(.32,r2.w);wp=c+(sx*position.x+sy*position.y)*max(s,dist*uPxA*.55)*on;n=normalize(up+vd*.4);vA=vec4(2.,q,H,dist);}vS=position.xy;
 vR=vec4(r2.xyz,ros);vA.y=vA.x==1.?vA.y+floor(kd*8.+.5)*2.:vA.y;vW=wp;vN=n;gl_Position=keep<=.01?vec4(2,2,2,1):projectionMatrix*viewMatrix*vec4(mix(root,wp,keep),1.);}`,vy=`in vec3 vW,vN;in vec4 vA;in vec2 vS;flat in vec4 vR;void main(){vec3 v=normalize(uCam-vW),n=normalize(vN),l=uSunDir;if(dot(n,v)<0.)n=-n;vec3 a;float tr,ao=1.,h=vW.y-groundH(vW.xz);
 if(vA.x<.5){a=mix(vec3(.10,.13,.045),vec3(.17,.12,.07),vR.z);tr=.25;}else if(vA.x<1.5){a=mix(vec3(.052,.105,.040),vec3(.090,.135,.035),vR.x);a=mix(a,vec3(.17,.14,.055),step(.86,vR.y)*.6);tr=1.;}else{float e=length(vS);if(e>1.)discard;a=vR.z<.20?vec3(.74,.50,.60):vR.z<.42?vec3(.80,.60,.08):vec3(.80,.79,.73);a*=mix(1.,.72,smoothstep(.55,.0,e))*(.80+.2*vA.y);tr=.5;}
 ao=mix(.30,1.,smoothstep(.0,.30,h));float sh=farShade(vW)*csm(vW+n*.004,vec3(0,1,0),vA.w)*mix(ao,1.,.25),nl=dot(n,l),vl=sat(dot(-v,l));vec3 c=a/PI*uSunCol*sh*(max(nl,0.)*.9+.12)+a*vec3(1.0,1.25,.55)/PI*uSunCol*sh*tr*(sat(-nl)*.55+1.3*pow(vl,4.))*(1.-.6*uNight)*step(vA.x,1.5);if(vA.x>1.5)c+=a/PI*uSunCol*sh*(.12+.75*sat(-nl)+.5*pow(vl,3.))*(1.-.6*uNight);/* 小花瓣薄，從下面逆光看是透亮的 */
 vec3 hh=normalize(l+v);c+=uSunCol*sh*pow(sat(dot(n,hh)),24.)*.012*step(vA.x,1.5);c+=a*ambient(normalize(n+vec3(0,.6,0)))*ao;c+=pulse(vW.xz)*a*1.4;oC=vec4(aerial(c,vW),1.);}`,yy=class{constructor(e,t){this.r=e,this.data=t,this.group=new ci,this.k=1,this.nearR=11,this.uNR={value:8.4},this.fr=new ac,this.sp=new ro;let n=(e,t,n,r,i=dy,a=fy)=>{let o=new bs(new Float32Array(n*4),4);o.setUsage(ht),e.setAttribute(`iT`,o);let s=new _s(e,iv({vs:i,fs:a,side:2,uniforms:{uTile:{value:t},uDens:{value:cy},uFade0:{value:1e5},uFade1:{value:2e5},uIn0:{value:-2},uIn1:{value:-1},uMaxL:{value:1},uPxA:{value:.001},uNR:this.uNR,...r}}));return s.frustumCulled=!1,s.renderOrder=10,this.group.add(s),{m:s,at:o,tile:t,max:n,n:0}},r=cy*16/sy;this.L4=r,this.a=n(uy(9),4,14e3,{uMaxL:{value:r},uFade0:{value:62},uFade1:{value:82}}),this.b=n(uy(3),4,6e4,{uMaxL:{value:r},uFade0:{value:62},uFade1:{value:82}}),this.e=n(uy(2),4,11e4,{uMaxL:{value:r},uFade0:{value:62},uFade1:{value:82}}),this.d=n(uy(1),128,6e4,{uMaxL:{value:1},uIn0:{value:260},uIn1:{value:420},uFade0:{value:620},uFade1:{value:1e3}}),this.c=n(uy(2),32,11e4,{uMaxL:{value:1},uIn0:{value:58},uIn1:{value:80},uFade0:{value:260},uFade1:{value:420}}),this.f=n(function(){let e=[],t=[],n=[];for(let r=0;r<16;r++){let i=e.length/3,a=r,o=r+.126;e.push(-1,0,a,1,0,a,-1,.5,a,1,.5,a,0,1,a),t.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4);for(let e=0;e<5;e++)n.push(0,0);i=e.length/3;let s=r&3;if(s>1){let i=(r,i,a)=>{let o=e.length/3;e.push(0,0,a,-1,.52,a,1,.52,a,0,1,a);for(let e=0;e<4;e++)n.push(r,i);t.push(o,o+1,o+2,o+1,o+3,o+2)};if(s===2)for(let e=0;e<7;e++)for(let t=0;t<3;t++)i(e/6,t*2.094+e*1.15,r+.251);else{i(0,0,r+.376);for(let e=0;e<5;e++)i(.42,e*1.257,r+.376);for(let e=0;e<7;e++)i(1,e*.898+.3,r+.376)}}else{e.push(0,0,o),n.push(0,0);for(let r=0;r<6;r++){let a=r/6*Math.PI*2,s=e.length/3;e.push(Math.cos(a-.4)*.62,Math.sin(a-.4)*.62,o,Math.cos(a-.4*.55)*.98,Math.sin(a-.4*.55)*.98,o,Math.cos(a+.4*.55)*.98,Math.sin(a+.4*.55)*.98,o,Math.cos(a+.4)*.62,Math.sin(a+.4)*.62,o);for(let e=0;e<4;e++)n.push(0,0);t.push(i,s,s+1,i,s+1,s+2,i,s+2,s+3)}}}let r=new yf;return r.setAttribute(`position`,new wa(new Float32Array(e),3)),r.setAttribute(`aF`,new wa(new Float32Array(n),2)),r.setIndex(t),r}(),8,16e3,{},py,my),this.f.m.renderOrder=12,this.s=n(function(){let e=[],t=[],n=[];for(let r=0;r<16;r++){let i=e.length/3;for(let a=0;a<=4;a++)e.push(-1,a/4,r,1,a/4,r),t.push(0,0),a&&n.push(i+a*2-2,i+a*2-1,i+a*2,i+a*2-1,i+a*2+1,i+a*2);for(let a=1;a<=24;a++)i=e.length/3,e.push(0,0,r,-1,.5,r,1,.5,r,0,1,r),t.push(a,a,a,a),n.push(i,i+2,i+1,i+1,i+2,i+3)}let r=new yf;return r.setAttribute(`position`,new wa(new Float32Array(e),3)),r.setAttribute(`aQ`,new wa(new Float32Array(t),1)),r.setIndex(n),r}(),4,4e3,{},hy,gy),this.s.m.renderOrder=11,this.p=n(function(){let e=[],t=[],n=[];for(let r=0;r<4;r++){let i=e.length/3;for(let a=0;a<=3;a++)e.push(-1,a/3,r,1,a/3,r),t.push(0,0),a&&n.push(i+a*2-2,i+a*2-1,i+a*2,i+a*2-1,i+a*2+1,i+a*2);for(let a=1;a<=6;a++){i=e.length/3;for(let o=0;o<=4;o++){for(let n of[-1,0,1])e.push(n,o/4,r),t.push(a);if(o)for(let e of[0,1]){let t=i+(o-1)*3+e;n.push(t,t+1,t+3,t+1,t+4,t+3)}}}for(let a=7;a<=20;a++)i=e.length/3,e.push(-1,-1,r,1,-1,r,-1,1,r,1,1,r),t.push(a,a,a,a),n.push(i,i+1,i+2,i+1,i+3,i+2)}let r=new yf;return r.setAttribute(`position`,new wa(new Float32Array(e),3)),r.setAttribute(`aQ`,new wa(new Float32Array(t),1)),r.setIndex(n),r}(),4,9e3,{},_y,vy),this.p.m.renderOrder=11;let i={wrapS:To,wrapT:To};this.t0=dv(ly,ly,i),this.t1=dv(ly,ly,i),e.setRenderTarget(this.t0),e.setClearColor(0,0),e.clear(),e.setRenderTarget(this.t1),e.clear(),Y.tTramp.value=this.t0.texture,Y.uTramp.value.set(1e6,1e6,1/96,0),this.old=new B(1e6,1e6),this.seg=Array.from({length:4},()=>new er),this.segA=Array.from({length:4},()=>new er),this.mT=lv(`uniform sampler2D tP;uniform vec2 uC,uO;uniform float uDt;uniform vec4 uS[4],uSA[4];const float S=96.;
      vec2 wp(vec2 c){vec2 q=vUv*S;return q+floor((c-q)/S+.5)*S;}
      void main(){vec2 p=wp(uC),o=wp(uO);vec4 t=texture(tP,vUv);if(distance(p,o)>1.)t=vec4(0);
       t.z=max(0.,t.z-uDt*(t.z>.75?.008:.014));t.w=max(0.,t.w-uDt*.006); // 慢慢彈回；泥痕留更久
       for(int i=0;i<4;i++){if(uSA[i].w<=0.)continue;vec2 a=uS[i].xy,b=uS[i].zw,e=b-a;float k=clamp(dot(p-a,e)/max(dot(e,e),1e-6),0.,1.);vec2 d=p-a-e*k;float D=length(d);float w=uSA[i].z;float sa=min(uSA[i].w,1.),gz=uSA[i].w-1.;float m=(1.-smoothstep(w*.55,w,D))*sa;if(m>t.z*.8){vec2 dir=normalize(uSA[i].xy+d/max(w,.01)*.55+1e-4);t.xy=mix(t.xy,dir,m);t.z=max(t.z,m);}float g=1.-smoothstep(.022,.05,D);t.w=max(t.w,g*sa);/* 鎖死的後輪把草皮刮開：w 超過 1 的部分 */if(gz>.02){float gg=gz*(1.-smoothstep(.05,.15,D));if(gg>.02)t.w=max(t.w,1.+gg);}}
       oC=t;}`,{tP:{value:null},uC:{value:new B},uO:{value:new B},uDt:{value:0},uS:{value:this.seg},uSA:{value:this.segA}})}stamp(e,t,n,r,i,a,o,s,c){this.seg[e].set(t,n,r,i),this.segA[e].set(a,o,s,c)}trample(e,t,n){let r=this.mT.uniforms;r.tP.value=this.t0.texture,r.uC.value.set(e,t),r.uO.value.copy(this.old),r.uDt.value=n,uv(this.r,this.mT,this.t1),this.old.set(e,t),[this.t0,this.t1]=[this.t1,this.t0],Y.tTramp.value=this.t0.texture,Y.uTramp.value.set(e,t,1/96,Math.min(1,Math.max(0,(.9-this.k)/.6))),this.segA.forEach(e=>e.w=0)}hAt(e,t){let n=e+a0/2>>1,r=t+a0/2>>1;return n<0||r<0||n>=2048||r>=2048?this.data.macro(e,t):this.data.h[r*o0+n]}update(e,t){let n=this.k,r=this.fr.setFromProjectionMatrix(new H().multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),_t,e.reversedDepth),i=this.sp,a=e.position.x,o=e.position.z,s=e.position.y,c=2*Math.tan(e.fov*Math.PI/360)/t,l=this.uNR.value=n>.9?8.4:n>.4?7:5.6,u=e=>cy*n*Math.min(1,l/Math.max(e,.01))**1.28,{a:d,b:f,c:p,d:m,e:h,f:g,p:_,s:v}=this,y=[d,f,p,m,h,g,_,v];for(let e of y)e.n=0,e.m.material.uniforms.uPxA.value=c,e.m.material.uniforms.uDens.value=cy*n*(e===m?.4:1);let b=(e,t,n,r)=>{let i=e.at.array;for(let a=0;a<r&&e.n<e.max;a++){let r=e.n++*4;i[r]=t,i[r+1]=n,i[r+2]=a}},x=(e,t,n)=>(i.center.set(e+n/2,this.hAt(e+n/2,t+n/2)+.4,t+n/2),i.radius=n*.75+.6,r.intersectsSphere(i));for(let e=Math.floor((o-84)/4)*4;e<o+84;e+=4)for(let t=Math.floor((a-84)/4)*4;t<a+84;t+=4){let r=Math.max(t-a,0,a-t-4),i=Math.max(e-o,0,o-e-4),c=Math.hypot(r,i);if(c>82||!x(t,e,4))continue;let l=s-this.hAt(t+2,e+2),p=Math.hypot(c,Math.max(0,Math.abs(l)-1.5)),m=Math.min(Math.ceil(this.L4*n),Math.ceil(u(p)*16/sy));b(p<this.nearR?d:p<28?f:h,t,e,m),p<54&&b(_,t,e,p<17?6:4),p<34&&b(v,t,e,Math.ceil(20*Math.sqrt(n)*Math.min(1,14/Math.max(p,1))))}let S=Math.ceil(u(58)*32*32/sy);p.m.material.uniforms.uMaxL.value=S;for(let e=Math.floor((o-420)/32)*32;e<o+420;e+=32)for(let t=Math.floor((a-420)/32)*32;t<a+420;t+=32){let n=Math.max(t-a,0,a-t-32),r=Math.max(e-o,0,o-e-32),i=Math.hypot(n,r),c=Math.hypot(Math.max(Math.abs(t-a),Math.abs(t+32-a)),Math.max(Math.abs(e-o),Math.abs(e+32-o)),s-this.hAt(t+16,e+16));i>420||c<58||!x(t,e,32)||b(p,t,e,Math.min(S,Math.ceil(u(Math.max(58,i))*32*32/sy)))}if(n>.4){let e=cy*n*.4*128*128/sy,t=t=>Math.min(1,l/t)**1.28*e,s=Math.ceil(t(260));m.m.material.uniforms.uMaxL.value=s;for(let e=Math.floor((o-1e3)/128)*128;e<o+1e3;e+=128)for(let n=Math.floor((a-1e3)/128)*128;n<a+1e3;n+=128){let c=Math.max(n-a,0,a-n-128),l=Math.max(e-o,0,o-e-128),u=Math.hypot(c,l),d=Math.hypot(Math.max(Math.abs(n-a),Math.abs(n+128-a)),Math.max(Math.abs(e-o),Math.abs(e+128-o)));u>1e3||d<260||(i.center.set(n+64,this.hAt(n+64,e+64),e+64),i.radius=121,r.intersectsSphere(i)&&b(m,n,e,Math.min(s,Math.ceil(t(Math.max(260,u))))))}}for(let e=Math.floor((o-184)/8)*8;e<o+184;e+=8)for(let t=Math.floor((a-184)/8)*8;t<a+184;t+=8){let r=Math.hypot(t+4-a,e+4-o);if(r>184||!x(t,e,8))continue;let i=this.data.coverN,s=t+a0/2>>2,c=e+a0/2>>2;if(s<0||c<0||s>=i||c>=i)continue;let l=this.data.cover[(c*i+s)*4+3]/255;b(g,t,e,Math.ceil((l>.45?70:l>.1?26:5)*Math.min(1,(25/Math.max(r,1))**1.4)*Math.sqrt(n)))}for(let e of y)e.m.geometry.instanceCount=e.n,e.m.visible=e.n>0,e.at.clearUpdateRanges(),e.at.addUpdateRange(0,e.n*4),e.at.needsUpdate=!0}},X=(e,t,n)=>new V(e,t,n),by=Math.PI*2,xy=[{id:`main`,x:1300,y:2950,z:-9200,A:2300,B:1250,D:1350,yaw:.3,seed:11,mt:820,falls:5,plates:[[0,0,0,1,1,1]],secs:[[-.66,0,.15,.5,.34],[-.33,0,.17,.66,.62],[.02,0,.16,.72,1],[.34,.02,.14,.62,.72],[.6,0,.11,.46,.44],[.8,0,.07,.28,.22]],rings:[[-.24,1.16,1.42,1,1,1,.035]],boom:[1,1.55,-.2],teth:7},{id:`halo`,x:-4700,y:3150,z:-7600,A:1050,B:960,D:420,yaw:1.1,seed:23,mt:170,falls:3,plates:[[0,0,0,1,1,1,.56]],secs:`annulus`,rings:[[-.5,.4,.4,.8,1.3,1,.1],[-.5,1.16,1.16,.7,.7,.62,.05]],core:1,teth:0},{id:`spire`,x:-2300,y:3050,z:-11200,A:640,B:520,D:980,yaw:-.5,seed:37,mt:700,falls:1,plates:[[0,0,0,1,1,1],[-.62,-.22,.35,.42,.42,.3]],secs:[[0,0,.62,.62,.42],[.03,0,.4,.42,.78,.3],[.05,0,.22,.24,1.12,.7]],rings:[[-.2,1.35,1.45,.8,.8,1,.05],[-.52,.95,1.05,.6,.7,.7,-.06],[-.8,.62,.7,.5,.6,1,.04]],teth:4},{id:`terrace`,x:6300,y:2350,z:-6400,A:1250,B:640,D:560,yaw:-.75,seed:41,mt:300,falls:3,plates:[[-.52,.34,0,.5,.72,1],[.1,0,.1,.46,.8,.35],[.66,-.3,-.05,.4,.62,.2]],secs:[[-.52,0,.3,.46,.62,-.6],[.1,.08,.26,.5,.95,0],[.64,-.04,.22,.38,.6,.54]],rings:[[-.35,1.18,1.6,.8,.8,.52,-.05]],boom:[1,1.35,-.7],teth:3},{id:`west`,x:-8800,y:2700,z:-2300,A:1350,B:820,D:800,yaw:1.9,seed:53,mt:460,falls:3,plates:[[0,0,0,1,1,1]],secs:[[-.5,.4,.24,.22,.55],[-.02,.44,.26,.24,.9],[.46,.38,.22,.2,.5],[-.5,-.4,.24,.22,.42],[-.02,-.44,.26,.24,.72],[.46,-.38,.22,.2,.4]],rings:[[-.12,1.17,1.17,1.25,1.3,1,[1.27,0]]],teth:5},{id:`east`,x:9100,y:3300,z:2100,A:1050,B:940,D:620,yaw:.4,seed:61,mt:150,falls:4,plates:[[0,0,0,1,1,1],[.2,.42,-.1,.34,.34,.9]],secs:[[0,0,.66,.68,.36],[0,0,.34,.34,.62,.3]],rings:[[-.16,1.28,1.28,1,.8,1,.03],[.42,.52,.55,.5,.5,.8,.12]],teth:9},{id:`south`,x:-2600,y:3e3,z:8200,A:1300,B:700,D:780,yaw:2.6,seed:71,mt:400,falls:2,plates:[[0,0,0,1,1,1]],secs:[[-.52,0,.2,.5,.9],[-.08,0,.2,.6,.6],[.32,0,.16,.5,.42],[.62,0,.12,.34,.24]],rings:[],fins:7,boom:[1,1.6,-.2],teth:4},{id:`wander`,x:3e3,y:2600,z:3800,A:640,B:430,D:420,yaw:.9,seed:83,mt:160,falls:1,plates:[[0,0,0,1,1,1]],secs:[[-.34,0,.24,.52,.9],[.16,0,.22,.56,.6],[.54,0,.13,.36,.35]],rings:[[-.28,1.2,1.45,.7,.7,1,.05]],teth:2,wander:!0}],Sy=class{constructor(){this.p=[],this.c=[],this.k=[],this.ix=[]}vert(e,t,n,r,i=1,a=[1,1,1]){return this.p.push(e.x,e.y,e.z),this.c.push(...a),this.k.push(t,n,r,i),this.p.length/3-1}quad(e,t,n,r){this.ix.push(e,t,n,t,r,n)}box(e,t,n,r,i,a=[1,1,1],o=1){let s=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],c=[t,n,r],l=this.p.length%977;s.forEach(t=>{let n=t.findIndex(e=>e),r=t[n],s=c[n].clone().multiplyScalar(r),u=c[(n+1)%3],d=c[(n+2)%3],f=u.length(),p=d.length(),m=(t,n)=>this.vert(e.clone().add(s).addScaledVector(u,t).addScaledVector(d,n),i,t*f+l*7,n*p+l*3,o,a),h=m(-1,-1),g=m(1,-1),_=m(-1,1),v=m(1,1);r>0?this.quad(h,g,_,v):this.quad(h,_,g,v)})}beam(e,t,n,r,i,a,o,s){let c=t.clone().sub(e),l=c.clone().normalize(),u=i.clone().cross(l).normalize(),d=l.clone().cross(u);this.box(e.clone().add(t).multiplyScalar(.5),u.multiplyScalar(n),d.multiplyScalar(r),c.multiplyScalar(.5),a,o,s)}geo(){let e=new mo;return e.setAttribute(`position`,new U(this.p,3)),e.setAttribute(`color`,new U(this.c,3)),e.setAttribute(`aK`,new U(this.k,4)),e.setIndex(this.ix),e.computeVertexNormals(),e}},Cy=`in vec3 color;in vec4 aK;out vec3 vW,vN,vC,vL;out vec4 vK;void main(){vec3 q=position;vec4 k=aK;if(k.x>9.5){k.x-=10.;q.y+=k.w*.42*(1.-cos(uTime*.022*(1.+.35*sin(k.w))+k.w));k.w=.9;}vec4 w=modelMatrix*vec4(q,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vC=color;vK=k;vL=q;gl_Position=projectionMatrix*viewMatrix*w;}`,wy=`in vec3 vW,vN,vC,vL;in vec4 vK;uniform vec3 uC0;uniform vec4 uDim;uniform vec4 uSt;uniform float uYaw,uSeed,uIsQ;uniform mat4 uIsM;uniform vec4 uIsT;uniform vec2 uIsT2;uniform highp sampler2DShadow tIsl;
// 島自己的陰影圖：環、桁架、岩裙、山峰互相投影。uIsT＝圖集裡的位置與大小，uIsQ＝一格幾公尺（0 表示關閉）
float isl(vec3 p,vec3 n,float dist){vec4 q=uIsM*vec4(p+n*uIsQ*2.2+uSunDir*uIsQ*1.5,1.);vec2 u=q.xy*.5+.5;if(any(lessThan(u,vec2(.004)))||any(greaterThan(u,vec2(.996))))return 1.;float r=max(1.1*uIsQ,dist*.0007)/uIsQ*uIsT.w,s=0.;u=uIsT.xy+u*uIsT2;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)s+=texture(tIsl,vec3(u+vec2(x,y)*r*vec2(1.,4./3.),
#ifdef REVZ
q.z
#else
q.z*.5+.5
#endif
));return s/9.;}
// 岩壁高度場：大裂隙、柱、碎面、層理；法線在貼圖空間取差分，避免 2×2 像素方塊
vec4 rockF(vec2 u){float wv=(nz(vec2(u.x/1700.,u.y/1300.)).r-.5)*70.;float px=u.x+wv;float st=nz(vec2(u.x/2600.,(u.y+wv*.6)/170.)).r,c1=nz(vec2(px/420.,u.y/1300.)).g,c2=nz(vec2(px/130.+.3,u.y/420.)).r,c3=nz(vec2(px/46.,u.y/95.)).a;return vec4(c1,c2,c3,st);}
vec4 rockB(vec2 q){return vec4(nz(q/520.+.13).g,nz(q/150.).r,nz(q/52.).a,.35+.3*nz(q/900.).r);}
// 碎面：每個不規則格子一個傾斜的平面，縱向拉長成柱狀節理；回傳 (傾斜 xy, 亂數, 到裂縫的距離)
vec4 facet(vec2 u,vec2 S){vec2 g=u/S,i=floor(g);float a=9.,b=9.;vec4 hh=vec4(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=i+vec2(x,y);vec4 h=h4i(ivec2(c)+ivec2(512));vec2 e=c+.12+.76*h.xy-g;float d=dot(e,e);if(d<a){b=a;a=d;hh=h;}else b=min(b,d);}return vec4(hh.zw-.5,hh.x,sqrt(b)-sqrt(a));}
float rockH(vec4 f){return f.x*62.+f.y*24.+f.z*6.+f.w*14.;}
float grid(vec2 p,vec2 s,float w){vec2 q=p/s;vec2 f=abs(fract(q)-.5)*s;vec2 d=s*.5-f;vec2 fw=fwidth(p)+1e-4;vec2 l=1.-smoothstep(vec2(w),vec2(w)+fw*1.5,d);return max(l.x,l.y)*min(1.,2.*w/max(fw.x,fw.y)+.15);}
void main(){vec3 n=normalize(vN);vec3 v=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;vec3 gn=n;float K=vK.x;Surf s;s.metal=0.;s.trans=vec3(0);s.emi=vec3(0);s.ao=vK.w;s.rough=.8;float dist=distance(vW,uCam);
 vec4 m=nz(vL.xz/900.+uSeed),d=nz(vL.xz/210.),e=nz(vL.xz/47.);
 if(K<.5){float sl=1.-n.y;float h=vL.y/uDim.w;float forest=smoothstep(.36,.48,m.r+(d.g-.5)*.4-h*.45)*(1.-smoothstep(.34,.56,sl));vec3 gr=mix(vec3(.075,.10,.032),vec3(.13,.13,.055),d.r);float tr=nz(vL.xz/31.).b;vec3 fo=mix(vec3(.018,.034,.014),vec3(.050,.076,.026),tr*.7+e.r*.3);vec3 rk=mix(vec3(.17,.165,.16),vec3(.31,.29,.27),d.g)*(.7+.6*e.r);s.alb=mix(gr,fo,forest);s.alb=mix(s.alb,rk,smoothstep(.30,.52,sl+(d.r-.5)*.25));s.alb=mix(s.alb,vec3(.72),smoothstep(.62,.80,h+(d.g-.5)*.25-sl*.5)*step(400.,uDim.w));vec2 dn=vec2(nz((vL.xz+vec2(6,0))/210.).r-d.r,nz((vL.xz+vec2(0,6))/210.).r-d.r);n=normalize(n-vec3(dn.x,0,dn.y)*5.);{vec2 o=vec2(9,0);float e0=nz(vL.xz/47.).r,ex=nz((vL.xz+o.xy)/47.).r-e0,ez=nz((vL.xz+o.yx)/47.).r-e0;float tx=nz((vL.xz+o.xy)/31.).b-tr,tz=nz((vL.xz+o.yx)/31.).b-tr;n=normalize(n-vec3(ex,0,ez)*1.6-vec3(tx,0,tz)*forest*1.1);}s.rough=.95;}
 else if(K<1.5){vec2 u=vec2(vK.y,vL.y);vec4 f=rockF(u);float o=max(7.,dist*.0011);float h0=rockH(f),hx=rockH(rockF(u+vec2(o,0.)))-h0,hy=rockH(rockF(u+vec2(0.,o)))-h0;vec3 T=normalize(cross(vec3(0,1,0),n)+1e-4),Bt=cross(n,T);/* 懸底近水平，側面投影會拉成等高線，改用平面投影 */vec3 fg=normalize(cross(dFdx(vW),dFdy(vW)));float un=max(smoothstep(.12,.36,abs(n.y)),smoothstep(.30,.55,abs(fg.y)));if(un>0.){vec4 b=rockB(vL.xz);float b0=rockH(b);hx=mix(hx,rockH(rockB(vL.xz+vec2(o,0.)))-b0,un);hy=mix(hy,rockH(rockB(vL.xz+vec2(0.,o)))-b0,un);f=mix(f,b,un);T=normalize(mix(T,vec3(1,0,0),un)+1e-4);Bt=normalize(mix(Bt,vec3(0,0,1),un)+1e-4);}n=normalize(n-(T*hx+Bt*hy)/o*.21);
  vec2 fu=mix(vec2(u.x,u.y),vL.xz,step(.5,un)),wb=(vec2(nz(fu/260.).r,nz(fu/260.+.4).g)-.5)*60.;vec4 f1=facet(fu+wb,mix(vec2(74.,150.),vec2(120.),step(.5,un))),f2=facet(fu+wb*.6,mix(vec2(23.,44.),vec2(38.),step(.5,un)));float fk=1.-smoothstep(9000.,16000.,dist)*.5;n=normalize(n+(T*f1.x+Bt*f1.y)*.85+(T*f2.x+Bt*f2.y)*.62*fk);float ck=max(1.-smoothstep(.02,.13,f1.w),(1.-smoothstep(.02,.16,f2.w))*.55*fk);
  float cr=f.x*.5+f.y*.33+f.z*.17,crack=smoothstep(.50,.36,f.y)*smoothstep(.52,.40,f.x);s.alb=mix(vec3(.185,.172,.158),vec3(.37,.342,.305),smoothstep(.30,.70,f.w*.55+cr*.45));s.alb*=.60+.80*cr;s.alb*=(1.-.6*crack*(1.-.75*un))*(.82+.36*f1.z)*(1.-.42*ck);
  float moss=smoothstep(.0,.42,n.y+(f.z-.5)*.5)*smoothstep(.47,.60,m.r*.6+f.x*.4);s.alb=mix(s.alb,vec3(.070,.090,.038),moss*.7);s.alb=mix(s.alb,vec3(.09,.10,.085),smoothstep(.60,.70,nz(vec2(u.x/75.,u.y/2400.)).r)*.4*(1.-un));s.rough=.95;
  /* 島緣垂下來的藤蔓：一簾一簾、長短不齊，末端收成細條 */{float dp=-vK.z,c0=nz(vec2(vK.y/760.+uSeed,.31)).r,c1=nz(vec2(vK.y/140.,.63+uSeed)).g,c2=nz(vec2(vK.y/36.,dp/900.)).r,c3=nz(vec2(vK.y/12.,dp/130.)).a;float sr=nz(vec2(vK.y/52.+.17,.77)).a,ln=max(0.,(c0-.37)*760.+(c1-.42)*420.+18.)*(.25+1.7*sr*sr+.35*c2);float vn=smoothstep(-6.,14.,ln-dp+(c3-.5)*(24.+.3*dp))*step(.5,dp)*(1.-.8*smoothstep(.7,1.,un));vn*=.55*smoothstep(90.,30.,dp);if(vn>0.){float hl=.45+1.1*c3;s.alb=mix(s.alb,mix(vec3(.036,.066,.020),vec3(.125,.165,.040),sr*.5+c3*.5)*hl,vn);n=normalize(mix(n,normalize(gn+vec3(0,.35,0)+T*(c3-.5)*1.6),vn*.75));s.trans=vec3(.05,.07,.015)*vn*c3;s.ao=mix(s.ao,.55+.6*c3,vn*.7);}}}
 else if(K>7.5){float e1=nz(vL.xz/9.+vL.y/13.).a;s.alb=mix(vec3(.022,.040,.013),vec3(.078,.098,.026),vC.x*.7+e1*.3)*mix(1.,.75,vC.y)*(.6+.8*e1);n=normalize(n+vec3(0,.25,0)+(e1-.5)*.8);s.trans=vec3(.03,.04,.008);s.ao=vK.w;s.rough=.95;}
 else if(K>6.5){float x=vK.y,t=vK.z,L=vC.z;float s1=nz(vec2(x*.16+vC.x*7.,t*L/700.+vC.y)).a,s2=nz(vec2(x*.52+vC.y*5.,t*L/75.)).a;/* 一簾由好幾股組成，每股長短不同 */float sg=nz(vec2(x*.085+vC.x*3.1+vC.y,.37)).a;float cut=min((1.-.55*t)*(.72+.6*(s2-.5)+.25)-abs(x),(.30+1.25*sg)-t+(s2-.5)*.22);if(cut<0.)discard;s.alb=mix(vec3(.028,.050,.015),vec3(.118,.142,.038),s1*.55+s2*.45)*(.50+.9*s2)*mix(.75,1.1,vC.x);n=normalize(gn+vec3(0,.45,0)+vec3(s1-.5,0.,s2-.5)*1.3);s.trans=vec3(.06,.085,.018);s.ao=.55+.45*s2;s.rough=.95;}
 else if(K>4.5&&K<5.5){float pu=.62+.38*sin(uTime*.42+uSeed*3.);float on=uSt.z;s.alb=vec3(.02);float seg=smoothstep(.04,.10,abs(fract(vK.y/14.)-.5));s.emi=vec3(.62,.86,1.)*seg*(.25+2.6*on)*pu*(1.+1.6*uNight*-.65+uSt.w*2.);}
 else if(K>3.5&&K<4.5){vec2 q=vK.yz;float nf=.3+.7*smoothstep(.25,-.05,uTrueSun.y);vec2 g=fract(q/vec2(17.,11.))-.5;float lamp=(1.-smoothstep(.10,.22,abs(g.x)))*(1.-smoothstep(.06,.14,abs(g.y)))*step(.35,h4(uvec2(ivec2(floor(q/vec2(17.,11.)))+900)).x);float rib=smoothstep(.42,.5,abs(fract(q.x/34.)-.5));s.alb=vec3(.035,.036,.04)*(1.+rib);s.emi=(vec3(1.,.72,.42)*lamp*1.5+vec3(.9,.66,.42)*.045)*nf*(.5+uSt.x);s.rough=.6;}
 else {bool ochre=K>5.5;vec2 q=vK.yz;float big=grid(q,vec2(118.,54.),1.6),sm=grid(q+vec2(0.,mod(floor(q.x/118.),2.)*13.),vec2(29.5,18.),.55);vec2 id=floor(q/vec2(118.,54.));vec4 h=h4(uvec2(ivec2(id)+4096));float hull=(K<2.5||ochre)?1.:0.;
  vec3 cer=vec3(.60,.59,.565)*vC*(.70+.44*h.x*h.x);{vec2 bi=floor(q/vec2(354.,162.));vec4 hb=h4(uvec2(ivec2(bi)+7000));cer*=.80+.34*hb.x;cer=mix(cer,cer*vec3(.93,.98,1.06),hb.y);}if(h.y>.93)cer*=.60;if(ochre)cer=vec3(.52,.25,.07);vec3 dark=vec3(.115,.12,.128)*vC*1.6;s.alb=mix(dark,cer,hull);float gr=nz(vec2(q.x/300.,q.y/1200.)).g,wt=nz(vec2(q.x/34.,q.y/520.)).r;s.alb*=(.72+.5*gr)*(1.-.30*smoothstep(.50,.72,wt)*smoothstep(.0,.6,fract(q.y/162.)));s.alb*=1.-.44*big-.20*sm*(1.-smoothstep(9000.,14000.,dist)*.6);s.rough=.42+.3*h.y;s.metal=.25*hull+.2;
  n=normalize(n+(h.xyz-.5)*.07);
  // 一排排極小的窗：4.5×7 m 一格，寬度約 1.8 m
  float band=step(.62,h.z)*hull;vec2 wq=q/vec2(7.,6.);vec2 wi=floor(wq),wf=fract(wq)-.5;vec4 wh=h4(uvec2(ivec2(wi)+9000));float row=step(2.5,mod(wi.y,9.))*step(mod(wi.y,9.),4.5);vec2 fw=fwidth(wq);float aa=sat(1.-max(fw.x,fw.y)*.55);float win=(1.-smoothstep(.22,.22+fw.x,abs(wf.x)))*(1.-smoothstep(.18,.18+fw.y,abs(wf.y)))*step(.38,wh.x);win=mix(.13,win,aa)*row*band;float ni=.25+.75*smoothstep(.25,-.05,uTrueSun.y);s.emi=vec3(1.,.66,.32)*win*(.25+uSt.x*1.6)*mix(ni*ni*.35,ni,uNight)*(1.6+.6*wh.y);
  float strip=(1.-smoothstep(1.2,3.,abs(mod(q.y,216.)-108.)))*hull*step(.5,h.w);s.emi+=vec3(.70,.88,1.)*strip*uSt.y*(.10+.9*ni*ni);}
 // 自體遮蔽：頂盤擋住陽光
 float yw=uYaw;vec3 L=uSunDir;vec3 Lo=vec3(L.x*cos(yw)-L.z*sin(yw),L.y,L.x*sin(yw)+L.z*cos(yw));float self=1.;if(uIsQ>0.)self=dot(gn,L)<0.&&K>.5&&K<6.5?0.:isl(vW,gn,dist);else if(K>.5){float y0=K>1.5?-uDim.z*.12:-20.;float t=(y0-vL.y)/max(Lo.y,.02);if(t>0.){vec2 q=(vL.xz+Lo.xz*t)/uDim.xy;self=smoothstep(.86,1.02,length(q));}}
 float cs=cloudShade(vW);s.shade=self*mix(1.,cs,.55);s.n=n;/* 白天陰影裡的艙燈看得見 */s.emi*=1.+(1.-self)*mix(2.6,K<2.5?24.:4.,smoothstep(.16,.45,uTrueSun.y))/* 太陽低時四周變暗，再加就成一片白色碎紙 */*(1.-uNight);vec3 c=light(s,vW);
 float up=.5-.5*n.y;c+=s.alb*s.ao*up*(uSunCol*max(uSunDir.y,0.)*vec3(.098,.087,.065)*/* 下方雲海往上反射的暖白光：外緣吃得多，內側深處仍暗 */mix(.30,1.,smoothstep(.15,.95,length(vL.xz/uDim.xy)))*smoothstep(0.,.8,s.ao)+uSunCol*(1.-smoothstep(.0,.35,uSunDir.y))*vec3(.020,.012,.006));
 float under=sat(-n.y)*sat(.9-self);c+=s.alb*under*uSt.w*vec3(.5,.75,1.)*.25;
 /* 朝下的船殼白天吃到整片草地的黃綠反光，抬頭從正下方看會變成卡其色：只在仰角大時收掉一半飽和度，遠看的暖冷對比留著，留給傍晚的暖光 */
 c=mix(c,vec3(dot(c,vec3(.30,.59,.11)))*vec3(.96,1.,1.07),.62*sat(-n.y)*smoothstep(.42,.72,(vW.y-uCam.y)/dist)*(1.-self)*smoothstep(.15,.42,uSunDir.y)*step(1.5,K));
 vec3 av=aerial(c,vW);/* 島泡在雲層的水氣裡：太陽高的時候多一層薄空氣（低太陽時本來就濃，再加島會不見），暗部跟遠山一樣泛天色，不再像貼上去的 */{vec3 r=vW-uCam;float d=length(r);r/=d;float ex=(1.-exp(-d*1.7e-5))*smoothstep(.12,.45,uTrueSun.y);vec3 sk=skyAt(normalize(vec3(r.x,max(r.y,.05),r.z)));av=mix(av,sk,ex);}oC=vec4(av,1.);}`,Ty=[[0,0,2],[2,0,1],[3,0,1],[2,1,1],[3,1,1],[0,2,1],[1,2,1],[2,2,1]],Ey=class{shadow(e,t){let n=t?512:1024;if(this.shN!==n){this.shN=n,this.sh?.dispose();let e=new gc(n*4,n*3,m);e.compareFunction=rv()?518:515,e.minFilter=e.magFilter=o,this.sh=new nr(n*4,n*3,{depthTexture:e,depthBuffer:!0,generateMipmaps:!1,minFilter:dl,magFilter:dl}),this.shL=this.items.map(()=>X(0,-9,0)),this.shI=0,this.sg?.dispose(),this.sg=new nr(n,n*3/4,{type:l,format:D,minFilter:o,magFilter:o,depthBuffer:!1,generateMipmaps:!1}),this.sg.scissorTest=!0,Y.tIslS.value=this.sg.texture,this.silM??=lv(`precision highp sampler2DShadow;uniform sampler2DShadow tD;uniform vec4 uT;uniform float uR;void main(){float s=0.;for(int i=0;i<64;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/64.)*uR;vec2 e=clamp(vUv+vec2(cos(a),sin(a))*r,.004,.996);s+=texture(tD,vec3(uT.xy+e*uT.zw,${rv()?`1e-6`:`.999999`}));}vec2 b=min(vUv,1.-vUv);oC=vec4((1.-s/64.)*smoothstep(0.,.02,min(b.x,b.y)));}`,{tD:{value:null},uT:{value:new er},uR:{value:0}}),this.silM.uniforms.tD.value=e,this.shMat??=iv({vs:`void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,fs:`void main(){oC=vec4(0);}`,side:2}),this.shC??=new vf(-1,1,1,-1,1,2),this.items.forEach((t,n)=>{t.u.tIsl.value=e,t.src??=[t.m,...t.rs],t.tw??=(()=>{let e=new _i;return e.matrixWorldAutoUpdate=!1,t.src.forEach(t=>{let n=new _s(t.geometry,this.shMat);n.matrixAutoUpdate=n.matrixWorldAutoUpdate=!1,n.frustumCulled=!1,e.add(n)}),e})()})}let r=Y.uSunDir.value,i=this.shI++%this.items.length,a=this.shC,s=Math.abs(r.y)>.95,c=[],u=!1;this.shF!==s&&(this.shF=s,this.shL.forEach(e=>e.set(0,-9,0))),Y.uIslX.value.set(+!!s,+!s,0).cross(r).normalize(),Y.uIslY.value.copy(r).cross(Y.uIslX.value),this.items.forEach((t,o)=>{if(o!==i&&this.shL[o].dot(r)>.99995)return;this.shL[o].copy(r),u||(u=!0,e.setRenderTarget(this.sh),e.setScissorTest(!0));let[l,d,f]=Ty[o],p=t.I,m=Math.max(p.A*1.32,(p.mt+p.D*1.3)*.58+p.A*.25),h=t.u;e.setViewport(l*n,d*n,f*n,f*n),e.setScissor(l*n,d*n,f*n,f*n),e.clear(!0,!0,!1),a.left=a.bottom=-m,a.right=a.top=m,a.near=1,a.far=m*4,s?a.up.set(1,0,0):a.up.set(0,1,0),a.position.set(0,0,0),a.lookAt(-r.x,-r.y,-r.z),a.position.copy(t.G.position).add(X(0,(p.mt*.8-p.D*1.15)/2,0)).addScaledVector(r,m*2),a.updateMatrixWorld(),a.updateProjectionMatrix(),t.tw.children.forEach((e,n)=>e.matrixWorld.copy(t.src[n].matrixWorld)),e.render(t.tw,a),h.uIsM.value.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),h.uIsT.value.set(l/4,d/3,f/4,1/(n*4)),h.uIsT2.value.set(f/4,f/3),h.uIsQ.value=2*m/(f*n),c.push([o,l,d,f,m])}),u&&e.setScissorTest(!1);let d=n/4;for(let[t,n,i,a,o]of c){let s=this.silM.uniforms,c=this.items[t].G.position.y/Math.max(r.y,.06);this.sg.viewport.set(n*d,i*d,a*d,a*d),this.sg.scissor.copy(this.sg.viewport),s.uT.value.set(n/4,i/3,a/4,a/3),s.uR.value=Math.min(.09,c*.0052/(2*o)),uv(e,this.silM,this.sg),Y.uIslS.value[t].set(n/4,i/3,a/4,1/o)}u&&e.setRenderTarget(null)}constructor(){this.group=new ci,this.items=[],this.stage=0,this.anim=Array(8).fill(0),this.finale=0,xy.forEach((e,t)=>{let n=function(e){let t=new Sy,n=p0(e.seed),r=Math.sqrt(e.A/2300),i=[],a=[[.96,.94,.9],[1.22,1.18,1.09],[.5,.53,.57],[.8,.78,.74]],o=()=>a[n()*4|0],s=[.42,.44,.47],c=[.62,.62,.64],l=e=>t=>{let n=Math.cos(t),r=Math.sin(t),i=1/(Math.abs(n)**2.5+Math.abs(r)**2.5)**.4;return(i*=1+.14*v0(n*1.7+e,r*1.7,1)+.08*v0(n*4.5,r*4.5+e,2)+.035*v0(n*13,r*13+e,3))*q(1,.82,J(.2,1,n))};e.plates.forEach(([o,c,u,d,f,p,m=0],h)=>{let g=l(e.seed+h*19),_=e.A*d,v=e.B*f,y=X(o*e.A,c*e.D,u*e.B),b=e.mt*p,x=_>1500,S=x?560:340,C=x?120:60,w=e.seed+h*7,T=Math.max(b*.42,v*.19),E=x?[[-.43,.15,1],[-.2,.1,.55],[.02,.12,.66],[.27,.13,.36],[.52,.1,.24]]:[[-.3,.2,1],[.08,.15,.55],[.42,.16,.34]],D=(e,t)=>{let n=Math.hypot(e,t),r=b0(e*1.6+w,t*1.6,6,w),i=.16*Math.sin(e*4.2+w)+.1*y0(e*3,t*3,3,w),a=0;for(let[t,n,r]of E)a=Math.max(a,r*Math.exp(-(((e-t)/n)**2)*.9));let o=Math.exp(-((Math.abs(t-i)/(.1+.3*a))**1.25));if(m){let i=.1*J(1,.97,n)*J(m,m+.03,n)+.9*J(1,.8,n)*J(m,m+.13,n);return(T*.52*(.7+.6*(.5+y0(e*4,t*4+w,4,3)))+T*.55*r*r*r+b*.4*a*o*r)*i}let s=J(1,.93,n),c=1-Math.min(1,n)**2.6;return(T*c*(.62+.75*(.5+y0(e*3.1,t*3.1+w,5,3)))+a*o*(.42+.85*r)*b)*(.1+.9*s)-.04*b*J(.9,1,n)},O=[];for(let e=0;e<=C;e++){let n=m?q(m,1,e/C):(e/C)**.8;for(let e=0;e<=S;e++){let r=e%S/S*by,i=g(r),a=Math.cos(r),o=Math.sin(r),s=Math.max(0,(n-.97)/.03);O.push(t.vert(X(a*i*n*_,D(a*n,o*n)-s*s*12,o*i*n*v).add(y),0,0,0))}}for(let e=0;e<C;e++)for(let n=0;n<S;n++){let r=e*(S+1)+n;t.quad(O[r],O[r+1],O[r+S+1],O[r+S+2])}let k=(e,t,n,i)=>{let a=Math.cos(e),o=Math.sin(e),s=(x?250:150*r+30)*(.35+1.5*K(.42+y0(a*3.5,o*3.5+w,5,9)*1.25)),c=b0(a*7+w,o*7+t*.35,4,w+2),l=Math.abs((t*5+y0(a*6,o*6,3,5))%1-.5)*2,u=Math.floor(t*(x?4.2:2.4)+y0(a*9,o*9,3,13)*3.4),d=b0(a*23+u*1.7+w,o*23-u*2.3,2,w+5),f=(c-.5)*.125+(l-.5)*.005+(d-.5)*(x?.044:.036)+y0(a*19,o*19+t*2.2,3,21)*.022;return[n*(1+i*(-t*t*.1+f*Math.min(1,t*6+.15))),s,c]},A=(e,n)=>{let r=x?30:24,i=null;for(let a=0;a<=r;a++){let o=[],s=a/r;for(let r=0;r<=S;r++){let i=r%S/S*by,a=Math.cos(i),c=Math.sin(i),l=g(i),[u,d,f]=k(i,s,e,n);o.push(t.vert(X(a*l*u*_,D(a*e,c*e)-12-s*d,c*l*u*v).add(y),1,i*_,-s*d,q(1,.55,s)*(.7+.4*f)))}if(i)for(let e=0;e<S;e++)n>0?t.quad(i[e],i[e+1],o[e],o[e+1]):t.quad(i[e+1],i[e],o[e+1],o[e]);i=o}return i},j=A(1,1);if(m){let e=A(m,-1);for(let n=0;n<S;n++)t.quad(j[n],j[n+1],e[n],e[n+1])}else{let e=t.vert(X(0,-90*r,0).add(y),1,0,0,.4);for(let n=0;n<S;n++)t.ix.push(e,j[n],j[n+1])}{let n=p0(e.seed*57+h),i=Math.round(_/(x?2300:1100)*(x?7e3:2600)),a=e=>X(t.p[e*3],t.p[e*3+1],t.p[e*3+2]),o=X(0,0,0),s=X(0,0,0);for(let e=0;e<i;e++){let e=Math.min(C-2,Math.floor(C*(1-.72*n()**1.5))),i=n()*S|0,c=O[e*(S+1)+i],l=a(c),u=a(c+1),d=a(c+S+1),f=n(),p=n();o.copy(u).sub(l),s.copy(d).sub(l);let m=o.clone().cross(s).normalize(),h=Math.abs(m.y),g=v0(l.x/230+w,l.z/230,41)+.5*v0(l.x/70,l.z/70+w,42);if(h<.74||g+(h-.86)<-.02||l.y-y.y>b*.55)continue;let _=l.addScaledVector(o,f).addScaledVector(s,p),v=(11+17*n()**1.6)*q(.72,1,r),x=v*(.3+.2*n()),T=[n(),n(),1],E=[t.vert(_.clone().add(X(0,v,0)),8,0,0,1,T),t.vert(_.clone().add(X(0,v*.06,0)),8,0,0,.25,T)],D=n()*6.28;for(let e=0;e<4;e++)E.push(t.vert(_.clone().add(X(Math.cos(D+e*1.571)*x,v*(.34+.16*n()),Math.sin(D+e*1.571)*x)),8,0,0,.7,T));for(let e=0;e<4;e++){let n=E[2+e],r=E[2+(e+1)%4];t.ix.push(E[0],r,n,E[1],n,r)}}}{let n=p0(e.seed*31+h),i=Math.round((x?900:420)*(_/(x?2300:1100))**.5),a=e=>v0(Math.cos(e)*4.2+w,Math.sin(e)*4.2,31)*.7+v0(Math.cos(e)*13,Math.sin(e)*13+w,32)*.4;for(let e=0;e<i;e++){let e=n()*by,i=a(e)+.1,o=n(),s=n(),c=n();if(i<.02)continue;let l=(22+330*Math.min(.55,i)*(.25+o*o*1.3))*q(.55,1,r),u=(7+13*s)*q(.7,1,r)/(_*.8),d=[0,0],f=[];for(let n=0;n<=6;n++){let r=l*n/6;for(let i of[0,1]){let a=e+(i-.5)*2*u,p=Math.cos(a),m=Math.sin(a),h=g(a),[,b]=k(a,0,1,1),[x]=k(a,Math.min(1,r/b),1,1);d[i]=Math.max(d[i],x+(3+3*c)/_),f.push(t.vert(X(p*h*d[i]*_,D(p,m)-6-r,m*h*d[i]*v).add(y),7,i*2-1,n/6,q(1,.8,n/6),[o,s,l]))}if(n){let e=f.length-4;t.quad(f[e],f[e+1],f[e+2],f[e+3])}}}}for(let e=0;e<(x?120:24);e++){let e=n()*by,i=q(m||.4,.95,n()),o=Math.cos(e),c=Math.sin(e),l=D(o*i,c*i),u=(7+105*n()**7)*q(.7,1,r),d=4+7*n(),f=X(o*g(e)*i*_,l,c*g(e)*i*v).add(y),p=(e,n,r,i,a)=>t.box(f.clone().add(X(0,e,0)),X(r,0,0),X(0,n,0),X(0,0,r*.86),i,a);if(u<34)p(u*.5,u,d,2,[.95,.94,.9]);else{p(u*.12,u*.14,d*1.5,2,a[2]),p(u*.55,u*.42,d*.62,2,a[1]);for(let e of[-1,1])p(u*.55,u*.4,d*.3+(e>0?d*.4:0),3,s);p(u*.8,u*.03,d*1.9,2,a[0]),p(u*.845,u*.018,d*1.55,5),p(u*.885,u*.026,d*1.7,2,a[1]),p(+u,u*.09,d*.7,2,a[3]),p(u*1.22,u*.15,d*.13+.5,3,s)}}let ee=Math.max(1,Math.round(e.falls/e.plates.length));for(let t=0;t<ee;t++){let a=e.id===`main`?[1.15,1.62,2.02,2.62,.72][t]:n()*by,o=Math.cos(a),s=Math.sin(a),c=g(a);i.push([X(o*c*_*1.004,D(o,s)-20,s*c*v*1.004).add(y),a,(14+26*n()+(t===1?26:0))*q(.6,1,r)])}});let u=(e,t,n)=>1/(Math.abs(e)**+n+Math.abs(t)**+n)**(1/n),d=(i,l,d,f,p,m,h=0)=>{let g=Math.cos(h),_=Math.sin(h),v=Math.max(3,Math.round(m/(115*q(.62,1,r)))),y=(f+p)*2,b=l,x=0,S=Array.from({length:v},()=>.55+n()),C=S.reduce((e,t)=>e+t,0);for(let l=0;l<v;l++){let h=l/v,w=m*S[l]/C,T=v>3&&l>0&&l<v-1&&n()<.34,E=(1-h**1.5*.62)*(T?.86:1),D=(1-h**1.25*.8)*(T?.84:1),O=Math.min(w*.18,30*r+6),k=Math.min(w*.07,10*r+2),A=o(),j=T?3:2;x+=(n()-.5)*f*.1;let ee=[[b,.84,3,.3],[b-O,.84,3,.3],[b-O,1.035,j,.7],[b-O-k,1.035,j,1],[b-O-k,.965,3,.35],[b-O-w*.2,.985,j,.62],[b-w*.66,1,j,1],[b-w*.86,.955,j,.95],[b-w,.86,j,.8],[b-w,.55,3,.5]],M=(e,t,n)=>{let r=n/56*by,a=Math.cos(r),o=Math.sin(r),s=u(a,o,5),c=x+a*s*f*E*t,l=o*s*p*D*t;return X(i+c*g+l*_,e,d-c*_+l*g)};for(let e=0;e<ee.length-1;e++){let[n,r,i,a]=ee[e],[o,s,,l]=ee[e+1],u=e===1||e===8?3:i,d=[],f=[],p=Math.abs(n-o)<1?(r-s)*900:0;for(let e=0;e<=56;e++){let i=e/56*y*E;d.push(t.vert(M(n,r,e),u,i,-n+p,a,u===3?c:A)),f.push(t.vert(M(o,s,e),u,i,-o,l,u===3?c:A))}for(let e=0;e<56;e++)t.quad(d[e],d[e+1],f[e],f[e+1])}if(l&&l%2==1){let e=[],n=[];for(let r=0;r<=56;r++)e.push(t.vert(M(b-O*.2,.875,r),5,r*60,0)),n.push(t.vert(M(b-O*.8,.875,r),5,r*60,1));for(let r=0;r<56;r++)t.quad(e[r],e[r+1],n[r],n[r+1])}let N=Math.max(8,Math.round(y*E/(T?58:150)/q(.55,1,r)));for(let e=0;e<N;e++){let n=e/N*56,i=M(b-O-k,.99,n),a=M(b-w*.8,.985,n),o=M(b,1.06,n).sub(M(b,1,n)).setY(0).normalize(),c=(T?9:7)*r+2;t.beam(i.addScaledVector(o,c*.5),a.addScaledVector(o,c*.5),c,(T?5:8)*r+1.5,o,T?3:2,T?s:[.7,.71,.72],.9)}if(w>60*r&&n()<(e.A>1500?.9:.55))for(let e=0,i=1+(n()*2.4|0);e<i;e++){let e=(.05+.4*n()+(n()<.35?.5:0))*56,i=M(b-w*.5,1,e),o=M(b,1.06,e).sub(M(b,1,e)).setY(0).normalize(),c=X(-o.z,0,o.x),l=(55+50*n())*q(.5,1,r),u=Math.min(w*.24,34*r+8),d=X(0,1,0),f=(e,t,n)=>i.clone().addScaledVector(c,e).addScaledVector(o,n).add(X(0,t,0)),p=7*r+2,m=34*r+6;t.box(f(0,0,3),o.clone().multiplyScalar(4),X(0,u,0),c.clone().multiplyScalar(l),4,[1,1,1],.4);for(let e of[-1,1])t.box(f(e*l,0,m*.4),o.clone().multiplyScalar(m*.5),X(0,u+p,0),c.clone().multiplyScalar(p),2,a[1]);t.box(f(0,u+p,m*.4),o.clone().multiplyScalar(m*.55),X(0,p,0),c.clone().multiplyScalar(l+p*2),2,a[1]),t.box(f(0,-u-p*.6,m),o.clone().multiplyScalar(m*1.25),X(0,p*.6,0),c.clone().multiplyScalar(l+p*2),2,a[3]),t.box(f(0,-u-p*.1,m*2.24),o.clone().multiplyScalar(1.2),X(0,1.6,0),c.clone().multiplyScalar(l+p),5),t.beam(f(l*.6,u+p*2,0),f(l*.6,u+p*2,m*3.2),3*r+1,4*r+1,d,3,s)}let te=Math.round(y*E/(105*q(.6,1,r)));for(let e=0;e<te;e++){let e=n(),i=n()*56,a=M(b-w*(.3+.42*n()),1,i),c=M(b,1.06,i).sub(M(b,1,i)).setY(0).normalize(),l=X(-c.z,0,c.x),u=(8+24*n()**2)*q(.6,1,r);if(e<.4)t.box(a,c.clone().multiplyScalar(u*.45),X(0,w*(.05+.16*n()),0),l.clone().multiplyScalar(u),n()<.1?6:2,o());else if(e<.62)for(let e=0;e<7;e++)t.box(a.clone().addScaledVector(l,(e-3)*8*r),c.clone().multiplyScalar(17*r),X(0,w*.22,0),l.clone().multiplyScalar(1.5),3,s);else for(let e=0;e<3;e++)t.beam(M(b-w*.22,1,i).addScaledVector(c,7*r).addScaledVector(l,e*9*r),M(b-w*(.9+(e&1)*.5),.97,i).addScaledVector(c,7*r).addScaledVector(l,e*9*r),2.6*r+.8,2.6*r+.8,c,3,s)}b-=w}let w=2+(n()*3|0);for(let e=0;e<w;e++){let e=x+q(-.2,.2,n())*f,a=m*(.1+.22*n()),o=(12+20*n())*r,c=X(i+e*g,b,d-e*_);t.beam(c,c.clone().add(X(0,-a,0)),o,o,X(1,0,0),3,s,.8);for(let e=0;e<6;e++)t.box(c.clone().add(X(0,-a*(.25+.11*e),0)),X(o*2.4,0,0),X(0,2+2*r,0),X(0,0,o*3),3,[.34,.36,.39],.8)}return b},f=-150*r-40;if(e.secs===`annulus`)for(let t=0;t<9;t++){let r=t/9*by+.2;d(Math.cos(r)*e.A*.77,f,Math.sin(r)*e.B*.77,e.A*.17,e.B*.115,e.D*(.45+.55*n()),-r+Math.PI/2)}else for(let[t,n,r,i,a,o=0]of e.secs)d(t*e.A,f-o*e.D,n*e.B,r*e.A,i*e.B,a*e.D);if(e.core){let n=new Eu(e.A*.1,3).attributes.position;for(let r=0;r<n.count;r+=3)t.ix.push(...[0,1,2].map(i=>t.vert(X(n.getX(r+i),n.getY(r+i)-e.D*.5,n.getZ(r+i)),5,7,0)));for(let n=0;n<3;n++){let r=n/3*by+.5,i=X(Math.cos(r),0,Math.sin(r));t.beam(i.clone().multiplyScalar(e.A*.11).add(X(0,-e.D*.5,0)),i.clone().multiplyScalar(e.A*.62).add(X(0,-e.D*.42,0)),16,22,X(0,1,0),2,o())}}e.secs!==`annulus`&&e.plates.length<3&&e.secs.length>2&&d(-.02*e.A,f+40*r,0,e.A*.8,e.B*.22,e.D*.22);let p=(e,n,r,i,a)=>{let o=n.clone().sub(e).cross(r.clone().sub(e)).normalize().multiplyScalar(i),c=[e,n,r],l=(e,t)=>e.distanceTo(t);for(let i of[1,-1]){let s=c.map((s,c)=>t.vert(s.clone().addScaledVector(o,i),2,(c===1?l(e,n):c===2?l(e,r)*.5:0)*.45,(c===2?l(e,r):0)*.45,c?.5:.85,a));i>0?t.ix.push(s[0],s[1],s[2]):t.ix.push(s[0],s[2],s[1])}t.beam(e,r,i*2.2,i*2.2,X(0,1,0),3,s,.8)},m=(e,n,r,i,o)=>{let l=(t,i)=>e.clone().lerp(n,t).lerp(e.clone().lerp(r,t),i),u=n.clone().sub(e).cross(r.clone().sub(e)).normalize(),d=[.16,.3,.44,.57,.7,.84,1],f=(e,n,r,i,a)=>t.beam(e,n,r,r*1.25,u,i,a,.8);f(e,r,i*2.4,2,a[1]),f(e,n,i*1.7,3,c),f(n,r,i*1.7,3,s),d.forEach((e,t)=>{let n=t?d[t-1]:.05;f(l(e,0),l(e,1),i*.95,t&1?2:3,t&1?a[2]:c),t&1?f(l(n,0),l(e,1),i*.6,3,s):f(l(n,1),l(e,0),i*.6,3,s),e>.5&&f(l(n,.5),l(e,.5),i*.5,3,s)});let p=e.distanceTo(n),m=n.distanceTo(r);for(let e of[1,-1])for(let[n,r,a,s]of[[.84,1,0,1],[.57,.84,.52,1]]){let c=[[n,a],[r,a],[n,s],[r,s]].map(([n,r])=>t.vert(l(n,r).addScaledVector(u,e*i*.3),2,n*p*.5,r*m*n*.5,.7,o));e>0?t.quad(c[0],c[1],c[2],c[3]):t.quad(c[1],c[0],c[3],c[2])}};if(e.secs!==`annulus`&&e.plates.length<3){let t=Math.round(20*r)+6,n=l(e.seed);for(let i=0;i<t;i++){let o=(i+.5)/t*by,s=Math.cos(o),c=Math.sin(o),l=n(o);m(X(s*l*e.A*.95,f*.72,c*l*e.B*.95),X(s*l*e.A*.52,f*.72,c*l*e.B*.36),X(s*l*e.A*.55,f-e.D*.3,c*l*e.B*.4),6*r+1.5,i%4?[.74,.75,.77]:a[1])}}if(e.rings.length){let[n,i,,o,l,,u]=e.rings[0],d=Array.isArray(u),p=d?new hr(u[0],0,u[1]):new hr(u,0,u*.7),m=e.A*i,h=q(.4,1,r),g=66*o*h,_=30*l*h*4.3,v=22*r+5,y=-g*1.8,b=g*4.1,x=g*.8,S=d?2:e.A>1500?6:4;for(let i=0;i<S;i++){let o=e.A>1500?[0,1.02,2.12,3.14,4.16,5.26][i]:i/S*by+(d?0:.5),l=X(Math.cos(o),0,Math.sin(o)),u=l.clone().applyEuler(p),h=X(0,1,0).applyEuler(p),C=h.clone().cross(u),w=u.clone().multiplyScalar(m).add(X(0,n*e.D,0)),T=(e,t,n=0)=>w.clone().addScaledVector(u,e).addScaledVector(h,t).addScaledVector(C,n),E=Math.min(m*.9,1/Math.hypot(l.x/e.A,l.z/e.B)*.8),D=l.clone().multiplyScalar(E).setY(f*.9),O=[[y+x,_],[b-x,_],[b,_-x],[b,x-_],[b-x,-_],[y+x,-_],[y,x-_],[y,_-x]],k=v*1.9;for(let e of[-1,1])O.forEach((n,r)=>{let i=O[(r+1)%8];t.beam(T(n[0],n[1],e*k),T(i[0],i[1],e*k),v*.62,v*.46,C,r%2?3:2,r%2?c:a[r%4?0:1])});O.forEach(e=>t.beam(T(e[0],e[1],-k),T(e[0],e[1],k),v*.34,v*.34,h,3,s));for(let e of[-1,1])t.box(T((y+b)/2,e*(_-v*.75)),u.clone().multiplyScalar((b-y)*.3),h.clone().multiplyScalar(v*.1),C.clone().multiplyScalar(k*.5),5),t.box(T(g*.2,e*(_+v*.9)),u.clone().multiplyScalar(g*.9),h.clone().multiplyScalar(v*.55),C.clone().multiplyScalar(k*1.5),2,a[3]);let A=_*.62,j=T(y-v*.4,0),ee=Math.max(3,Math.round(D.distanceTo(j)/(120*r+40)));for(let e of[-1,1]){for(let n of[1,-1])t.beam(D.clone().addScaledVector(C,e*k*1.6).add(X(0,n*v*1.3,0)),T(y,n*A,e*k),v*.42,v*.36,X(0,1,0),2,a[0]);for(let n=0;n<=ee;n++){let r=(n+.02)/(ee+.04),i=D.clone().lerp(j,r).addScaledVector(C,e*k*q(1.6,1,r)),a=q(v*1.3,A,r),o=h.clone().multiplyScalar(a);if(t.beam(i.clone().add(o),i.clone().sub(o),v*.17,v*.17,C,3,s),n){let r=(n-.98)/(ee+.04),a=D.clone().lerp(j,r).addScaledVector(C,e*k*q(1.6,1,r)).addScaledVector(h,q(v*1.3,A,r)*(n&1?1:-1));t.beam(a,i.clone().addScaledVector(o,n&1?-1:1),v*.13,v*.13,C,3,s)}}}}}if(e.boom){let[n,i,a]=e.boom,c=X(n*e.A*.72,a*e.D-40,0),l=X(i*e.A,a*e.D+30,0);for(let e of[-1,1])t.beam(c.clone().add(X(0,0,e*34*r)),l.clone().add(X(0,0,e*12*r)),10*r+2,13*r+3,X(0,1,0),3,s);for(let e=0;e<9;e++){let n=c.clone().lerp(l,(e+.7)/9.6);t.box(n,X(26*r,0,0),X(0,20*r*(1+(e%3==0)),0),X(0,0,(52-e*4)*r),2,o())}}if(e.fins){let n=e.fins,i=e.A,o=e.B;for(let l=0;l<n;l++){let u=q(-.8,.74,l/(n-1))*i,d=1-.45*Math.abs(l/(n-1)-.35),m=e.D*(.26+.42*d*(l%2?.72:1));for(let e of[-1,1]){let n=o*.34*e,h=o*1.18*d*e,g=X(u,f*.8,n),_=X(u-i*.06,f*.8-m*.16,h),v=X(u-i*.17,f-m,h*.74),y=X(u-i*.09,f-m*.7,n);p(g,_,v,7*r+3,a[l%3]),p(g,v,y,7*r+3,a[l%3]),t.beam(_,v,9*r+3,12*r+3,X(1,0,0),3,c),t.beam(g,v,6*r+2,13*r+3,X(1,0,0),3,s),t.box(_,X(13*r+3,0,0),X(0,22*r+4,0),X(0,0,9*r+3),2,a[1]),t.box(_.clone().add(X(0,0,e*(9*r+3.6))),X(2.2,0,0),X(0,15*r+3,0),X(0,0,.8),5)}}}for(let i=0;i<(e.teth||0);i++){let i=q(-.7,.7,n())*e.A,o=q(-.5,.5,n())*e.B,c=e.D*(.7+.9*n());t.beam(X(i,f,o),X(i,f-c,o),2.6,2.6,X(1,0,0),3,s);for(let[e,n,l,u,d]of[[122,4,14,13,s],[105,16,3,12,a[2]],[80,12,22,12,a[1]],[80,12.8,2.4,15,a[1]],[55,17,3.5,13,s],[8,9,5,2,a[3]],[-4,6,9,3,s]])t.box(X(i,f-c+e*r,o),X(n*r+1,0,0),X(0,l*r+.6,0),X(0,0,n*r+1),u,d,u>9?c:.9)}let h=e.rings.map(([t,n,i,l,u,d,f])=>{let p=new Sy,m=e.A>1500?144:90,h=66*l*q(.4,1,r),g=30*u*q(.4,1,r),_=e.A*n,v=(e,t=0,n=0)=>X(Math.cos(e)*(_+t),n,Math.sin(e)*(_+t)),y=(e,t,n)=>{let r=(e+.5)/8*by,i=1/(Math.abs(Math.cos(r))**3.4+Math.abs(Math.sin(r))**3.4)**(1/3.4);return[Math.cos(r)*i*h*t,Math.sin(r)*i*g*n]},b=(e,t,n,r,i,a,o=2)=>{let c=[];for(let i=0;i<=o;i++){let a=q(e,t,i/o),s=[];for(let e=0;e<=8;e++){let[t,i]=y(e,n,r);s.push([t,i,a])}c.push(s)}for(let e=0;e<8;e++)for(let t=0;t<o;t++){let n=[c[t][e],c[t+1][e],c[t][e+1],c[t+1][e+1]].map(([t,n,r])=>x(v(r,t,n),i,r*_,e*g*.9+n,a));p.quad(n[0],n[1],n[2],n[3])}let l=(e,t)=>{let n=p.vert(v(e[0][2]),3,0,0,.6,s),r=e.map(([e,t,n])=>p.vert(v(n,e,t),3,e,t,.6,s));for(let e=0;e<8;e++)t?p.ix.push(n,r[e],r[e+1]):p.ix.push(n,r[e+1],r[e])};l(c[0],1),l(c[o],0)},x=(e,t,n,r,i)=>p.vert(e,t,n,r,1,i);for(let e=0;e<m*d;e++){let t=e%12==0,n=e/m*by,r=by/m;b(n,n+r*(e%12==11?.72:.985),t?1.5:1,t?1.9:1,e%12==6?3:2,t?a[1]:e%12==6?c:o(),t?1:2);let i=h*2.05,l=g*.1;p.beam(v(n,i,l),v(n+r,i,l),h*.17,g*.3,X(0,1,0),3,c),p.beam(v(n,h*.9,g*.5),v(n,i,l),h*.07,g*.12,X(0,1,0),3,s),p.beam(v(n,h*.9,-g*.5),v(n+r,i,l),h*.06,g*.1,X(0,1,0),3,s),p.beam(v(n,-h*1.25,-g*.7),v(n+r,-h*1.25,-g*.7),h*.1,g*.16,X(0,1,0),3,c);let u=v(n+r*.5).normalize(),d=v(n+r).sub(v(n));p.box(v(n+r*.5,-h*1.01,g*.15),u.clone().multiplyScalar(2),X(0,g*.16,0),d.clone().multiplyScalar(.42),5),e%6==3&&(p.box(v(n+r*.5,h*2.7,-g*.1),u.clone().multiplyScalar(h*.8),X(0,g*.14,0),d.clone().multiplyScalar(.62),2,a[3]),p.box(v(n+r*.5,h*3.4,g*.5),u.clone().multiplyScalar(h*.1),X(0,g*.7,0),d.clone().multiplyScalar(.12),2,o())),t&&p.box(v(n+r*.5,0,g*2.5),u.clone().multiplyScalar(h*.45),X(0,g*.8,0),d.clone().multiplyScalar(.3),2,o())}return{g:p.geo(),y:t*e.D,tilt:f}});return{g:t.geo(),rings:h,falls:i}}(e),r=new ci,i={uC0:{value:X(0,0,0)},uDim:{value:new er(e.A,e.B,e.D,Math.max(e.mt,420))},uSt:{value:new er},uYaw:{value:e.yaw},uSeed:{value:e.seed*.37},tIsl:{value:null},uIsM:{value:new H},uIsT:{value:new er},uIsT2:{value:new B},uIsQ:{value:0}},a=iv({vs:Cy,fs:wy,uniforms:i,side:2}),o=new _s(n.g,a);r.add(o);let s=n.rings.map(t=>{let n=new _s(t.g,iv({vs:Cy,fs:wy,uniforms:{...i,uYaw:{value:e.yaw}},side:2})),a=new ci;return a.position.y=t.y,Array.isArray(t.tilt)?a.rotation.set(t.tilt[0],0,t.tilt[1]):a.rotation.set(t.tilt,0,t.tilt*.7),a.add(n),n.renderOrder=50,r.add(a),n});r.rotation.y=e.yaw,r.position.set(e.x,e.y,e.z),o.renderOrder=50,this.group.add(r),this.mistMat??=iv({transparent:!0,depthWrite:!1,uniforms:{},vs:`out vec2 vU;out vec3 vW;out float vS;void main(){vec3 c=modelMatrix[3].xyz,sd=normalize(cross(vec3(0,1,0),uCam-c)),f=normalize(uCam-c),up=cross(f,sd);float sx=length(modelMatrix[0].xyz),sy=length(modelMatrix[1].xyz);vS=fract(c.x*.0131+c.z*.0073);c.xz+=uWind.xy*150.;vU=position.xy;vW=c+sd*position.x*sx+up*position.y*sy+f*sx*.5;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,fs:`in vec2 vU;in vec3 vW;in float vS;void main(){float T=uTime*.012;vec2 q=vU*.23+vS*vec2(5.,3.);vec2 wp=(vec2(nz(q*.8+T*.5).r,nz(q*.8+.4-T*.4).g)-.5)*.35;float n=nz(q+wp+vec2(-T,T*1.4)).r*.60+nz(q*2.1+wp*1.7+vec2(-T*1.6,T*2.6)).g*.40;float r=length(vU*vec2(1.,1.05));float b=1.-smoothstep(.05,1.,r+(.5-n)*.7);float a=b*b*smoothstep(.25,.75,n+.22*b)*.44*(1.-.85*smoothstep(.72,.93,abs(normalize(vW-uCam).y)));if(a<.004)discard;vec3 v=normalize(vW-uCam);float fw=pow(sat(dot(v,uSunDir)),6.);vec3 c=vec3(.90)*(ambient(vec3(0,1,0))*(1.+.26*(uAmbK-1.))/uAmbK*.95+uSunCol*(.12+.18*fw)*mix(.45,1.,smoothstep(.05,.40,uSunDir.y))*(.8+.5*(n-.5+vU.y*.35)));oC=vec4(aerial(c,vW),a);}`});let c=n.falls.map(([t,n,i])=>{let a=new td(1,1,10,64);a.translate(0,-.5,0);let o=new _s(a,this.fallMat??=iv({transparent:!0,depthWrite:!1,side:2,uniforms:{uFlow:{value:.4}},vs:`uniform float uFlow;out vec2 vU,vM;out vec3 vW;out float vS;void main(){vec3 p=position;float t=-p.y;float hS=length(modelMatrix[1].xyz),wS=length(modelMatrix[0].xyz);vU=vec2(p.x*2.,t);vS=fract(modelMatrix[3].x*.0131+modelMatrix[3].z*.0073);p.x*=1.05+pow(t,1.15)*5.2;vec3 c0=modelMatrix[3].xyz,ax=modelMatrix[0].xyz/wS,sd=normalize(cross(vec3(0,1,0),uCam-c0));float al=dot(sd,ax);p.x*=mix(.55,1.,abs(al));vM=vec2(p.x*wS,t*hS);vec4 w=vec4(c0+sd*(al<0.?-1.:1.)*p.x*wS+vec3(0,p.y*hS,0)+modelMatrix[2].xyz/length(modelMatrix[2].xyz)*(6.+wS*.36),1.);float s=t*t;w.xz+=uWind.xy*s*t*230.+vec2(sin(uTime*.17+t*4.+vS*9.),cos(uTime*.13+t*3.+vS*9.))*s*42.;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fs:`in vec2 vU,vM;in vec3 vW;in float vS;uniform float uFlow;
      // 一公里高的落水：頂端是實心水簾，往下碎成一團團前緣尖、尾巴往上拖的水箭，最後散成被風帶走的霧
      void main(){float t=vU.y,x=vU.x,T=uTime;vec2 m=vM;float n1=nz(vec2(m.x/210.+vS,(m.y-T*40.)/620.)).r,n2=nz(vec2(m.x/66.+vS*3.+(n1-.5)*.3,(m.y-T*48.)/250.)).g,n3=nz(vec2(m.x/23.+vS*7.,(m.y-T*56.)/96.)).a;
      float ph=fract((m.y-T*46.)/210.+n1*1.6+(n2-.5)*.8+x*x*.55),dart=pow(ph,1.7)*smoothstep(1.,.90,ph);float brk=smoothstep(.10,.55,t);
      float d=n1*.34+n2*.46+n3*.20;float wob=(n2-.5)*.75*(.35+t)+(nz(vec2(vS*5.,(m.y-T*40.)/900.)).r-.5)*.5*t;float xx=x+wob;float body=exp(-xx*xx*mix(3.2,5.2,brk))*(1.-smoothstep(.62,1.,abs(x)));
      float thr=mix(.18,.50,brk);float a=body*smoothstep(thr-.05,thr+mix(.22,.27,brk),d)*mix(1.,.25+1.15*dart,brk)*mix(1.,.72,t);
      float veil=exp(-x*x*3.6)*(1.-smoothstep(.55,1.,abs(x)))*smoothstep(.05,.45,t)*(.20+.42*n1*n1+.10*dart*n2);
      a=(1.-(1.-sat(a))*(1.-veil))*pow(1.-t,.62)*smoothstep(0.,.022,t-x*x*.045+(n3-.5)*.012)*(.62+.38*uFlow)*(1.-.85*smoothstep(.72,.93,abs(normalize(vW-uCam).y)));
      float fwd=pow(sat(dot(normalize(vW-uCam),uSunDir)),6.);vec3 c=vec3(.90)*(ambient(vec3(0,1,0))*(1.+.26*(uAmbK-1.))/uAmbK*.95+uSunCol*(.13+.16*fwd)*mix(.45,1.,smoothstep(.05,.40,uSunDir.y)))*(.66+.55*d+.12*dart*brk);oC=vec4(aerial(c,vW),sat(a));}`}));o.position.copy(t),o.scale.set(i*1.7,e.D*q(.95,1.35,i/60),1),o.rotation.y=-n+Math.PI/2,o.renderOrder=60,o.frustumCulled=!1,r.add(o);let s=new _s(this.mistG??=new td(2,2),this.mistMat);return s.position.set(t.x,t.y-o.scale.y*.74,t.z),s.scale.set(i*6+60,i*7.5+90,1),s.renderOrder=61,s.frustumCulled=!1,r.add(s),o});this.items.push({I:e,G:r,m:o,rs:s,u:i,falls:c})});let e=new Float32Array(1020),t=new Float32Array(1360),n=new Float32Array(1360),r=p0(9);for(let i=0;i<340;i++){let a=xy[i<170?0:1+(r()*6|0)],o=i%3==0,s=r()*by;if(o){let e=a.A*(a.rings[0]?.[1]??.9)*1.03;t.set([Math.cos(s)*e,-a.D*.2,Math.sin(s)*e,0],i*4)}else t.set([r(),Math.floor(r()*5),r(),1],i*4);n.set([a.x,a.y,a.z,a.A],i*4),e[i*3]=a.yaw,e[i*3+1]=a.D,e[i*3+2]=r()}let i=new mo;i.setAttribute(`position`,new wa(e,3)),i.setAttribute(`aA`,new wa(t,4)),i.setAttribute(`aB`,new wa(n,4)),this.ptU={uPx:{value:1},uFl:{value:.35}};let a=new pc(i,iv({transparent:!0,depthWrite:!1,blending:2,uniforms:this.ptU,vs:`in vec4 aA,aB;uniform float uPx,uFl;out vec3 vC;void main(){vec3 l;float br;float yw=position.x;if(aA.w<.5){l=aA.xyz;float bl=pow(max(0.,sin(uTime*1.05+position.z*2.)),24.);br=.10+1.6*bl;vC=position.z<.5?vec3(1.,.32,.18):vec3(.85,.95,1.);}
      else{float lane=aA.y;float t=fract(aA.x+uTime*.0042*(.8+.4*aA.z));float th=lane*1.27+.6;float R0=aB.w;float r=mix(1.15,2.6,abs(t*2.-1.));l=vec3(cos(th+(t-.5)*2.4)*R0*r,-position.y*(.18+.12*sin(lane*2.))+sin(t*6.28)*position.y*.10,sin(th+(t-.5)*2.4)*R0*r);br=step(position.z,uFl)*mix(.10,.30,smoothstep(.12,-.08,uTrueSun.y))*(.25+.75*fract(position.z*37.));vC=fract(position.z*91.)<.16?vec3(1.,.22,.12):vec3(1.,.60,.27);}
      float c=cos(yw),s=sin(yw);vec3 w=aB.xyz+vec3(l.x*c+l.z*s,l.y,-l.x*s+l.z*c);float d=distance(w,uCam);vec3 T=exp(-d*(uHaze+vec3(5.8e-6,13.5e-6,30e-6)));vC*=br*T*(.35+1.1*smoothstep(.3,-.1,uTrueSun.y));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);gl_PointSize=clamp(9000./d*2.1,1.5,4.5)*uPx;}`,fs:`in vec3 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float a=exp(-dot(q,q)*3.5);oC=vec4(vC*a*2.2,1.);}`}));a.frustumCulled=!1,a.renderOrder=905,this.group.add(a);{let e=new Sy,t=[1,1,1],n=[.42,.44,.48],r=(t,r,i,a,o,s)=>{let c=null;t.forEach(([l,u,d,f],p)=>{let m=[];for(let t=0;t<=a;t++){let n=t/a*by,c=Math.cos(n),p=Math.sin(n),h=1/(Math.abs(c)**+o+Math.abs(p)**+o)**(1/o);m.push(e.vert(X(r+c*h*u,i+(d+f)/2+p*h*(d-f)/2,l),2,t/a,l,1,s))}if(c)for(let t=0;t<a;t++)e.quad(c[t],c[t+1],m[t],m[t+1]);if(p===0||p===t.length-1){let t=e.vert(X(r,i+(d+f)/2,l),3,0,0,.5,n),o=m.map(t=>e.vert(X(e.p[t*3],e.p[t*3+1],e.p[t*3+2]),3,0,0,.5,n));for(let n=0;n<a;n++)p?e.ix.push(t,o[n+1],o[n]):e.ix.push(t,o[n],o[n+1])}c=m})};r([[-.47,.07,.04,-.03],[-.42,.118,.062,-.058],[-.2,.14,.07,-.08],[.12,.138,.064,-.08],[.32,.108,.046,-.06],[.47,.06,.024,-.026],[.56,.014,.012,-.004]],0,0,16,3.2,t),r([[-.36,.03,.1,.05],[-.3,.052,.118,.05],[-.12,.056,.112,.05],[-.06,.03,.078,.05]],0,0,12,3,t),r([[-.03,.04,.078,.05],[0,.06,.086,.05],[.26,.05,.068,.03],[.3,.03,.056,.03]],0,0,10,4,n);for(let i of[-1,1]){r([[-.46,.024,.024,-.024],[-.43,.038,.04,-.04],[-.22,.046,.048,-.048],[-.06,.036,.038,-.038],[0,.016,.018,-.018]],i*.255,-.012,12,2.2,t),e.beam(X(i*.1,.012,-.24),X(i*.25,-.008,-.24),.075,.01,X(0,1,0),2,n),e.beam(X(i*.255,.03,-.36),X(i*.285,.125,-.44),.04,.005,X(1,0,0),2,t),e.box(X(i*.255,-.012,-.463),X(.018,0,0),X(0,.018,0),X(0,0,.004),5,t);for(let t=0;t<3;t++)e.box(X(i*.055,-.086,-.18+t*.15),X(.04,0,0),X(0,.014,0),X(0,0,.058),3,n)}e.box(X(0,0,-.473),X(.04,0,0),X(0,.012,0),X(0,0,.004),5,t),e.beam(X(0,.115,-.24),X(0,.19,-.27),.003,.003,X(1,0,0),3,n);let i=e.geo(),o=new yf;o.setIndex(i.index);for(let e of[`position`,`normal`,`color`,`aK`])o.setAttribute(e,i.attributes[e]);let s=new Float32Array(360),c=new Float32Array(360),l=p0(77);for(let e=0;e<90;e++){let t=xy[e<46?0:1+(l()*6|0)];s.set([l(),Math.floor(l()*5),l(),(24+66*l()**3)*(e<46?1:.8)],e*4),c.set([t.x,t.y,t.z,t.A],e*4)}o.setAttribute(`aA`,new bs(s,4)),o.setAttribute(`aB`,new bs(c,4)),o.instanceCount=90;let u=new _s(o,iv({uniforms:{uFl:this.ptU.uFl},vs:`in vec3 color;in vec4 aK,aA,aB;uniform float uFl;out vec3 vW,vN,vC,vP;out float vE;
        vec3 lane(float t){float th=aA.y*1.27+.6+aA.z*.35,k=abs(t*2.-1.),r=mix(1.02,3.1,k*k);return vec3(cos(th+(t-.5)*2.6)*r*aB.w,-aB.w*(.10+.16*aA.z)+sin(t*6.28+aA.y)*aB.w*.07-aB.w*.12*k,sin(th+(t-.5)*2.6)*r*aB.w);}
        void main(){float t=fract(aA.x+uTime*.0030*(.7+.6*aA.z));vec3 l=lane(t),f=normalize(lane(t+.002)-l),s=normalize(cross(vec3(0,1,0),f)),u=cross(f,s);vec3 p=s*position.x+u*position.y+f*position.z;float on=step(aA.z,.35+.65*uFl)*smoothstep(0.,.03,t)*smoothstep(1.,.97,t);vW=aB.xyz+l+p*aA.w*1.6*on;vN=s*normal.x+u*normal.y+f*normal.z;vC=color;vP=vec3(position.xy,position.z)*aA.w*1.6;vE=aK.x>4.5?1.:0.;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,fs:`in vec3 vW,vN,vC,vP;in float vE;void main(){Surf s;s.n=normalize(vN);float fw=fwidth(vP.z)+1e-3;/* 分模線、色帶、舷窗 */float ln=1.-smoothstep(.10,.10+fw,abs(fract(vP.z/7.)-.5)*7.-0.);ln*=min(1.,.5/fw);vec4 h=h4(uvec2(ivec2(floor(vP.z/7.+.5),floor(vP.y/4.))+700));s.alb=vec3(.52,.51,.48)*vC*(.78+.34*h.x)*(1.-.45*ln);float wn=step(.62,h.z)*(1.-smoothstep(.28,.28+fw,abs(fract(vP.z/2.2)-.5)))*step(abs(vP.y-1.2),.8)*min(1.,.8/fw)*step(abs(s.n.y),.6);s.rough=.42;s.metal=.2;s.ao=.55+.45*smoothstep(-.6,.5,s.n.y);s.trans=vec3(0);s.emi=vec3(.75,.88,1.)*vE*2.2+vec3(1.,.72,.42)*wn*(.35+1.2*uNight);s.shade=1.;oC=vec4(aerial(light(s,vW),vW),1.);}`}));u.frustumCulled=!1,u.renderOrder=51,this.group.add(u),this.small=[a,u]}this.q=new V}corePos(e=X(0,0,0)){let t=this.items[0];return e.set(.02*xy[0].A,-xy[0].D*1.12,0).applyMatrix4(t.G.matrixWorld)}update(e,t,n,r){let i=this.anim;for(let e=0;e<8;e++)i[e]+=(+(r>e)-i[e])*(1-Math.exp(-t*.55));let a=this.finale,o=Y.uNight.value;this.items.forEach(({I:n,G:r,rs:o,u:s},c)=>{let l=Math.sin(e*.05+c*1.7)*14+Math.sin(e*.021+c)*9;if(n.wander){let t=Y.uTrueSun.value,n=e*7%5200-2600,i=this.wx??Math.sin(e*.0021)*700+150,a=this.wz??n,o=G(t.y*6400,1500,3500),s=o/Math.max(t.y,.07);t.y>.02&&r.position.set(i+t.x*Math.min(s,9500),o+l,a+t.z*Math.min(s,9500))}else r.position.y=n.y+l;r.updateMatrixWorld(!0);let u=.004+(c===0?i[1]:i[4])*.01+a*.03;o.forEach((e,r)=>{e.rotation.y+=t*u*(c+r&1?-1:1)*(1+r*.4),e.material.uniforms.uYaw.value=n.yaw+e.rotation.y}),s.uSt.value.set(.35+i[0]*.9+a,(c===0?i[2]:i[4])*.8+a,.25+i[5]*.6+a*.8,a+i[5]*.25);let d=Y.uIslP.value[c],f=Y.uIslR.value[c];d.set(r.position.x,r.position.y-n.D*.1,r.position.z,n.yaw),f.set(n.A*.95,n.D*.32,n.B*.95,(n.mt*.8-n.D*1.15)/2+n.D*.1)}),this.fallMat.uniforms.uFlow.value=.45+i[3]*.75,this.ptU.uFl.value=.35+i[6]*.65;let s=.25+i[5]+a*2;Y.uCoreGlow.value.set(.5,.75,1).multiplyScalar(s*o)}},e2=1/240,t2=9.81,n2=.37,r2=1.15,i2=r2/2,a2=.42,o2=.14,s2=.13,c2=14500,l2=860,u2=17,d2=[51,45,39,33,28,24,21,18,16,14,12,10],f2=class{constructor(e){this.t=e,this.ev=[],this.cv={},this.n={x:0,y:1,z:0},this.reset(0,0,0)}reset(e,t,n=0,r=0){Object.assign(this,{x:e,z:t,yaw:n,vx:Math.sin(n)*r,vz:-Math.cos(n)*r,vy:0,pitchV:0,lean:0,leanV:0,yawV:0,steer:0,steerIn:0,cF:.03,cR:.03,cFv:0,cRv:0,crank:this.crank??.4,cad:0,gear:3,shiftT:0,wheelF:0,wheelR:0,onF:!0,onR:!0,air:0,ground:1,hopHold:0,hopBuf:0,coyote:.1,stand:0,crash:0,crashT:0,slip:0,spin:0,whip:0,tuck:0,power:0,speed:r,vf:r,vl:0,acc:0,slope:0,surf:`grass`,grass:.5,depth:0,airT:0,boost:0,skid:0,foot:+(r<.5),nF:400,nR:400,dist:0,peak:0,flip:0,pathK:0,back:0,landT:1,steerS:0,toLand:9,push:0,tl:0,spinD:0,spinN:0});let i=this.t.height(e+Math.sin(n)*i2,t-Math.cos(n)*i2),a=this.t.height(e-Math.sin(n)*i2,t+Math.cos(n)*i2);this.pitch=Math.atan2(i-a,r2),this.y=(i+a)/2+n2+a2*Math.cos(this.pitch)-0,this.safe={x:e,z:t,yaw:n}}gh(e,t,n,r){let i=this.t;return Math.max(i.height(e,t),i.height(e+n*.17,t+r*.17)-.042,i.height(e-n*.17,t-r*.17)-.042)}emit(e,t={}){this.ev.push({type:e,...t})}step(e){let t=e2,n=this.t;if(this.crash)return this.stepCrash(e);let r=Math.sin(this.yaw),i=Math.cos(this.yaw),a=r,o=-i,s=Math.sin(this.pitch),c=Math.cos(this.pitch),l=a*c,u=s,d=o*c,f=-a*s,p=c,m=-o*s,h=n.coverAt(this.x,this.z,this.cv),g=n.normal(this.x,this.z,this.n),_=1-J(.5,1.6,h.pathDist);this.pathK=_;let v=n.water(this.x,this.z),y=Math.max(0,v-n.height(this.x,this.z));this.depth=y;let b=J(.1,.2,1-g.y);this.grass=h.grass*(1-_);let x=q(q(.021+.031*h.grass,.015,_),.026,b)+(h.moist>.8?.01*(1-_):0),S=q(q(.8,.92,_),.74,b)*(y>.02?.7:1);this.surf=y>.03?`water`:b>.5?`gravel`:_>.5?`path`:`grass`;let C=0,w=this.air>.05&&this.vy<0?-11.9682:-9.81,T=0,E=0,D=(e,t)=>{let n=this.x+l*i2*e-f*a2,r=this.y+u*i2*e-p*a2,i=this.z+d*i2*e-m*a2;return(n2+this.gh(n,i,a,o)-r)/Math.max(.5,p)+t*.22},O=D(1,o2),k=D(-1,s2);this.onF||this.onR;let A=(e,n,r)=>{if(e<=0)return 0;let i=G((e-Math.max(0,n))/t,-9,9),a=c2*e+l2*i*(i>0?1:1.15);return e>r&&(a+=95e3*(e-r)+1800*i),Math.max(0,Math.min(a,15e3))},j=A(O,this.cF,o2),ee=A(k,this.cR,s2);this.cFv=(O-this.cF)/t,this.cRv=(k-this.cR)/t,this.cF=G(O,-.03,.17),this.cR=G(k,-.03,.16),this.onF=O>0,this.onR=k>0;let M=this.onF||this.onR,N=j+ee;this.nF=j,this.nR=ee;let te=Math.max(O-o2,k-s2,0);te>.06&&(this.y+=te-.06,this.vy<0&&(this.vy*=.3)),C+=N*g.x/89,w+=N*g.y/89,T+=N*g.z/89,E+=(j-ee)*i2*.92;let ne=a*g.x+o*g.z,P=a-g.x*ne,F=-g.y*ne,re=o-g.z*ne,ie=Math.hypot(P,F,re);P/=ie,F/=ie,re/=ie,M||(P=l,F=u,re=d);let I=this.vx*P+this.vy*F+this.vz*re,L=this.vx*i+this.vz*r,ae=Math.hypot(this.vx,this.vy,this.vz);this.vf=I,this.vl=L,this.speed=ae,this.slope=F,this.inp=e,e.back?!this._bk&&M&&Math.abs(I)<.35&&(this.back=1):this.back=0,this._bk=!!e.back;let oe=this.back&&M,se=oe?0:Math.max(e.brake,0),ce=oe?0:Math.max(e.brake,e.rear||0),le=e.pedal>.02&&!oe&&ce<.05&&!(!M&&this.air>.15)&&Math.abs(L)<3,ue=Math.max(0,I)/(2*Math.PI*n2)*60;this.shiftT-=t;let de=e.sprint?98:q(74,84,K(I/8)),fe=ue/(32/d2[this.gear]);le&&this.shiftT<=0&&(fe>de+13&&this.gear<d2.length-1?(this.gear++,this.shiftT=.28,this.emit(`shift`)):fe<de-16&&this.gear>0&&(this.gear--,this.shiftT=.22,this.emit(`shift`)));let pe=le?Math.max(fe,34*e.pedal):0;this.cad=m0(this.cad,pe,le?9:14,t),this.crank+=this.cad/60*Math.PI*2*t;let me=0;if(M){let n=K(F/.16),r=le?e.pedal*(e.sprint?660:318)*(1+1.12*n):0;r*=(1+.16*Math.cos(this.crank*2))*(1+q(1.05*(1-J(2.4,6.2,I)),.28*(1-J(1.2,4.5,I)),n)),this.power=r,me+=Math.min(r/Math.max(I,1.1),330+170*n,S*Math.max(ee,300)*1.1),this.push=le&&F>.16?K((F-.16)/.12)*K((2.1-I)/.9):0,this.push&&(me+=this.push*G((1.9-I)*89*5,0,120+89*t2*F*.7)*K(e.pedal));let i=Math.sign(I)*K(Math.abs(I)*4);me-=x*N*i,y>.01&&(me-=i*(y*210+y*I*I*26));let a=se*390+ce*(se>0?300:q(300,150,this.skid)),o=S*(j*+(se>0)+ee);this.skid=m0(this.skid,ce>.6&&Math.abs(I)>1.6?se<=0?1:.45*K((I-3)/3):0,10,t);let s=Math.min(a,o*.9);if(Math.abs(I)<.25&&(s=Math.min(s,Math.abs(I)*89/t*.2)),me-=s*i,oe)me+=G((-1.15-I)*89*5,-420,420)+89*t2*F;else if(Math.abs(I)<.7&&!le&&Math.abs(F)<.5){let e=-89*t2*-F;me+=G(e,-900,900)*.98-I*89*6}C+=me*P/89,w+=me*F/89,T+=me*re/89,E+=me<0?Math.max(me,-700)*.52:Math.min(me,300)*.24}else this.power=0,this.skid=0;let he=.6*q(.62,.43,Math.max(this.tuck,0))*ae/89;if(C-=he*this.vx,w-=he*this.vy*.3,T-=he*this.vz,this.boost>0){let e=Math.min(this.boost,5*t);this.boost-=e,this.vx+=P*e,this.vy+=F*e,this.vz+=re*e}let ge=G(e.steer,-1,1);this.steerIn=m0(this.steerIn,ge,Math.abs(ge)>Math.abs(this.steerIn)?14:16,t);let _e=Math.max(Math.abs(I),.01),ve=Math.atan(S*.7)*J(.6,4.2,_e)*q(1,.82,J(10,19,_e));if(M)this.toLand=9;else{let e=this.y-n.height(this.x,this.z)-n2-a2;this.toLand=this.vy<0?e/Math.max(.3,-this.vy):9}let ye=1-J(.1,.34,this.toLand),be=this.steerIn*ve*(M?1:q(.75,.35,ye)),xe=q(7.6,10.4,K(_e/8));if(this.leanV+=(xe*xe*(be-this.lean)-1.84*xe*this.leanV)*t,this.lean+=this.leanV*t,M){this.landT=Math.min(1,(this.landT??1)+t),this.steerS=m0(this.steerS||0,this.steerIn,8,t);let e=q(this.steerS*(I<-.1?I:Math.abs(I))*Math.tan(.62)/r2,t2*Math.tan(this.lean)/Math.max(_e,1.5),J(2.2,4.6,_e)),n=this.skid*K((_e-2.5)/3);e+=this.steerIn*n*1.7,this.steerIn*L<0&&(e*=q(1,1-.92*J(.38,.78,Math.atan2(Math.abs(L),_e)),K(this.skid*1.5))),this.yawV=m0(this.yawV,e,q(5,20,J(0,.3,this.landT)),t),this.steer=m0(this.steer,q(this.steerS*.62,G(Math.atan(r2*(this.yawV-this.steerIn*n*2.4)/Math.max(_e,1.2))-this.leanV*.045,-.7,.7),J(1,2.2,_e)),14,t);let a=S*N*q(1,.34,this.skid)/89,o=G(-L/.045,-a,a);C+=i*o,T+=r*o;{let e=J(.5,1.6,Math.abs(L))*(1-.55*this.skid)*.8*Math.abs(o*L)/Math.max(ae,2);I>.5&&o*L<0&&(C+=P*e,w+=F*e,T+=re*e)}this.slip=m0(this.slip,L,20,t)}else{let r=this.y-n2-a2,i=Math.PI*2,s=this.tl||.3;for(let e=0;e<2;e++){let e=this.vy>0?10.6:12;s=G((this.vy+Math.sqrt(Math.max(0,this.vy*this.vy+2*e*(r-n.height(this.x+this.vx*s,this.z+this.vz*s)))))/e,.02,4)}this.tl=s;let c=s-.09,l=e.hop&&Math.abs(ge)>.3&&this.airT>.06;l&&!this.spinD&&i/c<8.6&&c>0&&(this.spinD=Math.sign(ge),this.spinN=1);let u=0;if(this.spinD){let e=this.flip*this.spinD;l&&Math.sign(ge)===this.spinD&&(i*(this.spinN+1)-e)/Math.max(c,.01)<8.2&&c>0&&this.spinN++;let t=i*this.spinN-e-this.yawV*this.spinD/12;u=this.spinD*(t<.25?t*9:G(t/Math.max(c-.08,.05),5.4,11.5))}else{let e=Math.atan2(this.vx,-this.vz)-this.yaw;e=Math.atan2(Math.sin(e),Math.cos(e)),Math.hypot(this.vx,this.vz)>2&&(u=G(e/Math.max(s,.2),-1.4,1.4))}this.spin=this.spinD?u:0,this.yawV=m0(this.yawV,u,this.spinD?12:6,t),this.whip=m0(this.whip,this.spinD?0:ge*.75*(1-ye),ye>.5?11:5,t),this.steer=m0(this.steer,-this.whip*.5,8,t);let d=Math.hypot(this.vx,this.vz),f=this.x+this.vx*s,p=this.z+this.vz*s,m=Math.atan2(n.height(f+a*i2,p+o*i2)-n.height(f-a*i2,p-o*i2),r2),h=1-J(.06,.42,s),g=G(q(Math.atan2(this.vy,Math.max(d,3))*.72,m+.03,this.spinD?Math.max(h,.5):h)+(e.pitch||0)*.5*(1-h*.6),-.75,.6),_=q(3.2,8.5,Math.max(h,K((this.hopT||0)/.3)));E+=((g-this.pitch)*_*_-this.pitchV*1.8*_)*u2,this.hopT=Math.max(0,(this.hopT||0)-t)}if(M&&(this.whip=m0(this.whip,0,9,t),this.spin=this.spinD=this.tl=0),this.yaw+=this.yawV*t,e.hop&&M&&(this.hopHold=Math.min(1,this.hopHold+t*3.4)),!e.hop&&this._hop&&this.hopHold>0&&(this.hopBuf=.13),!e.hop&&this._hop&&!M&&(this.hopBuf=.13),this._hop=e.hop,this.coyote=M?.12:this.coyote-t,this.hopBuf-=t,this.hopBuf>0&&this.coyote>0&&this.airT<.13){let e=2.5+1.75*Math.max(this.hopHold,.15);this.vy=Math.max(this.vy,0)*.85+e,this.pitchV+=.9,this.hopT=.6,this.hopHold=0,this.hopBuf=0,this.coyote=0,this.emit(`hop`,{j:e})}!e.hop&&M&&this.hopBuf<=0&&(this.hopHold=0),e.hop&&M&&(this.vy-=7.5*J(0,.7,this.hopHold)*t),this.pitchV+=E/u2*t,this.pitchV*=1-(M?2.6:1.2)*t,this.pitch=G(this.pitch+this.pitchV*t,-1.25,1.25),this.vx+=C*t,this.vy+=w*t,this.vz+=T*t,this.y,this.x+=this.vx*t,this.y+=this.vy*t,this.z+=this.vz*t,this.dist+=Math.max(0,I)*t,this.acc=m0(this.acc,(this.vx*P+this.vy*F+this.vz*re-I)/t,6,t),this.wheelF+=I/n2*t*(se>.95&&this.skid>.8?.4:1),this.wheelR+=(this.skid>.5?.12:1)*I/n2*t,M?(this.airT>.22&&this.land(g),this.air=0,(this.onF&&this.onR||this.airT<.22)&&(this.airT=0,this.peak=0,this.flip=0)):(this.air+=t,this.airT+=t,this.peak=Math.max(this.peak,this.y-n.height(this.x,this.z)-n2-a2),this.flip+=this.yawV*t);let Se=-F;if(this.stand=m0(this.stand,M?le&&(e.sprint||F>.1)?1:Se>.1&&I>6||Math.abs(this.cFv)>1.2?.62:0:.85,4.5,t),this.tuck=m0(this.tuck,!le&&I>9?K((I-9)/6):0,2.5,t),this.foot=m0(this.foot,(Math.abs(I)<.5||oe)&&!le&&M?1:0,7,t),this.ground=m0(this.ground,+!!M,16,t),this.collide(),y>.05&&this.speed>1&&(this._spl=(this._spl||0)-t)<0&&(this._spl=.05,this.emit(`splash`,{depth:y})),y>1.25){this.emit(`sink`);let e=this.safe;this.reset(e.x,e.z,e.yaw+Math.PI);return}y<.05&&M&&(this._sf=(this._sf||0)+t,this._sf>1&&(this._sf=0,Math.abs(this.x)<1950&&Math.abs(this.z)<1950&&(this.safe={x:this.x,z:this.z,yaw:this.yaw})));let Ce=Math.max(Math.abs(this.x),Math.abs(this.z));if(Ce>1820){let e=(Ce-1820)/120,n=Math.hypot(this.x,this.z),r=Math.atan2(-this.x/n,this.z/n)-this.yaw;r=Math.atan2(Math.sin(r),Math.cos(r)),this.yaw+=G(r,-1,1)*Math.min(e,1.6)*t}this.y<n.height(this.x,this.z)-.5&&(this.y=n.height(this.x,this.z)+n2+a2)}land(e){let t=-(this.vx*e.x+this.vy*e.y+this.vz*e.z),n=Math.hypot(this.vx,this.vz),r=Math.atan2(this.vx,-this.vz)-this.yaw;r=Math.abs(Math.atan2(Math.sin(r),Math.cos(r))),n<1.5&&(r=0);let i=Math.asin(G(this.slope,-1,1)),a=Math.abs(this.pitch-i),o=this.airT;this.airT=0,this.landT=0;let s=Math.round(Math.abs(this.flip)/(Math.PI*2));if(this.flip=0,t>12.5||r>1.05&&n>4||a>1.15){this.fall(Math.min(n,9));return}let c=o>.38&&r<(s?.4:.22)&&a<.42&&t<8.5;this.emit(`land`,{imp:t,T:o,clean:c,turns:s}),c?(this.boost=Math.min(1.9,.7+o*.75+s*.8),this.emit(`clean`,{T:o,turns:s})):r>.3&&(this.vx*=.8,this.vz*=.8)}collide(){this.bush>.001?this.bush*=Math.exp(-.029166666666666667):this.bush=0,this.t.obstacles(this.x,this.z,.38,e=>{if(this.y-.37-.42>this.t.height(e.x,e.z)+e.h*.72)return;let t=this.x-e.x,n=this.z-e.z,r=Math.hypot(t,n)||.001,i=t/r,a=n/r;if(e.kind===`bush`){let t=1-r/(e.r+.38);this.bush=Math.max(this.bush||0,Math.min(1,t*2.2)*Math.min(1,this.speed/2.5));let n=Math.exp(-.01875*t*Math.min(1,Math.max(0,this.speed-2.4)/2)),o=Math.sin(this.yaw),s=- -Math.cos(this.yaw),c=i*s+a*o>=0?1:-1;this.vx=this.vx*n+s*c*t*7*e2,this.vz=this.vz*n+o*c*t*7*e2,this.x+=s*c*t*.7*e2,this.z+=o*c*t*.7*e2;return}let o=e.r+.38-r;this.x+=i*o,this.z+=a*o;let s=this.vx*i+this.vz*a;{let e=this.inp;if(e&&e.pedal>.1&&this.speed<1.8){let t=Math.abs(e.steer)>.2?Math.sign(e.steer):Math.sign(i*Math.cos(this.yaw)+a*Math.sin(this.yaw))||1;this.yaw+=t*1.9*e2}}if(s<0){if(this.vx-=1.25*s*i,this.vz-=1.25*s*a,-s>(e.kind===`tree`?5.2:6.2))this.fall(-s);else if(-s>1.2){let e=Math.sign(i*Math.cos(this.yaw)+a*Math.sin(this.yaw))||1;this.yaw+=e*Math.min(.5,-s*.09),this.emit(`bump`,{v:-s})}}})}fall(e){this.crash||(this.crash=1,this.crashT=0,this.crashV=e,this.crashSide=Math.sign(this.lean||.1),this.emit(`crash`,{v:e}),this.boost=0)}stepCrash(e){let t=e2,n=this.t;this.crashT+=t;let r=n.height(this.x,this.z),i=n.normal(this.x,this.z,this.n);this.vy-=t2*t;let a=r+n2+a2-0;if(this.y<a+.02){let e=Math.exp(-2.6*t);this.vx=this.vx*e+i.x*t2*t*.4,this.vz=this.vz*e+i.z*t2*t*.4,this.vy<0&&(this.vy=Math.max(this.vy*-.15,0)),this.y<a&&(this.y=a)}this.x+=this.vx*t,this.y+=this.vy*t,this.z+=this.vz*t,this.speed=Math.hypot(this.vx,this.vz),this.vf=this.speed,this.yaw+=this.crashSide*this.speed*.12*t,this.wheelF+=this.speed*1.5*t,this.cad=0,this.lean=m0(this.lean,0,5,t);let o=(e.pedal>.3||e.hop)&&this.crashT>.9;if(this.crashT>2.1||o){let{x:e,z:t,yaw:i}=this,a=this.safe,o=n.water(e,t)<r,s=this.crank;this.reset(o?e:a.x,o?t:a.z,i),this.crank=s,this.emit(`up`,{far:Math.hypot(this.x-e,this.z-t)>1.5})}}},Z=(e,t,n)=>new V(e,t,n),p2=class{constructor(){this.p=[],this.n=[],this.c=[],this.m=[],this.i=[]}add(e,t={}){let{m:n=null,color:r=8947848,rough:i=.5,metal:a=0}=t,o=(e.index,e),s=this.p.length/3,c=o.attributes.position,l=o.attributes.normal,u=Z(0,0,0),d=n?new fn().getNormalMatrix(n):null,f=new hi(r),p=o.attributes.color;for(let e=0;e<c.count;e++)u.fromBufferAttribute(c,e),n&&u.applyMatrix4(n),this.p.push(u.x,u.y,u.z),u.fromBufferAttribute(l,e),d&&u.applyMatrix3(d).normalize(),this.n.push(u.x,u.y,u.z),p?this.c.push(p.getX(e),p.getY(e),p.getZ(e)):this.c.push(f.r,f.g,f.b),this.m.push(i,a);if(o.index)for(let e of o.index.array)this.i.push(e+s);else for(let e=0;e<c.count;e++)this.i.push(e+s);return this}tube(e,t,n,r=n,i={},a=12){let o=t.clone().sub(e),s=new Sc(r,n,o.length(),a,1,!!i.open),c=new H().compose(e.clone().add(t).multiplyScalar(.5),new ln().setFromUnitVectors(Z(0,1,0),o.normalize()),Z(i.sx||1,1,i.sz||1));return this.add(s,{...i,m:c})}curve(e,t,n={},r=24,i=8){return this.add(new id(new ol(e),r,t,i),n)}box(e,t,n={},r){return this.add(new yc(t.x,t.y,t.z),{...n,m:new H().compose(e,r||new ln,Z(1,1,1))})}ball(e,t,n={},r,i=20,a=14){return this.add(new nd(1,i,a),{...n,m:new H().compose(e,r||new ln,t)})}rbox(e,t,n,r={},i){let a=new yc(1,1,1,8,8,8),o=a.attributes.position,s=a.attributes.normal,c=Z(t.x/2-n,t.y/2-n,t.z/2-n),l=Z(0,0,0),u=Z(0,0,0);for(let e=0;e<o.count;e++)l.fromBufferAttribute(o,e),l.set(l.x*t.x,l.y*t.y,l.z*t.z),u.set(Math.max(-c.x,Math.min(c.x,l.x)),Math.max(-c.y,Math.min(c.y,l.y)),Math.max(-c.z,Math.min(c.z,l.z))),l.sub(u).normalize(),s.setXYZ(e,l.x,l.y,l.z),u.addScaledVector(l,n),o.setXYZ(e,u.x,u.y,u.z);return this.add(a,{...r,m:new H().compose(e,i||new ln,Z(1,1,1))})}build(){let e=new mo;return e.setAttribute(`position`,new U(this.p,3)),e.setAttribute(`normal`,new U(this.n,3)),e.setAttribute(`color`,new U(this.c,3)),e.setAttribute(`aM`,new U(this.m,2)),e.setIndex(this.i),e}},m2=`in vec3 vW,vN,vC,vP,vO;in vec2 vM;uniform float uMud,uCloth,uClear,uDeco;
 /* 布料起伏（xyz）與深淺（w）；k 是布面座標 */
 vec4 cl(vec2 k,vec3 n,vec3 t){vec2 S=vec2(3.1,4.6),e=vec2(.006,0.);float w=nz(k*S).r;return vec4(t*(w-nz((k+e.xy)*S).r)+cross(n,t)*(w-nz((k+e.yx)*S).r),(.90+.20*nz(k*1.9).g)*(.94+.12*nz(k*46.).a));}
 void main(){vec3 n=normalize(vN),v=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;vec3 Ng=n;vec3 a=vC;float r=vM.x,me=vM.y;
  vec4 q=nz(vP.xy*2.3+vP.zz*1.7),q2=nz(vP.zy*7.+vP.xx*3.1);
  /* 車架塗裝：上亮下深的漸層、下管三道斜槓、上管一條細線。座標 (往前, 離地高) */
  if(uDeco>2.5){/* 鞋：-z 朝前。鞋頭、後跟、鞋舌、鞋帶孔片、鞋口襯墊各一片，邊界在像素端切 */
   float X=abs(vP.x),Y=vP.y,Z=vP.z,o=vC.g,f=max(fwidth(Y)+fwidth(Z),1e-5),nr=1.-smoothstep(1.5,4.,distance(vW,uCam));
   if(abs(r-.82)<.004){float dT=-.108-Z+Y*.30+X*X*7.,dH=.056-length(vec2(Z-.108,(Y-.010)*.92)),dV=min(.0145-length(vec2(X,Z-clamp(Z,-.066,.05))),(Y-.045)*2.),dE=min(dV+.0135,.034-Z),dC=Y-(.0925+.010*smoothstep(.02,.09,Z));
    vec3 base=vec3(.105,.114,.088),dk=vec3(.021,.024,.028);a=base*(.93+.14*q2.g);
    {vec2 g=(vP.zy+vec2(Y*.5,0.))/.0052;vec2 h=fract(g)-.5;float fz=smoothstep(-.100,-.090,Z)*smoothstep(-.012,-.022,Z)*smoothstep(.016,.021,Y)*smoothstep(.026,.031,X);a*=1.-.62*fz*nr*smoothstep(.24,.15,length(h))*smoothstep(1.2,.5,fwidth(g.x)+fwidth(g.y));}
    #define PN(d,c) a=mix(a,c,smoothstep(-f,f,d));a*=1.-.50*smoothstep(.0022,.0,abs(d+.0006))*nr;a=mix(a,vec3(.30,.28,.22),nr*.75*smoothstep(.0007+f,.0007,abs(d-.0030))*smoothstep(.25,.40,abs(fract((Z*.8+Y+vP.x)/.0052)-.5)))
    PN(dH,dk*1.25);PN(dT,dk);PN(dE,vec3(.046,.050,.046));
    a=mix(a,vec3(.030,.033,.037)*(.8+.4*step(.5,fract(Y*160.))*nr),smoothstep(-f,f,dV));a*=1.-.55*smoothstep(.0026,.0,abs(dV));
    {float zi=clamp(floor((Z+.060)/.0145+.5),0.,5.)*.0145-.060,e=length(vec2(X-.0212,Z-zi));e+=step(Y,.05);a=mix(a,vec3(.16,.16,.15),smoothstep(.0036+f,.0036,e));a=mix(a,vec3(.006),smoothstep(.0021+f,.0021,e));}
    a=mix(a,vec3(.033,.036,.040),smoothstep(-f,f,dC));a*=1.-.45*smoothstep(.0018,.0,abs(dC));a=mix(a,vec3(.44,.115,.030),smoothstep(-f,f,min(.0065-X,Z-.085)));/* 後跟拉帶 */a*=o;}
   else if(abs(r-.85)<.004){float ft=smoothstep(-.105,-.125,Z);a=vec3(.60,.55,.45)*(.90+.18*q2.r);a*=1.-.42*nr*smoothstep(.0011+f*.5,.0004,abs(Y+.0012))-.30*nr*ft*smoothstep(-.0030,-.0040,Y)*smoothstep(.2,.35,abs(fract((Z+vP.x*1.4)/.0046)-.5));a=mix(a,vec3(.012,.011,.010),smoothstep(f,-f,Y+.0098));}
  }else if(uDeco>.5){vec2 p=vec2(-vP.z,vP.y+${n2.toFixed(4)});float lo=uDeco>1.5?1.:smoothstep(.80,.42,p.y);bool dark=dot(a,vec3(1))<.03;if(!dark){a*=mix(vec3(1.12),vec3(.56,.70,.84),lo);
   if(uDeco<1.5&&abs(vP.x)>.009){vec2 d=p-vec2(.30,.862);float u=dot(d,vec2(-.570,-.821)),w=dot(d,vec2(.821,-.570)),f=fwidth(u)+1e-4,g=(u+w*.62-.095)/.021,b=0.;if(abs(w)<.055&&g>0.&&g<4.){float k=fract(g),e=f/.021;b=smoothstep(0.,e,k)*smoothstep(.62-g*.09,.62-g*.09-e,k);}vec2 d2=p-vec2(.285,.918);float u2=dot(d2,vec2(-.920,-.391)),w2=dot(d2,vec2(-.391,.920));b=max(b,smoothstep(.0022+f,.0022,abs(w2-.002))*smoothstep(.07,.075,u2)*smoothstep(.40,.39,u2));a=mix(a,vec3(.56,.44,.24),b*.9);}}}
  bool skin=me<-.5;if(skin){me=0.;/* 臉：座標是頭部自己的（-z 朝前，嘴在 y=.043）。毛孔、斑駁、鬍渣、法令紋 */
   float ds=distance(vW,uCam),nr=1.-smoothstep(1.1,3.4,ds),ax=abs(vP.x),y=vP.y,ft=smoothstep(-.02,-.06,vP.z);vec2 k=mix(vP.xy,vP.zy,smoothstep(.45,.75,abs(vO.x)));
   a*=.90+.20*q2.r;a=mix(a,a*vec3(1.05,.88,.82),smoothstep(.42,.72,nz(k*8.+.3).g)*.40*ft);a=mix(a,a*vec3(1.10,.78,.70),ft*(exp(-dot(vec2(ax-.040,y-.076),vec2(ax-.040,y-.076))/.00030)*.26+exp(-(vP.x*vP.x+(y-.074)*(y-.074))/.00014)*.22));
   float lip=smoothstep(.75,1.2,length(vec2(ax/.0215,(y-.0435)/.0092))),bd=smoothstep(.060,.036,y-ax*.42)*smoothstep(-.030,.004,y)*smoothstep(.022,-.018,vP.z),ms=smoothstep(.0090,.0030,abs(y-.0570))*smoothstep(.031,.017,ax)*ft;float be=max(bd,ms)*lip,st=nz(k*27.).a;
   a=mix(a,a*vec3(.56,.57,.63),be*.50);a=mix(a,vec3(.040,.030,.026),be*smoothstep(.52,.68,st)*.50*nr);
   {vec2 q0=vec2(ax,y)-vec2(.0150,.0690),dd=vec2(.0130,-.0240);float h=clamp(dot(q0,dd)/dot(dd,dd),0.,1.);a*=1.-.26*ft*smoothstep(.0045,.0,length(q0-dd*h))*(1.-h*.55);}
   vec3 t=normalize(cross(n,vec3(.1,1.,.2)));float w0=nz(k*24.).a;n=normalize(n+(t*(w0-nz((k+vec2(.0005,0.))*24.).a)+cross(n,t)*(w0-nz((k+vec2(0.,.0005))*24.).a))*.13*nr);r=.50-.10*ft*exp(-(vP.x*vP.x)/.0004)+.16*be+.10*(w0-.5);}
  if(uCloth>0.){
   if(!skin){vec3 t=normalize(cross(n,vec3(.1,1.,.2)));vec4 q3=mix(cl(vP.zy+vP.x*.3,n,t),cl(vP.xy+vP.z*.3+.37,n,t),smoothstep(.40,.75,abs(vO.z)));n=normalize(n+uCloth*3.2*q3.xyz);a*=q3.w;}}
  else {r=clamp(r+(q2.r-.5)*.18,.05,1.);}
  float mu=uMud;bool tire=uMud>.8;if(tire)mu*=.42+1.05*nz(vP.zy*1.6+.3).r;float mud=smoothstep(.50,.80,nz(vP.zy*11.+vP.xx*5.).r*.55+q2.g*.30+mu*.42-.08)*mu;/* 胎紋頂端磨乾淨，泥留在溝裡 */if(tire)mud*=mix(1.,.38,smoothstep(${(n2-.0045).toFixed(4)},${(n2-.0015).toFixed(4)},length(vP.yz)));a=mix(a,vec3(.12,.085,.05),mud*.8);r=mix(r,.95,mud);me*=1.-mud;
  /* 細管、鏈條的法線在一個像素裡轉太快，高光會碎成白點：把變化量加進粗糙度 */vec3 dx=dFdx(Ng),dy=dFdy(Ng);float va=min(.6,(dot(dx,dx)+dot(dy,dy))*.55);r=min(1.,sqrt(r*r+va));
  float dist=distance(vW,uCam);Surf s;s.alb=a;s.n=n;s.rough=r;s.metal=me;s.ao=.62+.38*smoothstep(-.9,.6,n.y+.25);s.emi=vec3(0);s.trans=vec3(0);s.shade=farShade(vW)*csm(vW+Ng*.006,Ng,dist)*smoothstep(.0,.12,dot(Ng,uSunDir));
  vec3 c=light(s,vW);if(skin){float gl=dot(Ng,uSunDir);c+=a*vec3(.26,.085,.05)/PI*uSunCol*farShade(vW)*smoothstep(-.22,.10,gl)*(1.-smoothstep(.10,.50,gl))*.13;}float rim=pow(1.-max(dot(n,v),0.),3.);c+=rim*uCloth*a*ambient(-v)*.6;if(uCloth>0.&&!skin)c=min(c,a*6.+.006*uSunCol);
  if(uClear>0.){/* 珠光：斜看時偏冷偏亮 */float fr=pow(1.-sat(dot(n,v)),2.);c+=a*ambient(n)*vec3(.25,.50,.60)*fr*(1.-mud);vec3 h=normalize(v+uSunDir);float nh=sat(dot(n,h));float F=.04+.96*pow(1.-sat(dot(n,v)),5.);c+=envSpec(reflect(-v,n),.08)*F*uClear*(1.-mud)+uSunCol*s.shade*pow(nh,900.)*6.*sat(1.-va*8.)*uClear*sat(dot(n,uSunDir));}
  c+=backRim(a,Ng,v,rimShade(vW,Ng,v,dist))*2.6;oC=vec4(aerial(glint(c),vW),1.);}`,h2=!1,g2=e=>{h2=e},_2=`in vec3 vW,vN,vC,vP;in vec2 vM;uniform float uExposure;void main(){vec3 n=normalize(vN),v=normalize(uCam-vW);float f=pow(1.-abs(dot(n,v)),2.2);float d=distance(vW,uCam),h=vW.y-groundH(vW.xz);/* 只剩一層：身體是薄薄的光，輪廓亮，往地面化開 */oC=vec4(mix(vec3(.30,.66,1.),vec3(.80,.95,1.),f)*mix(1.,.40,uNight)*(.42+1.25*f)/uExposure,(.32+.58*f)*smoothstep(1.2,3.5,d)*mix(.25,1.,smoothstep(.05,.75,h)));}`;function v2({mud:e=0,cloth:t=0,clear:n=0,deco:r=0,side:i=0}={}){let a=e=>`in vec3 color;in vec2 aM;out vec3 vW,vN,vC,vP,vO;out vec2 vM;void main(){vec3 p=position,n=normal;vP=p;vO=n;
   #ifdef USE_INSTANCING
   p=(instanceMatrix*vec4(p,1.)).xyz;n=mat3(instanceMatrix)*n;
   #endif
   vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*n;vC=color;vM=aM;gl_Position=projectionMatrix*viewMatrix*w;}`,o={uMud:{value:e},uCloth:{value:t},uClear:{value:n},uDeco:{value:r}},s=iv({vs:a(),fs:h2?_2:m2,uniforms:o,side:i,...h2?{transparent:!0,depthWrite:!1}:{}});return s.shadowMat=iv({vs:a(),fs:`void main(){oC=vec4(0);}`,uniforms:o,side:2}),s}var y2=new Float64Array(1),b2=new Int32Array(y2.buffer);function x2(e,t=1e-4){t=Math.max(t,2**-52);let n=e.getIndex(),r=Object.values(e.attributes),i=0;for(let e of r)i+=e.itemSize;let a=r.length>0?r[0].count:0,o=n?n.count:a,s=t*.5,c=10**Math.log10(1/t),l=s*c,u=new Float64Array(a*i),d=0;for(let e of r){let t=e.itemSize;for(let n=0;n<a;n++)for(let r=0;r<t;r++){let t=Math.trunc(e.getComponent(n,r)*c+l)+0;u[n*i+d+r]=t===t?t:.5}d+=t}let f=1;for(;f<a*2;)f<<=1;let p=f-1,m=new Uint32Array(f).fill(0xffffffff),h=new Uint32Array(a).fill(0xffffffff),g=new Uint32Array(a),_=new Uint32Array(o),v=0;for(let e=0;e<o;e++){let t=n?n.getX(e):e,r=h[t];if(r===0xffffffff){let e=t*i,n=-0x7ee3623b;for(let t=0;t<i;t++)y2[0]=u[e+t],n^=b2[0]^b2[1],n=Math.imul(n,0x9e3779b1),n^=n>>>16;n=Math.imul(n,0x85ebca6b),n^=n>>>13,n=Math.imul(n,0xc2b2ae35),n^=n>>>16;let a=n&p;for(;;){let n=m[a];if(n===0xffffffff){g[v]=t,r=v++,m[a]=t;break}let o=n*i,s=!0;for(let t=0;t<i;t++)if(u[o+t]!==u[e+t]){s=!1;break}if(s){r=h[n];break}a=a+1&p}h[t]=r}_[e]=r}let y=g.subarray(0,v),b=new Map,x=e.clone();for(let t in e.attributes)x.setAttribute(t,S2(e.attributes[t],y,b));for(let t in e.morphAttributes)x.morphAttributes[t]=e.morphAttributes[t].map(e=>S2(e,y,b));return x.setIndex(v>65535?new Ea(_.buffer,1):new Ta(_,1)),x}function S2(e,t,n=new Map){let r=e.isInterleavedBufferAttribute,i=r?e.data:e,a=r?i.stride:e.itemSize,o=r?n.get(i):void 0;if(o===void 0){let s=new i.array.constructor(t.length*a);for(let e=0;e<t.length;e++)for(let n=0;n<a;n++)s[e*a+n]=i.array[t[e]*a+n];(o=r?new i.constructor(s,a,i.meshPerAttribute):new e.constructor(s,e.itemSize,e.normalized,e.meshPerAttribute)).setUsage(i.usage),r&&n.set(i,o)}let s=r?new e.constructor(o,e.itemSize,e.offset,e.normalized):o;return s.name=e.name,r||(s.gpuType=e.gpuType),s}var C2=(e,t,n)=>new V(e,t,n);function w2(e,t,n,r){let i=p0(r),a=e.attributes.position.array,o=a.length/12,s=[...Array(o).keys()];for(let e=o-1;e>0;e--){let t=i()*(e+1)|0;[s[e],s[t]]=[s[t],s[e]]}let c=Math.max(1,Math.round(o*t)),l=new mo,u=new Float32Array(c*12),d=new Float32Array(c*12),f=new Float32Array(c*16),p=[];for(let t=0;t<c;t++){let r=s[t];for(let i=0;i<3;i++){let o=(a[r*12+i]+a[r*12+3+i]+a[r*12+6+i]+a[r*12+9+i])/4;for(let s=0;s<4;s++)u[t*12+s*3+i]=o+(a[r*12+s*3+i]-o)*n,d[t*12+s*3+i]=e.attributes.normal.array[r*12+s*3+i]}for(let n=0;n<16;n++)f[t*16+n]=e.attributes.aU.array[r*16+n];let i=t*4;p.push(i,i+1,i+2,i+1,i+3,i+2)}return l.setAttribute(`position`,new wa(u,3)),l.setAttribute(`normal`,new wa(d,3)),l.setAttribute(`aU`,new wa(f,4)),l.setIndex(p),l}var T2=()=>({p:[],n:[],t:[],i:[]}),E2=e=>{let t=new mo;return t.setAttribute(`position`,new U(e.p,3)),t.setAttribute(`normal`,new U(e.n,3)),t.setAttribute(`aT`,new U(e.t,3)),t.setIndex(e.i),t};function e4(e,t,n,r,i,a){let o=new ol(t),s=(t.length-1)*a,c=o.getLength(),l=t[1].x*90,u=null,d=e.p.length/3;C2(0,0,0);for(let t=0;t<=s;t++){let a=t/s,d=o.getPoint(a),f=o.getTangent(a).normalize();u??=Math.abs(f.y)>.9?C2(1,0,0):C2(0,1,0),u=u.clone().addScaledVector(f,-u.dot(f)).normalize();let p=f.clone().cross(u),m=a*c,h=n*q(1,.62,a)*(t===s?.45:1);r&&(h*=1+.55*Math.exp(-m/(n*3.2)));let g=r?0:Math.exp(-Math.max(0,m-.15)/.38);for(let t=0;t<=i;t++){let a=t/i*Math.PI*2,o=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(p,Math.sin(a)),s=h*(1+(r?0:.05*Math.sin(a*3+m*1.7+l)+.035*Math.sin(a*5-m*2.6))+g*(.42+.3*Math.cos(a*5+l)+.12*Math.cos(a*3+1))),c=d.clone().addScaledVector(o,s),_=o.clone().addScaledVector(f,r?0:g*.7).normalize();e.p.push(c.x,c.y,c.z),e.n.push(_.x,_.y,_.z),e.t.push(t/i,m,n)}}for(let t=0;t<s;t++)for(let n=0;n<i;n++){let r=d+t*(i+1)+n,a=r+i+1;e.i.push(r,r+1,a,r+1,a+1,a)}}function t4(e,t,n=1,r=!1){let i=t===`bush`,a=p0(e),o=T2(),s=T2(),c={p:[],n:[],u:[],i:[]},l=[],u=(e,n,i,c,d)=>{let f=d<2?5:3,p=e.clone(),m=n.clone(),h=[p.clone()];for(let e=0;e<f;e++)m.add(C2(a()-.5,(a()-.5)*.6+(d?.1:.05),a()-.5).multiplyScalar(.28)).normalize(),p=p.clone().addScaledVector(m,i/f),h.push(p.clone()),d>=2&&!(r&&v0(p.x*.85+7,p.z*.85+p.y*1.1,77)<-.16)&&l.push([p.clone(),d]);if(e4(o,h,c,d,d===0?18:d===1?10:5,d<2?3:1),d<2&&e4(s,h,c,d,5,1),d>=3)return;let g=d===0?r?9:t?5:7:r&&d===1?5:4;for(let e=0;e<g;e++){let t=d===0?q(.42,1,(e+.6)/g):q(.35,1,(e+.5)/g),n=h[Math.min(f,Math.round(t*f))],o=e*2.4+a(),s=d===0?q(r?1.42:1.15,r?.55:.45,t):.8,l=r&&d===0?1.42*(1+.3*Math.cos(o-.9))*q(1.12,.86,t):1,p=C2(Math.cos(o),0,Math.sin(o)),_=m.clone().multiplyScalar(Math.cos(s)).addScaledVector(p,Math.sin(s)).normalize();u(n,_,i*q(.72,.52,t)*(.8+.4*a())*l,c*(r&&!d?.56:.5),d+1)}};if(i)for(let e=0;e<8;e++){let t=e*2.4+a(),n=e?.28+.62*a():.1;u(C2(Math.cos(t)*.1,-.1,Math.sin(t)*.1),C2(Math.cos(t)*Math.sin(n),Math.cos(n),Math.sin(t)*Math.sin(n)),1.02-.22*n+.2*a(),.026,1)}else u(C2(0,-.2,0),C2(0,1,0),t?3.6:3.1,r?.27:t?.15:.21,0);let d=C2(0,0,0);l.forEach(e=>d.add(e[0])),d.multiplyScalar(1/l.length);let f=0;l.forEach(e=>f=Math.max(f,e[0].distanceTo(d)));for(let[e]of l)for(let t=0;t<(i?20:Math.round(11*n**2));t++){let t=e.clone().add(C2(a()-.5,(a()-.5)*(r?.62:1),a()-.5).multiplyScalar(i?.34:r?1.12:1)),o=(.15+.12*a())/n*(i?.44:1),s=C2(a()-.5,a()-.2,a()-.5).normalize(),l=s.clone().cross(C2(0,1,.1)).normalize(),u=l.clone().cross(s),p=a()*6.28,m=l.clone().multiplyScalar(Math.cos(p)).addScaledVector(u,Math.sin(p)).multiplyScalar(o),h=l.clone().multiplyScalar(-Math.sin(p)).addScaledVector(u,Math.cos(p)).multiplyScalar(o),g=t.clone().sub(d).normalize().multiplyScalar(.75).addScaledVector(s,.4).add(C2(0,.2,0)).normalize(),_=.35+.65*K(t.distanceTo(d)/f),v=c.p.length/3,y=a();for(let[e,n]of[[-1,-1],[1,-1],[-1,1],[1,1]]){let r=t.clone().addScaledVector(m,e).addScaledVector(h,n);c.p.push(r.x,r.y,r.z),c.n.push(g.x,g.y,g.z),c.u.push(e,n,_,y)}c.i.push(v,v+1,v+2,v+1,v+3,v+2)}let p=new mo;return p.setAttribute(`position`,new U(c.p,3)),p.setAttribute(`normal`,new U(c.n,3)),p.setAttribute(`aU`,new U(c.u,4)),p.setIndex(c.i),{bark:E2(o),bark2:E2(s),leaf:p}}var n4=`vec3 sway(vec3 w,float h,float ph){float g=gust(w.xz);w.xz+=uWind.xy*uWind.z*(g*.03+.012*sin(uTime*1.3+ph))*h*.6;w+=vec3(sin(uTime*5.+w.x*3.+ph),sin(uTime*4.3+w.z*4.),cos(uTime*4.7+w.y*3.))*.010*g*min(h,4.);return w;}`,r4=e=>`in vec4 aU;${n4}out vec3 vW,vN;out vec4 vU;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);float ph=instanceMatrix[3].x;w.xyz=sway(w.xyz,position.y,ph);vW=w.xyz;vN=mat3(instanceMatrix)*normal;vU=aU;gl_Position=projectionMatrix*viewMatrix*w;}`,i4=`vec4 lf;float hh(float n){return fract(sin(n*127.1)*43758.5453);}
float one(vec2 p,float L,float W,float id,inout float best){float t=p.x/L,u=clamp(t,0.,1.);float w=W*pow(u,.55)*(1.-u*u*.96)*1.55;p.y+=.10*L*sin(u*3.1)*(id-.5);float d=max(abs(p.y)-w,max(-p.x,p.x-L));if(d<best){best=d;lf=vec4(p.y/max(w,1e-3),u,id,0.);}return d;}
float cut(vec2 q,float sd){q.x+=.11*sin(q.y*2.1+sd*21.)-.05;float best=1e3;lf=vec4(0);float sg=q.x<0.?-1.:1.;vec2 p=vec2(abs(q.x),q.y);const float S=.31;float o=(sg*.25+sd)*S,k0=floor((p.y-o)/S);
for(int i=-2;i<=0;i++){float k=k0+float(i),y0=k*S+o;if(y0<-.96||y0>.62)continue;float id=hh(k*3.7+sg*11.+sd*57.);if(id<.10)continue;float a=.62+.55*(id-.5)-.25*y0,L=(.60+.24*hh(id*91.))*(1.-.30*abs(y0+.15));vec2 e=vec2(cos(a),sin(a)),r=p-vec2(.015,y0);one(vec2(dot(r,e),dot(r,vec2(-e.y,e.x))),L,.135,id,best);}
one(vec2(q.y-.50,q.x),.46,.10,hh(sd*77.),best);float st=max(abs(q.x)-.012,max(-q.y-.98,q.y-.55));if(st<best){best=st;lf=vec4(0.,0.,.5,1.);}return best;}`,a4=class{constructor(e){Object.assign(this,e),this.nd=[],this.fd=[],this.id=this.list.map((e,t)=>t),this.ds=new Float32Array(this.list.length),this.visible=!0}put(e,t){for(let n of e)t.forEach((e,t)=>n.setMatrixAt(t,this.mats[e])),n.count=t.length,n.visible=t.length>0,n.instanceMatrix.clearUpdateRanges(),n.instanceMatrix.addUpdateRange(0,t.length*16),n.instanceMatrix.needsUpdate=!0}update(e,t,n,r,i){let{list:a,ds:o,id:s}=this,c=this.main.map(()=>[]);a.forEach((t,n)=>{o[n]=Math.hypot(t[0]-e.x,t[1]-e.z)});for(let i of s){let s=a[i],l=o[i],u=this.level(s,l,r);if(u<0)continue;let d=this.rad*s[2];l>d*1.5+8&&n<3&&Math.acos(Math.max(-1,Math.min(1,((s[0]-e.x)*t.x+(s[1]-e.z)*t.z)/l)))>n+Math.asin(Math.min(1,d/l))||c[u].push(i)}if(c.forEach((e,t)=>this.put(this.main[t],e)),!i)return;s.sort((e,t)=>o[e]-o[t]);let l=[],u=[];for(let e of s){let t=a[e],n=this.level(t,o[e],r);n<0||!this.casts(t,o[e],n)||(n===0?l:u).push(e)}this.put(this.near,l),this.put(this.nearFar,l),this.put(this.far,u),this.nd=l.map(e=>o[e]),this.fd=u.map(e=>o[e])}onShadow(e,t,n){let r=Math.max(.05,Y.uSunDir.value.y),i=n*(e?1.2:1.7)+8+Math.min(this.tall*Math.sqrt(1-r*r)/r,60+n*2),a=e=>{let t=0,n=e.length;for(;t<n;){let r=t+n>>1;e[r]<i?t=r+1:n=r}return t},o=a(this.nd),s=a(this.fd),c=(e,t)=>{for(let n of e)n.count=t,n.visible=t>0};c(this.near,e<2?o:0),c(this.nearFar,e<2?0:o),c(this.far,s)}},o4=(e,t,n,r,i=0)=>{let a=new tc(e,t,n);return a.frustumCulled=!1,a.renderOrder=i,a.count=0,a.visible=!1,r.add(a),a},s4=class{constructor(e,t){this.group=new ci,this.data=e,this.P=t,this.batches=[];let n=e=>{let n=new a4(e);this.batches.push(n),t.casters.push(n)},r=e.world.trees,i=new si,a=t.shScene,o={vs:`${n4}in vec3 aT;out vec3 vW,vN,vP,vT;void main(){vT=aT;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);w.xyz=sway(w.xyz,max(position.y-1.,0.),instanceMatrix[3].x);vP=position;vW=w.xyz;vN=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,fs:`in vec3 vW,vN,vP,vT;void main(){/* 樹皮：繞著枝幹取整數次重複才沒有接縫；直向裂溝把表面分成長條厚片 */
float N=max(1.,floor(vT.z*6.283/.62+.5));vec2 b=vec2(vT.x*N,vT.y/.62);vec4 w=nz(b*vec2(1.,.6)+vT.z*7.);vec2 c=b+vec2(w.r-.5,w.g-.5)*vec2(.16,.10);float px=max(fwidth(b.y),length(dFdx(vW))/.8);
float h1=nz(c*vec2(1.,.24)+.37).r,h2=nz(c*vec2(2.,.55)+.11).g,h3=nz(b*vec2(3.,2.)).r,h4=nz(c*vec2(4.,1.15)+.53).r;float near=smoothstep(.05,.006,px);float f1=smoothstep(.0,.075,abs(h1-.5)),f2=smoothstep(.0,.10,abs(h2-.5));float H=f1*.50+f2*.24+smoothstep(.0,.14,abs(h4-.5))*.20+h3*.24;H=mix(.80,H,mix(.45,1.,near));
vec3 g=normalize(vN),sx=dFdx(vW),sy=dFdy(vW),r1=cross(sy,g),r2=cross(g,sx);float de=dot(sx,r1);vec3 gr=sign(de)*(dFdx(H)*r1+dFdy(H)*r2);vec3 n=normalize(abs(de)*g-.028*near*gr);
Surf s;vec4 r=nz(vP.xy*.31+vP.z*.23);s.alb=mix(vec3(.036,.029,.022),vec3(.170,.147,.113),smoothstep(.15,1.15,H))*(.72+.56*r.g);s.alb=mix(s.alb,vec3(.25,.26,.20),smoothstep(.60,.70,nz(b*vec2(1.,.9)+.7).g+.10*h3-.05)*f1*.42);s.alb=mix(s.alb,vec3(.075,.095,.034),smoothstep(.48,.66,r.r+.18*(h3-.5))*smoothstep(1.7,.1,vP.y)*.75);s.n=n;s.rough=.95;s.metal=0.;s.ao=mix(.42,.92,smoothstep(.2,1.,H));s.trans=vec3(0);s.emi=vec3(0);float d=distance(vW,uCam);s.shade=farShade(vW)*csm(vW,g,d);oC=vec4(aerial(light(s,vW),vW),1.);}`},s=`${i4}in vec3 vW,vN;in vec4 vU;void main(){float d=distance(vW,uCam);float c=cut(vU.xy,vU.w);float px=fwidth(vU.x)+fwidth(vU.y);float cov=clamp(.5-(c-min(px*.30,.09))/(px*.45+1e-4),0.,1.);if(cov<.1)discard;float near=smoothstep(.16,.03,px);
vec3 v=normalize(uCam-vW),r=vec3(hh(lf.z*13.1+vU.w*7.),hh(lf.z*29.7+vU.w*3.),hh(lf.z*51.3+vU.w))-.5;vec3 n=normalize(normalize(vN)+r*mix(.25,.80,near)+lf.x*r.zxy*.55*near);
vec3 a=mix(vec3(.046,.078,.018),vec3(.108,.128,.030),clamp(vU.w*.55+lf.z*.45,0.,1.))*(.75+.5*nz(vW.xz/5.).r);float vein=1.-smoothstep(.03,.13,abs(lf.x)),rib=smoothstep(.55,.95,abs(fract((lf.y*7.)-abs(lf.x)*1.6)*2.-1.));a*=1.+near*(vein*.55-rib*.16-.18*lf.x*lf.x);a=mix(a,vec3(.085,.062,.038),lf.w*smoothstep(.22,.07,px));/* 小枝只在近看時分得出來 */
Surf s;s.alb=a;s.n=n;s.rough=.92;s.metal=0.;s.ao=mix(.30,1.15,vU.z*vU.z);s.trans=a*vec3(1.5,1.6,.5)*1.1*(1.-lf.w)*(1.-near*vein*.4);s.emi=vec3(0);/* 陰影圖一張卡片不是全亮就是全暗；摻一半樹冠整體的明暗，才會成團 */vec3 cn=normalize(vN);float fs=farShade(vW);s.shade=fs*mix(csm(vW+cn*.25,cn,d),smoothstep(-.85,.95,dot(cn,uSunDir))*vU.z,.5)*mix(.55,1.,vU.z);vec3 c3=light(s,vW);/* 逆光時菲涅耳會把整片葉子刷白，扣回八成 */{vec3 h=normalize(uSunDir+v);float nl=max(dot(n,uSunDir),0.),nv=max(dot(n,v),.02),nh=sat(dot(n,h)),D=.7164/(PI*sq(nh*nh*-.2836+1.)),G=1./((nl*.577+.423)*(nv*.577+.423)*4.);c3-=.8*D*G*(.04+.96*pow(1.-sat(dot(v,h)),5.))*nl*uSunCol*s.shade;}oC=vec4(aerial(max(c3,0.),vW),cov);}`,c=iv(o),l=iv({vs:r4(),fs:s,side:2}),u=iv({vs:o.vs,fs:`void main(){oC=vec4(0);}`}),d=iv({vs:r4(),fs:`${i4}in vec4 vU;void main(){if(cut(vU.xy,vU.w)>0.)discard;oC=vec4(0);}`,side:2});l.alphaToCoverage=!0;for(let t=0;t<5;t++){let o=r.filter((e,n)=>n===0?t===0:1+Math.floor(e[4]*4)===t||e[4]>=1&&t===4);if(!o.length)continue;let s=t4(500+t*13,+(t>2),2,!t),f=o.length,p=w2(s.leaf,t?.2:.28,t?2.05:1.75,t),m=w2(s.leaf,t?.034:.07,t?4.4:3.1,t+9),h=o.map(t=>(i.position.set(t[0],e.height(t[0],t[1])-.05,t[1]),i.rotation.set(0,t[4]*40,0),i.scale.setScalar(t[2]*1.12),i.updateMatrix(),i.matrix.clone())),g=this.group;n({list:o,mats:h,rad:6,tall:11,level:(e,t,n)=>t<55*e[2]*n?0:t<230*e[2]*n?1:2,casts:(e,t,n)=>n<2,main:[[o4(s.bark,c,f,g,5),o4(s.leaf,l,f,g,6)],[o4(s.bark,c,f,g,5),o4(p,l,f,g,6)],[o4(s.bark2,c,f,g,5),o4(m,l,f,g,6)]],near:[o4(s.bark,u,f,a),o4(p,d,f,a)],nearFar:[o4(s.bark2,u,f,a),o4(m,d,f,a)],far:[o4(s.bark2,u,f,a),o4(m,d,f,a)]})}{let t=iv({uniforms:{uPush:{value:new er}},vs:r4().replace(`out vec4 vU;`,`out vec4 vU;flat out vec2 vI;flat out float vK;`).replace(`void main(){`,`uniform vec4 uPush;void main(){`).replace(`vW=w.xyz;`,`{/* 車子經過時枝葉往兩旁撥開並抖動 */vec2 e=w.xz-uPush.xy;float k=exp(-dot(e,e)*.9)*uPush.w;w.xz+=normalize(e+1e-3)*k*.55;w.xyz+=sin(uTime*31.+w.zxy*9.)*.035*k;}vW=w.xyz;`).replace(`vU=aU;`,`vU=vec4(aU.xyz,fract(aU.w));vK=2.+2.*floor(aU.w);vI=instanceMatrix[3].xz;/* 開不開花、葉色深淺以整叢為單位，用世界座標會把一叢切成兩半 */`),fs:`flat in vec2 vI;flat in float vK;uniform vec4 uPush;`+s.replace(`float c=cut(vU.xy,vU.w);float px=fwidth(vU.x)+fwidth(vU.y);`,`/* 灌叢的葉子比樹葉小：一張卡片分成 vK×vK 格，每格一截小枝，方向各轉一點 */vec2 g2=(vU.xy*.5+.5)*vK,gi=floor(g2);float gs=fract(vU.w+dot(gi,vec2(.377,.713))),ga=gs*6.283;vec2 gq=(fract(g2)*2.-1.)*1.12;gq=mat2(cos(ga),sin(ga),-sin(ga),cos(ga))*gq;float c=max(cut(gq,gs),length(vU.xy)-.98-.12*gs);float px=(fwidth(vU.x)+fwidth(vU.y))*vK*.56;`).replace(`if(cov<.1)discard;`,`/* 葉子小於一個像素時每層都半遮、遮的又是同一批取樣點，疊再多層還是透的：改成整截小枝實心 */cov=mix(cov,step(length(vU.xy),.92),smoothstep(.30,.75,px));if(cov<.1)discard;`).replace(`Surf s;s.alb=a;`,`a*=mix(1.,.55+.90*hh(lf.z*17.3+gs*5.1),near*.85+.15);if(!gl_FrontFacing)a=mix(a,vec3(.105,.125,.070),.32);/* 枝葉成團：團與團之間凹下去、比較暗，輪廓也有缺口，不是一顆修剪過的球 */float cl=nz(vec2(vW.x+vW.y*.55,vW.z-vW.y*.45)/2.3+vI*.013).r*.6+nz(vec2(vW.x-vW.y*.5,vW.z+vW.y*.6)/1.1).g*.4;cl=smoothstep(.36,.60,cl);if(cl<.45&&fract(vU.w*5.71)<.62-cl)discard;a*=mix(.42,1.28,cl);float bz=nz(vI/47.+.2).g+.10*(fract(vI.x*3.7+vI.y*5.3)-.5);a*=mix(vec3(.80,.92,.95),vec3(1.12,1.0,.80),smoothstep(.40,.60,nz(vI/31.).r+.16*(fract(vI.x*7.1+vI.y*2.9)-.5)));/* 白花：葉面上不規則的小碎斑，遠了貼圖自己會化成平均值。排成格點會像沖孔板 */float bn=nz(vU.xy*.105+vU.w*7.3).a*.62+nz(vU.xy*.21+vU.w*3.1).a*.38,bd=smoothstep(.47,.58,bn);a*=.66+.62*fract(vU.w*11.3);float blm=smoothstep(.54,.60,bz)*smoothstep(.40,.58,nz(vW.xz/1.7+vW.y*.45).b*.65+fract(vU.w*7.)*.36)*bd*.9;a=mix(a,vec3(.78,.75,.68)/(1.+.14*(uAmbK-1.)),blm);/* 藍調時刻環境光加倍，白花不跟著變成一團霜 */lf.w*=1.-blm;/* 鏡頭鑽進去時淡出 */cov*=smoothstep(.9,2.3,d);{/* 鏡頭到車手之間讓出一個洞，穿過去時才看得到自己 */vec3 R=vec3(uPush.x,uPush.z,uPush.y)-uCam,q=vW-uCam;float t=dot(q,R)/max(dot(R,R),.01);cov*=max(smoothstep(.45,1.25,length(q-R*t)),smoothstep(.88,1.05,t));}if(cov<.1)discard;Surf s;s.alb=a;`),side:2});t.alphaToCoverage=!0,this.push=t.uniforms.uPush.value;let r=iv({uniforms:{uPush:t.uniforms.uPush},vs:o.vs,fs:`uniform vec4 uPush;`+o.fs.replace(`Surf s;`,`if(distance(vW,uCam)<1.2)discard;{vec3 R=vec3(uPush.x,uPush.z,uPush.y)-uCam,q=vW-uCam;float t=dot(q,R)/max(dot(R,R),.01);if(t<.96&&length(q-R*t)<.8)discard;}Surf s;`)});for(let o=0;o<3;o++){let s=e.shrubs.filter(e=>Math.floor(e[4]*2.999)===o),c=s.length;if(!c)continue;let l=t4(900+o*7,`bush`),u=w2(l.leaf,.17,2.2,o),f=w2(l.leaf,.022,5.4,o+5),p=this.group;{let e=u.attributes.aU;for(let t=0;t<e.count;t++)e.setW(t,Math.min(e.getW(t),.999)+1)}n({list:s,mats:s.map(t=>(i.position.set(t[0],e.height(t[0],t[1])-.03,t[1]),i.rotation.set(0,t[3],0),i.scale.set(t[2]*1.5,t[2]*(1.55+.3*Math.sin(t[3]*3)),t[2]*1.5),i.updateMatrix(),i.matrix.clone())),rad:2.4,tall:3,level:(e,t,n)=>t<28*e[2]*n?0:t<120*e[2]*n?1:t<2e3?2:-1,casts:(e,t)=>t<420,main:[[o4(l.bark,r,c,p,5),o4(l.leaf,t,c,p,6)],[o4(l.bark2,r,c,p,5),o4(u,t,c,p,6)],[o4(f,t,c,p,6)]],near:[o4(u,d,c,a)],nearFar:[o4(f,d,c,a)],far:[o4(f,d,c,a)]})}}let f=e.world.rocks.filter(e=>e[2]<=.6),p=e.world.rocks.filter(e=>e[2]>.6),m=`out vec3 vW,vN;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,h=iv({vs:m,fs:`in vec3 vW,vN;void main(){vec3 N=normalize(vN);vec4 a=nz(vW.xz/2.7+vW.y*.21),b=nz(vW.xy/1.1+vW.z*.3),c=nz(vW.zy/.37);vec3 n=normalize(N+vec3(a.r-.5,b.r-.5,c.r-.5)*.75);Surf s;s.alb=mix(vec3(.17,.165,.155),vec3(.34,.325,.295),b.r)*(.65+.7*c.g);float li=smoothstep(.56,.62,b.g+(c.r-.5)*.3);s.alb=mix(s.alb,vec3(.36,.36,.22),li*.55);s.alb=mix(s.alb,vec3(.075,.10,.03),smoothstep(.45,.8,N.y+(a.g-.5)*.8)*smoothstep(.45,.6,a.r)*.8);s.n=n;s.rough=.92;s.metal=0.;s.trans=vec3(0);s.emi=vec3(0);float g=groundH(vW.xz);s.ao=.35+.65*smoothstep(-.05,.5,vW.y-g);float d=distance(vW,uCam);s.shade=farShade(vW)*csm(vW,N,d);oC=vec4(aerial(light(s,vW),vW),1.);}`}),g=iv({vs:m,fs:`void main(){oC=vec4(0);}`});for(let t=0;t<4;t++){let r=f.filter(e=>Math.floor(e[4]*3.999)===t),o=C2(0,0,0),s=[],c=p0(70+t);for(let e=0;e<9;e++)s.push([C2(c()-.5,c()-.5,c()-.5).normalize(),.62+c()*.3]);let[l,u]=[5,2].map(e=>{let n=new Eu(1,e);e<5&&(n.deleteAttribute(`uv`),n.deleteAttribute(`normal`),n=x2(n,1e-4));let r=n.attributes.position;for(let e=0;e<r.count;e++){o.fromBufferAttribute(r,e).normalize();let n=1;for(let[e,t]of s){let r=o.dot(e);r>.01&&(n=Math.min(n,q(t/r,n,.12)))}n*=1+.07*v0(o.x*3+t,o.y*3+o.z*2,5)+.03*v0(o.x*9,o.z*9+o.y*5,6),r.setXYZ(e,o.x*n,o.y*n*.72,o.z*n*.86)}return n.computeVertexNormals(),n}),d=r.length;n({list:r,mats:r.map(t=>{let n=e.normal(t[0],t[1]);return i.position.set(t[0],e.height(t[0],t[1])+t[2]*.12,t[1]),i.quaternion.setFromUnitVectors(C2(0,1,0),C2(n.x,n.y,n.z)),i.rotateY(t[3]*6.28),i.scale.set(t[2],t[2]*(.8+.5*t[4]),t[2]),i.updateMatrix(),i.matrix.clone()}),rad:1,tall:.8,level:(e,t,n)=>t<(10+60*e[2])*n?0:t<850*e[2]*n?1:-1,casts:(e,t)=>t<420*e[2],main:[[o4(l,h,d,this.group,4)],[o4(u,h,d,this.group,4)]],near:[o4(l,g,d,a)],nearFar:[o4(u,g,d,a)],far:[o4(u,g,d,a)]})}{let t=(e,t)=>{let n=new Eu(1,t);n.deleteAttribute(`uv`),n.deleteAttribute(`normal`),n=x2(n,1e-4);let r=n.attributes.position,i=C2(0,0,0),a=p0(910+e),o=[];for(let e=0;e<22;e++)o.push([C2(a()-.5,(a()-.5)*.8,a()-.5).normalize(),.62+a()*.3]);for(let t=0;t<r.count;t++){i.fromBufferAttribute(r,t).normalize();let n=1;for(let[e,t]of o){let r=i.dot(e);r>.01&&(n=Math.min(n,q(t/r,n,.025)))}let a=(i.y*n+v0(i.x*2.1+e*5,i.z*2.1,41)*.16)*4.6+e,s=a-Math.floor(a),c=Math.exp(-((s-.5)**2)*190)*(.62+.6*v0(i.x*1.7,i.z*1.7+e,43));n*=1-.085*Math.max(0,c)+.03*v0(i.x*2.7+e,i.y*2.7+i.z*2.2,44)+Math.floor(a)%2*.012+.022*v0(i.x*8+i.y*3,i.z*8+e,45)+.01*v0(i.x*21+i.y*9,i.z*21-i.y*7,46),r.setXYZ(t,i.x*n,i.y*n*.86,i.z*n*.9)}return n.computeVertexNormals(),n},r=iv({vs:m,fs:`in vec3 vW,vN;vec4 TQ(vec3 p,vec3 w,float s,float o){return nz(p.zy/s+o)*w.x+nz(p.xz/s+o)*w.y+nz(p.xy/s+o)*w.z;}
float HB(vec3 p,vec3 w,vec2 k){return TQ(p,w,6.2,.3).b*.50+TQ(p,w,5.3,.1).a*.20+TQ(p,w,1.7,.4).a*.075*k.x+TQ(p,w,.55,.7).a*.022*k.y;}
void main(){vec3 N=normalize(vN);float d=distance(vW,uCam);vec3 w=abs(N);w*=w;w/=w.x+w.y+w.z;
#define TP(s,o) TQ(vW,w,s,o)
vec4 a=TP(5.3,.1),b=TP(1.7,.4),c=TP(.55,.7),e=TP(.17,.2);float nr=smoothstep(26.,5.,d);/* 節理：長而直的裂縫（取糊化後的等高線，才不會變成亂線） */float cr=max(smoothstep(.011,.002,abs(nzL(vec2((vW.x+vW.z*.7)/37.,(vW.y+a.r*.4)/10.5),4.).r-.5))*smoothstep(.36,.56,a.g),.8*smoothstep(.010,.002,abs(nzL(vec2((vW.x-vW.z)/17.,vW.y/46.)+.37,4.).g-.5))*smoothstep(.62,.46,a.g))*smoothstep(90.,20.,d);
/* 凹凸由高度場算法線：剝落的塊面、砂粒 */float H=TP(6.2,.3).b*.50+a.a*.34+b.a*.26*smoothstep(40.,14.,d)+c.a*.13*nr-cr*.55;/* 用切面上的兩個鄰點求坡度；拿 dFdx 求會是 2×2 一格的馬賽克 */vec3 T=normalize(cross(N,abs(N.y)<.9?vec3(0,1,0):vec3(1,0,0))),B=cross(N,T);vec2 hk=vec2(smoothstep(40.,14.,d),nr);float ep=max(.012,d*.0018),h0=HB(vW,w,hk);vec2 sl=vec2(HB(vW+T*ep,w,hk)-h0,HB(vW+B*ep,w,hk)-h0)/ep;vec3 n=normalize(N-.15*smoothstep(120.,25.,d)*(sl.x*T+sl.y*B)+vec3(a.r-.5,b.r-.5,b.g-.5)*.26);
Surf s;s.alb=mix(vec3(.185,.175,.165),vec3(.40,.375,.335),smoothstep(.3,.72,a.g*.5+b.r*.5))*(.62+.36*c.g+.20*b.a+.22*e.r*nr)*mix(1.,.72+.56*TP(.42,.9).a,smoothstep(16.,4.,d))*(.80+.40*smoothstep(.25,.75,H+.12));/* 雨水沿面流下的暗痕、層理縫 */s.alb*=1.-.42*smoothstep(.52,.72,nz(vec2((vW.x+vW.z)/1.3,vW.y/9.)).g)*w.y*0.-.38*smoothstep(.55,.72,nz(vec2((vW.x-vW.z)/1.1,vW.y/11.)).g)*(1.-w.y);s.alb*=1.-.55*cr;
float li=smoothstep(.57,.63,c.r*.45+b.g*.55);s.alb=mix(s.alb,vec3(.42,.43,.30),li*.62);s.alb=mix(s.alb,vec3(.50,.30,.10),smoothstep(.66,.70,b.b*.6+e.g*.4)*.6);float mo=smoothstep(.40,.85,N.y+(b.g-.5)*1.1)*smoothstep(.40,.58,a.r+(c.r-.5)*.4);s.alb=mix(s.alb,mix(vec3(.050,.075,.020),vec3(.11,.125,.040),c.g),mo*.88);
s.n=n;s.rough=.93;s.metal=0.;s.trans=vec3(0);s.emi=vec3(0);float g=groundH(vW.xz),h=vW.y-g;s.alb=mix(s.alb*vec3(.55,.52,.45),s.alb,smoothstep(-.05,.45,h+(b.r-.5)*.4));s.ao=mix(.30,1.,smoothstep(-.1,1.1,h))*(.72+.28*smoothstep(-.6,.3,N.y))*(1.-.35*cr);s.shade=farShade(vW)*csm(vW+N*(.10+d*.0025),N,d)*smoothstep(-.02,.22,dot(N,uSunDir));vec3 q=light(s,vW)+backRim(s.alb,n,normalize(uCam-vW),s.shade)*.4;oC=vec4(aerial(q,vW),1.);}`});for(let o=0;o<4;o++){let s=p.filter(e=>Math.floor(e[4]*3.999)===o);if(!s.length)continue;let c=[t(o,34),t(o,11)],l=s.map(t=>{let n=e.normal(t[0],t[1]);return i.position.set(t[0],e.height(t[0],t[1])+t[2]*(t[2]>1.5?.24:.06),t[1]),i.quaternion.setFromUnitVectors(C2(0,1,0),C2(n.x*.5,1,n.z*.5).normalize()),i.rotateY(t[3]*6.28),i.scale.set(t[2],t[2]*(.72+.55*t[4]),t[2]*(.8+.4*t[3])),i.updateMatrix(),i.matrix.clone()}),u=s.length,d=this.group;n({list:s,mats:l,rad:1.3,tall:5,level:(e,t,n)=>t<(e[2]>1.5?34+e[2]*4:9+e[2]*9)*n?0:t>700*e[2]?-1:1,casts:()=>!0,main:c.map(e=>[o4(e,r,u,d,4)]),near:[o4(c[0],g,u,a)],nearFar:[o4(c[1],g,u,a)],far:[o4(c[1],g,u,a)]})}}{let t=e.world.creek,n=p0(404),r=[0,1,2].map(e=>{let t=new Eu(1,2),n=t.attributes.position,r=C2(0,0,0);for(let i=0;i<n.count;i++){r.fromBufferAttribute(n,i).normalize();let a=1+.3*v0(r.x*1.3+e*7,r.y*1.3+r.z*1.1,8)+.07*v0(r.x*4,r.z*4+r.y*3,9);n.setXYZ(i,r.x*a,r.y*a*.58,r.z*a*.8);let o=C2(r.x,r.y/.58,r.z/.8).normalize();t.attributes.normal.setXYZ(i,o.x,o.y,o.z)}return t});this.peb=[];let a=0,o=[],s=C2(0,0,0),c=()=>{if(o.length){s.multiplyScalar(1/o.length);for(let t=0;t<3;t++){let n=o.filter((e,n)=>n%3===t),a=new tc(r[t],h,n.length);n.forEach((t,n)=>{let r=e.normal(t[0],t[1]);i.position.set(t[0],e.height(t[0],t[1])+t[2]*.1,t[1]),i.quaternion.setFromUnitVectors(C2(0,1,0),C2(r.x,r.y,r.z)),i.rotateY(t[3]),i.scale.set(t[2],t[2]*t[4],t[2]),i.updateMatrix(),a.setMatrixAt(n,i.matrix)}),a.computeBoundingSphere(),a.renderOrder=4,this.group.add(a),this.peb.push({m:a,c:s.clone()})}o=[],s=C2(0,0,0),a=0}};for(let e=0;e<t.length-1;e++){let r=t[e],i=t[e+1],l=i[0]-r[0],u=i[1]-r[1],d=Math.hypot(l,u)||1,f=.35+1.5*Math.max(0,v0(r[0]/13,r[1]/13,77)+.25),p=Math.round(d*22*f);for(let e=0;e<p;e++){let e=n(),t=n()<.5?-1:1,i=v0((r[0]+l*e)/3.1,(r[1]+u*e)/3.1+t*9,78),a=r[3]*(.75+n()**1.2+.3*i)*t,c=(.03+.23*n()**7)*(1+.5*Math.max(0,i)),f=r[0]+l*e-u/d*a,p=r[1]+u*e+l/d*a;o.push([f,p,c,n()*6.28,.7+.6*n()]),s.add(C2(f,0,p))}(a+=d)>70&&c()}c()}this.wk={uWk:{value:Array.from({length:14},()=>new er(0,0,-99,0))},tRef:{value:null},uRefM:{value:new H},uRefOn:{value:0},uLk:{value:new er(e.lake.x,e.lake.z,e.lake.level,e.lake.r+140)}},this.wi=0;let _=e=>iv({transparent:!0,depthWrite:!1,uniforms:this.wk,defines:{FLOW:e},vs:`in vec2 aF;in vec3 aS;out vec3 vW,vS;out vec2 vF;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vF=aF;vS=aS;gl_Position=projectionMatrix*viewMatrix*w;}`,fs:`in vec3 vW,vS;in vec2 vF;uniform vec4 uWk[14];uniform sampler2D tRef;uniform mat4 uRefM;uniform float uRefOn;uniform vec4 uLk;
      void main(){float g=groundH(vW.xz);float dp=vW.y-g;/* 溪床有深潭、淺灘和露出水面的石灘；rz＝淺灘的急流程度 */float rz=0.;if(FLOW>0){rz=sat(smoothstep(.50,.64,nz(vec2(vS.x/61.,.37)).r)+smoothstep(.012,.05,vS.z));/* 邊緣可以露出石灘，中間的水不能斷 */dp=max(dp+(nz(vW.xz/6.3+.4).r-.5)*.42+(nz(vW.xz/1.9).g-.5)*.16-rz*.07,(dp-.07)*.55);}if(dp<0.)discard;if(FLOW>0&&g<uLk.z-.02&&distance(vW.xz,uLk.xy)<uLk.w)discard;/* 溪帶伸進湖裡的那段交給湖面畫 */vec3 v=normalize(uCam-vW);float d=distance(vW,uCam);vec2 p=vW.xz;vec2 fl=FLOW>0?normalize(vF+1e-5)*2.4:uWind.xy*1.2;float ph=fract(uTime*.31);vec2 q1=p-fl*ph,q2=p-fl*fract(ph+.5)+7.3;float bw=abs(ph*2.-1.);float k=1./(1.+d*.02);
      #define FN(s,o) mix(nz(q1/s+o),nz(q2/s+o),bw)
      #define WN(s,o) (FN(s,o).rg-.5)*1.25
      vec2 w=WN(9.,0.)*.5+WN(2.3,.3)*.6+(FN(.7,.1).ga-.5)*.40;w*=(FLOW>0?.30:.22)*k*(.4+gust(p));float fs=0.,ff=.5;vec2 sc=vec2(vS.y,vS.x);
#define SN(a,b,v,o) nz(vec2(sc.x/a,(sc.y-uTime*v)/b)+o)
      if(FLOW>0){/* 順著流向拉長的水紋，幾層快慢不一；急流處再疊原地起伏的駐波 */vec2 T=normalize(vF+1e-5);
      /* 用高頻那一層（每張 48 格），貼圖鋪得大，才看不出重複 */vec2 s1=vec2(SN(11.,32.,1.1,.0).a,SN(11.,32.,1.2,.5).a)-.5,s2=vec2(SN(4.6,9.6,1.6,.31).a,SN(4.6,9.6,1.5,.77).a)-.5,sq3=vec2(sc.x/27.+.002*sin(uTime*1.7+sc.y),sc.y/13.),s3=vec2(nz(sq3+.6).a,nz(sq3+.1).a)-.5;float nk=smoothstep(14.,3.,d);ff=SN(1.9,3.7,1.5,.77).b*.55+SN(1.5,2.1,1.5,.21).a*.45;vec2 q=(s1*.34+s2*.30)*(.50+1.1*rz)+s3*.52*rz+(vec2(SN(1.7,2.9,1.55,.4).a,SN(1.7,2.9,1.45,.9).a)-.5)*nk*(.16+.34*rz);q*=k;w+=vec2(-T.y,T.x)*q.x+T*q.y;fs=SN(9.,30.,1.35,.17).a*.55+SN(4.2,11.,1.5,.53).a*.45;}/* 車過的水痕：一圈圈往外擴的波，加上輪後的白沫 */float wf=0.;for(int i=0;i<14;i++){vec4 q=uWk[i];float ag=uTime-q.z;if(ag<0.||ag>3.2)continue;vec2 e=p-q.xy;float r=length(e);if(r>4.5)continue;float x=r-ag*.95-.12;w-=e/max(r,.05)*cos(x*17.)*exp(-x*x*16.)*exp(-ag*1.3)*q.w*.34*k;wf=max(wf,q.w*smoothstep(.30+ag*.42,.05,r)*exp(-ag*1.5));}vec3 n=normalize(vec3(w.x,1.,w.y));vec3 r=reflect(-v,n);r.y=abs(r.y);float F=.02+.98*pow(1.-sat(dot(n,v)),5.);
      vec3 bed=FLOW>0?mix(vec3(.075,.076,.044),vec3(.155,.145,.095),nz(p/1.1).b):mix(vec3(.13,.115,.085),vec3(.22,.195,.155),nz(p/1.1).b);{float nr=smoothstep(34.,9.,d)*smoothstep(1.9,.7,dp);if(nr>0.){/* 折射：看到的河床比直線近一點，水波會讓它晃 */vec2 bp=p-v.xz/max(v.y,.30)*dp*.72+w*min(dp,.35)*(FLOW>0?.38:1.7);float big=smoothstep(.40,.62,nz(p/3.7+.2).r);vec3 pb=vec3(.17,.145,.105)*(.7+.6*nz(bp/.7).g);pb=cobble(pb,bp,.060,.8);pb=cobble(pb,bp+3.1,.125,.72);pb=cobble(pb,bp+7.7,.27,mix(.10,.55,big));pb*=mix(vec3(1),vec3(.52,.62,.34),smoothstep(.50,.72,nz(bp/1.9).g)*.75);/* 水底光紋 */float ca=1.-abs(FN(.95,.4).r-FN(1.25,.8).b)*4.6;pb*=1.+.85*max(ca,0.)*max(ca,0.)*smoothstep(.02,.20,dp)*sat(uSunDir.y*2.)*farShade(vW);bed=mix(bed,pb,nr);}}vec3 ab=exp(-dp*(FLOW>0?vec3(1.75,.66,.92):vec3(1.045,.462,.55))/max(v.y,.35));float sh=farShade(vW)*csm(vW,vec3(0,1,0),d);vec3 L=uSunCol*sh*max(uSunDir.y,0.)/PI+ambient(vec3(0,1,0));vec3 c=mix(FLOW>0?vec3(.016,.036,.028):vec3(.018,.040,.036),bed*(FLOW>0?.62:.8),ab)*L;/* 天上有雲，水裡也要有：反射方向打到雲底高度，取同一份雲量 */vec3 rf=skyAt(r);{float tc=(uCloud.w+350.-vW.y)/max(r.y,.02);float cv=smoothstep(.10,.62,cloudCov(vW.xz+r.xz*tc))*smoothstep(.015,.10,r.y);float sf=cloudCov(vW.xz+r.xz*tc+uSunDir.xz*420.);vec3 cl=uSunCol*mix(.115,.050,smoothstep(.1,.8,sf))*mix(1.,.5,uNight)+texelFetch(tAmb,ivec2(2,0),0).rgb*uAmbK*.42;rf=mix(rf,cl,cv*.86);}
      if(FLOW>0){/* 溪窄、兩岸草高：低角度的倒影看到的是草，不是天 */float gk=smoothstep(.42,.08,r.y+(FN(.6,.15).r-.5)*.30);rf=mix(rf,vec3(.050,.075,.020)*(uSunCol*farShade(vW)*.16+ambient(vec3(0,1,0))*.8),gk*.70);}if(FLOW<1&&uRefOn>.5){vec4 rc=uRefM*vec4(vW.x,vW.y,vW.z,1.);vec2 ru=rc.xy/rc.w*.5+.5+w*vec2(.16,.30);ru.x=clamp(ru.x,.004,.996);if(ru.y>.002&&ru.y<.998){vec4 q=textureLod(tRef,ru,0.);rf=mix(rf,q.rgb,q.a);}}
      c=mix(c,rf,F);vec3 h=normalize(v+uSunDir);c+=uSunCol*sh*min(pow(sat(dot(n,h)),700.)*26.,30.)*(FLOW>0?smoothstep(.46,.72,mix(ff,fs,smoothstep(3.,20.,d)))*.8:1.);if(FLOW>0)c+=uSunCol*sh*pow(sat(dot(n,h)),160.)*(.05+.16*rz)*smoothstep(.35,.75,fs+.12);float foam=(1.-smoothstep(0.,.05+.09*FN(1.7,0.).r,dp))*(FLOW>0?.10+.30*rz:.26)*smoothstep(.50,.62,FN(.8,.2).r+(FLOW>0?.03:0.));if(FLOW>0)foam=max(foam,smoothstep(.44,.80,fs+.10*rz+(ff-.5)*.95*smoothstep(40.,8.,d)-.35*smoothstep(.12,.42,dp))*rz*.72);foam=max(foam,.85*smoothstep(.42,.78,wf*.75+(FN(.55,.2).r*.6+FN(.21,.5).g*.4)*.62*step(.02,wf)));c=mix(c,vec3(.75)*L,foam);oC=vec4(aerial(c,vW),smoothstep(0.,.05,dp));}`}),v=e.lake,y=new xc(v.r+145,96).rotateX(-Math.PI/2);y.setAttribute(`aF`,new U(new Float32Array(y.attributes.position.count*2),2));let b=new _s(y,_(0));b.position.set(v.x,v.level,v.z),b.renderOrder=950,this.group.add(b);let x=e.world.creek,S=[],C=[],w=[],T=[],E=0;x.forEach((e,t)=>{let n=x[Math.min(t+1,x.length-1)],r=x[Math.max(0,t-1)],i=n[0]-r[0],a=n[1]-r[1],o=Math.hypot(i,a)||1;i/=o,a/=o;let s=e[3]*2.1;t&&(E+=Math.hypot(e[0]-x[t-1][0],e[1]-x[t-1][1]));for(let t of[-1,0,1])w.push(E,s*t,Math.max(0,r[2]-n[2])/o),S.push(e[0]-a*s*t,e[2]+Math.min(.13,Math.max(0,r[2]-n[2])/o*4.5),e[1]+i*s*t),C.push(i,a);if(t){let e=(t-1)*3;for(let t of[0,1])T.push(e+t,e+t+1,e+t+3,e+t+1,e+t+4,e+t+3)}});let D=new mo;D.setAttribute(`position`,new U(S,3)),D.setAttribute(`aF`,new U(C,2)),D.setAttribute(`aS`,new U(w,3)),D.setIndex(T);let O=new _s(D,_(1));O.material.side=2,O.frustumCulled=!1,O.renderOrder=951,this.group.add(O),this.lp=C2(1e9,0,0)}reflect(e,t,n,r,i=[]){let a=this.data.lake,o=this.wk;o.uRefOn.value=0;let s=a.x-n.position.x,c=a.z-n.position.z,l=Math.hypot(s,c),u=n.getWorldDirection(C2(0,0,0));if(e.q.rays===0||l>a.r+620||l>a.r+60&&(s*u.x+c*u.z)/l<.05||n.position.y<a.level)return;let d=Math.max(2,e.W>>1),f=Math.max(2,e.H>>1);this.rtR&&this.rtR.width===d&&this.rtR.height===f||(this.rtR?.dispose(),this.rtR=new nr(d,f,{type:g,depthBuffer:!0}));let p=this.rc??=new _f,m=2*a.level,h=C2(0,1,0).applyQuaternion(n.quaternion);p.position.set(n.position.x,m-n.position.y,n.position.z),p.up.set(h.x,-h.y,h.z),p.lookAt(n.position.x+u.x,m-n.position.y-u.y,n.position.z+u.z),p.updateMatrixWorld(),p.near=n.near,p.far=n.far,p.fov=n.fov,p.aspect=n.aspect,p._reversedDepth=n._reversedDepth,p.updateProjectionMatrix();let _=t.children.map(e=>e.visible);t.children.forEach(e=>{e.visible=e.visible&&r.includes(e)});let v=i.map(e=>e.visible);i.forEach(e=>{e.visible=!1});let y=Y.uCam.value.clone();Y.uCam.value.copy(p.position);let b=e.r;b.setRenderTarget(this.rtR),b.setClearColor(0,0),b.clear(!0,!0,!1),b.render(t,p),Y.uCam.value.copy(y),t.children.forEach((e,t)=>{e.visible=_[t]}),i.forEach((e,t)=>{e.visible=v[t]}),o.tRef.value=this.rtR.texture,o.uRefM.value.multiplyMatrices(p.projectionMatrix,p.matrixWorldInverse),o.uRefOn.value=1}wake(e,t,n){this.wk.uWk.value[this.wi=(this.wi+1)%14].set(e,t,Y.uTime.value,n)}update(e){let t=e.position,n=e.getWorldDirection(this.fw??=C2(0,0,0)),r=this.P.q.grass,i=r>.9?1:r>.4?.8:.5;for(let e of this.peb)e.m.visible=Math.hypot(e.c.x-t.x,e.c.z-t.z)<(i<.6?110:230);let a=Math.hypot(t.x-this.lp.x,t.z-this.lp.z)>=6||i!==this.lK,o=Math.abs(n.y)>.5,s=Math.hypot(n.x,n.z)||1;n.x/=s,n.z/=s;let c=o?9:Math.atan(Math.tan(e.fov*Math.PI/360)*e.aspect)+.32,l=this.lf??={x:9,z:9,cone:0};if(!(!a&&n.x*l.x+n.z*l.z>.9945&&l.x<2&&Math.abs(c-l.cone)<.05)){l.x=n.x,l.z=n.z,l.cone=c,this.lK=i,a&&this.lp.copy(t);for(let e of this.batches)e.update(t,n,c,i,a)}}},c4=(e,t,n)=>new V(e,t,n),l4=700,u4=class{constructor(e){this.data=e,this.group=new ci,this.R=p0(99),this.pi=0;let t=new mo;this.pp=new Float32Array(l4*3),this.pc=new Float32Array(l4*4),this.ps=new Float32Array(l4*2),this.pv=new Float32Array(l4*6),t.setAttribute(`position`,new wa(this.pp,3).setUsage(ht)),t.setAttribute(`aC`,new wa(this.pc,4).setUsage(ht)),t.setAttribute(`aS`,new wa(this.ps,2).setUsage(ht)),this.pU={uH:{value:1080}},this.pg=t,this.pts=new pc(t,iv({transparent:!0,depthWrite:!1,uniforms:this.pU,vs:`in vec4 aC;in vec2 aS;uniform float uH;out vec4 vC;out float vK;out vec3 vW;void main(){vC=aC;vK=aS.y;vW=position;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(aS.x*uH*projectionMatrix[1][1]*.5/max(-p.z,.05),uH*.25);}`,fs:`in vec4 vC;in float vK;in vec3 vW;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);float a,sh=1.;if(vK>4.999)a=exp(-r*3.2)*smoothstep(1.,.6,r)*smoothstep(.5,2.,distance(vW,uCam));else if(vK<.5){vec2 o=vW.xz*.05;float n=nz(q*.22+o).r*.6+nz(q*.55-o).g*.4;/* 用雜訊啃邊，成一縷縷的揚塵而不是圓形髒污 */a=smoothstep(.30,.95,n+(1.-r)*.42-.05)*smoothstep(1.,.35,r)*smoothstep(.5,2.,distance(vW,uCam));}else if(vK>3.99){/* 水珠：沿飛行方向拉成短線 */float g=(vK-4.)*PI;vec2 e=vec2(q.x,-q.y);float al=dot(e,vec2(cos(g),sin(g))),ac=dot(e,vec2(-sin(g),cos(g)));a=smoothstep(1.,.35,abs(ac)*6.5+al*al*1.05);}else if(vK>2.5){/* 土塊：每顆輪廓不同，上亮下暗 */float s=(vK-3.)*40.,t=atan(q.y,q.x);float w=r*(1.45+.55*sin(t*2.+s)+.38*sin(t*3.+s*2.7)+.22*sin(t*7.+s*5.1));a=1.-smoothstep(.55,.85,w);sh=mix(1.7,.55,smoothstep(-.6,.6,q.y+.3*sin(q.x*5.+s)));}else a=1.-smoothstep(.5,.9,vK<1.5?abs(q.x*.8+q.y*.6)*3.+abs(q.x*.6-q.y*.8)*.8:r);vec3 L=(uSunCol*farShade(vW)*(.30+.5*pow(sat(dot(normalize(vW-uCam),uSunDir)),4.))/PI+ambient(vec3(0,1,0)));oC=vec4(aerial(vC.rgb*sh*L,vW),a*vC.a);}`})),this.pts.frustumCulled=!1,this.pts.renderOrder=960,this.group.add(this.pts);{let e=new yf,t=[],n=[];for(let e of[-1,1]){let r=t.length/3;t.push(0,0,-.35,e*.55,0,-.85,+e,0,-.35,e*.72,0,.12,e*.55,0,.72,0,0,.25),n.push(r,r+1,r+2,r,r+2,r+3,r,r+3,r+5,r+3,r+4,r+5)}e.setAttribute(`position`,new U(t,3)),e.setIndex(n),this.bA=new bs(new Float32Array(184),4),this.bB=new bs(new Float32Array(184),4),e.setAttribute(`iA`,this.bA),e.setAttribute(`iB`,this.bB),e.instanceCount=46,this.bN=46,this.bugs=Array.from({length:46},()=>({p:c4(0,-99,0),v:c4(0,0,0),h:0,ph:this.R()*9,c:this.R()*4|0,scare:0,t:c4(0,0,0)})),this.bug=new _s(e,iv({side:2,vs:`in vec4 iA,iB;out vec3 vW,vC;void main(){vec3 p=position*.026*smoothstep(.7,1.5,distance(iA.xyz,uCam));/* 貼臉時縮掉，不然像畫面上的圖示 */float f=iB.y;float a=sin(f)*1.05+.25;float s=sign(p.x);p=vec3(s*abs(p.x)*cos(a),abs(p.x)*sin(a),p.z);float c=cos(iA.w),k=sin(iA.w);p=vec3(p.x*c+p.z*k,p.y,-p.x*k+p.z*c);vW=iA.xyz+p;float r=length(position.xz);vC=(iB.x<.5?vec3(.86,.84,.70):iB.x<1.5?vec3(.82,.36,.06):iB.x<2.5?vec3(.22,.36,.72):vec3(.85,.68,.12))*mix(1.,.12,smoothstep(.78,.95,r));gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,fs:`in vec3 vW,vC;void main(){vec3 L=uSunCol*farShade(vW)*.5/PI+ambient(vec3(0,1,0))*.9;oC=vec4(aerial(vC*L*1.3,vW),1.);}`})),this.bug.frustumCulled=!1,this.group.add(this.bug)}{let e=new yf;e.setAttribute(`position`,new U([0,0,-.42,.07,0,.05,-.07,0,.05,0,0,.42,.5,0,-.1,.46,0,.1,1,0,.06,-.5,0,-.1,-.46,0,.1,-1,0,.06],3)),e.setIndex([0,1,2,1,3,2,1,4,5,0,4,1,4,6,5,2,8,7,0,2,7,7,8,9]),this.fA=new bs(new Float32Array(168),4),this.fB=new bs(new Float32Array(168),4),e.setAttribute(`iA`,this.fA),e.setAttribute(`iB`,this.fB),e.instanceCount=42,this.fN=42,this.birds=Array.from({length:42},(e,t)=>({p:c4(0,0,0),v:c4(0,0,0),ph:this.R()*9,o:c4((this.R()-.5)*26,(this.R()-.5)*7,(this.R()-.5)*22)})),this.fl={c:c4(120,0,700),st:`ground`,t:0,d:c4(0,0,-1)},this.bird=new _s(e,iv({side:2,vs:`in vec4 iA,iB;out vec3 vW,vN;void main(){vec3 p=position*.24;float w=abs(position.x);p.y+=sin(iB.x-w*1.2)*w*.16*iB.y+w*.02;float pt=iB.z;p.yz=vec2(p.y*cos(pt)-p.z*sin(pt),p.y*sin(pt)+p.z*cos(pt));float c=cos(iA.w),k=sin(iA.w);p=vec3(p.x*c+p.z*k,p.y,-p.x*k+p.z*c);vW=iA.xyz+p;vN=vec3(0,1,0);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,fs:`in vec3 vW,vN;void main(){vec3 L=uSunCol*.35/PI+ambient(vec3(0,1,0));oC=vec4(aerial(vec3(.055,.05,.045)*L,vW),1.);}`})),this.bird.frustumCulled=!1,this.group.add(this.bird)}this.bg=function(){let e=Math.PI*2,t=(e,t=36)=>new ed(e.map(e=>new B(e[0],e[1])),t),n={color:0xe4ded2,rough:.34,metal:0},r={color:1909029,rough:.42,metal:.7},i={color:0xa08a63,rough:.3,metal:.9},a={color:0xffffff,rough:.5,metal:2},o=new p2;o.add(t([[0,.69],[.005,.685],[.012,.6],[.03,.52],[.056,.455],[.064,.425],[.06,.412],[.034,.408]]),n),o.add(t([[.03,-.33],[.062,-.336],[.076,-.352],[.079,-.376],[.066,-.455],[.038,-.61],[.014,-.76],[0,-.8]]),n);for(let e=0;e<5;e++){let n=-.322+e*.147,i=n+.128,s=.036+.014*Math.sin((e+.5)/5*Math.PI);o.add(t([[s*.8,n],[s,n+.012],[s,i-.012],[s*.8,i]],24),a),o.add(t([[s*.72,i-.002],[s*1.16,i+.003],[s*1.16,i+.014],[s*.72,i+.019]],24),r)}for(let[e,t]of[[.432,.0655],[-.364,.0805],[-.455,.0675]])o.add(new rd(t,.0032,6,40),{...i,m:new H().makeRotationX(Math.PI/2).setPosition(0,e,0)});let s=(e,t,n)=>{let r=(e-.5)*(e=>1.86*Math.sin(Math.PI*q(.035,.975,e))**.62)(t)+(t-.5)*.55,i=.07+.15*Math.sin(Math.PI*K(t)**.82)**.9-.04*t+n;return[Math.cos(r)*i-.07,(e=>q(0,.86,e))(t),Math.sin(r)*i]},c=(e,t,n,r)=>{let i=new mo,a=[],o=[];for(let r=0;r<=n;r++)for(let i=0;i<=t;i++)a.push(...e(i/t,r/n));for(let e=0;e<n;e++)for(let n=0;n<t;n++){let i=e*(t+1)+n,a=i+1,s=i+t+1,c=s+1;o.push(...r?[i,a,s,a,c,s]:[i,s,a,a,s,c])}return i.setAttribute(`position`,new U(a,3)),i.setIndex(o),i.computeVertexNormals(),i},l=new p2;l.add(c((e,t)=>s(e,t,.011*(1-Math.abs(e*2-1)**6*.7)),16,30),n),l.add(c((e,t)=>s(e,t,-.011*.6),12,30,!0),{color:6116164,rough:.45,metal:.5});for(let e of[0,1])l.add(c((t,n)=>s(e,n,q(-.011*.6,.011*.32,t)),1,30,!e),i);l.add(c((e,t)=>s(.5+(e-.5)*.03,q(.2,.8,t),.0132),2,24),r),l.add(c((e,t)=>s(.5+(e-.5)*.013,q(.23,.77,t),.014599999999999998),1,24),a);let u=new p2,d=(e,t,n,r,i,a,o)=>{let s=new yc(1,1,1,o,1,1),c=s.attributes.position;for(let a=0;a<c.count;a++){let o=-q(r,i,c.getX(a)+.5),s=e+c.getZ(a)*t;c.setXYZ(a,Math.cos(o)*s,c.getY(a)*n,Math.sin(o)*s)}s.computeVertexNormals(),u.add(s,a)};d(.43,.012,.02,0,e,i,96);for(let t=0;t<3;t++){let r=t/3*e;d(.43,.024,.034,r-.2,r+.2,n,14),d(.4425,.003,.009,r-.14,r+.14,a,10)}return[o.build(),l.build(),u.build()]}(),this.beacons=l0.map((t,n)=>{let r=e.height(t.x,t.z),i=new ci;i.position.set(t.x,r,t.z),this.group.add(i);let a={uOn:{value:0},uSeed:{value:n}},o=this.buoyMat(a),s=e=>{let t=new _s(e,o);return t.renderOrder=7,t},c=s(this.bg[0]),l=s(this.bg[2]),u=[0,1,2].map(e=>{let t=new ci,n=s(this.bg[1]);return t.rotation.y=e/3*Math.PI*2,n.position.set(.07,-.372,0),t.add(n),c.add(t),n});return c.add(l),c.scale.setScalar(1.3),i.add(c),{P:t,G:i,body:c,ro:u,ri:l,sp:0,u:a,y:r,done:!1,k:0}}),this.beamScene=new _i,this.beamU={tZb:{value:null},tClb:{value:null},uRb:{value:new B(1,1)}};let n=this.beamG=new td(1,1,1,40);this.beams=this.beacons.map(e=>{let t={uA:{value:c4(e.P.x,e.y+1.3,e.P.z)},uB:{value:c4(0,0,0)},uI:{value:1},uPx:{value:.001},uK:{value:0},...this.beamU},r=new _s(n,iv({transparent:!0,depthWrite:!1,depthTest:!1,blending:2,side:2,uniforms:t,vs:`uniform vec3 uA,uB;uniform float uPx,uK;out vec2 vU;out vec3 vW;void main(){float t=pow(position.y+.5,mix(1.6,3.,uK));vec3 top=uA+vec3(0,820,0);vec3 B=mix(top,uB,uK);vec3 c=mix(uA,B,t);vec3 d=normalize(B-uA),v=c-uCam;vec3 s=normalize(cross(d,v));float w=mix(mix(1.5,30.,t),mix(5.,120.,t),uK);w=max(w,length(v)*uPx*mix(5.,9.,uK));vU=vec2(position.x*2.,t);vW=c+s*position.x*w*2.;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,fs:`in vec2 vU;in vec3 vW;uniform float uI,uK,uExposure;uniform sampler2D tZb,tClb;uniform vec2 uRb;void main(){vec2 suv=gl_FragCoord.xy/uRb;float zs=texture(tZb,suv).r;
      #ifdef REVZ
      if(gl_FragCoord.z<zs)discard;
      #else
      if(gl_FragCoord.z>zs)discard;
      #endif
      float g=exp(-vU.x*vU.x*4.5)*(1.-smoothstep(.7,1.,abs(vU.x)))*mix(.62,1.,uK)+mix(.08,.10,uK)*exp(-vU.x*vU.x*26.);float d=distance(vW,uCam);float n=.75+.5*nz(vec2(d*.0021-uTime*.02,.3)).r;float I=uI*g*n*mix(1.,.5,smoothstep(900.,4200.,d)*(1.-uNight)*(1.-uK))*mix(pow(1.-vU.y,2.6),mix(.75,1.,vU.y*vU.y),uK)*mix(smoothstep(1.,9.,d),smoothstep(60.,700.,d),uK)*mix(1.,texture(tClb,suv).a,smoothstep(uCloud.w-60.,uCloud.w+250.,vW.y))*smoothstep(0.,.004,vU.y+.002*uK);vec3 c=vec3(.80,.93,1.)*I*mix(mix(.25,.15,uNight)/uExposure,mix(.30,.045,uNight),uK)*mix(1.,.30,uK)*(.45+.55*smoothstep(-.1,.35,uTrueSun.y)+.35*(1.-smoothstep(-.1,.35,uTrueSun.y)));oC=vec4(c,1.);}`}));return r.frustumCulled=!1,this.beamScene.add(r),{m:r,u:t}});{let e=this.flU={uC:{value:c4(0,0,0)},uF:{value:0}},t=this.flM=new _s(new td(2,2),iv({transparent:!0,depthWrite:!1,depthTest:!1,blending:2,uniforms:e,vs:`uniform vec3 uC;out vec2 vQ;void main(){vec4 c=projectionMatrix*viewMatrix*vec4(uC,1.);vQ=position.xy;float s=2600./distance(uC,uCam);c.xy+=position.xy*s*vec2(projectionMatrix[0][0],projectionMatrix[1][1])*c.w;gl_Position=c;}`,fs:`in vec2 vQ;uniform float uF,uExposure;void main(){float r=length(vQ);float a=exp(-r*r*260.)*2.4+exp(-r*9.)*.55+exp(-r*3.4)*.16;a+=exp(-abs(vQ.y)*90.)*exp(-abs(vQ.x)*3.2)*.30;a*=1.-smoothstep(.75,1.,r);oC=vec4(mix(vec3(.62,.82,1.),vec3(1.),exp(-r*r*400.))*a*uF*1.5/uExposure,1.);}`}));t.frustumCulled=!1,t.visible=!1,this.beamScene.add(t)}}buoyMat(e){return iv({uniforms:e,vs:`in vec3 color;in vec2 aM;out vec3 vW,vN,vL,vC;out vec2 vM;void main(){vec4 w=modelMatrix*vec4(position,1.);vL=position;vC=color;vM=aM;vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,fs:`in vec3 vW,vN,vL,vC;in vec2 vM;uniform float uOn,uSeed;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;Surf s;vec4 q=nz(vL.xy*3.1+vL.zz*2.3),q2=nz(vL.zy*11.+vL.xx*7.);float em=step(1.5,vM.y);s.alb=vC*(.95+.08*q.r);s.n=n;s.rough=clamp(vM.x+(q2.r-.5)*.10,.1,1.);s.metal=vM.y*(1.-em);s.ao=.62+.38*n.y*.5+.15;s.trans=vec3(0);float d=distance(vW,uCam);
    vec3 lc=mix(vec3(.70,.90,1.),vec3(1.,.66,.32),uOn);float ins=1.-step(.004,abs(vM.x-.45));/* 花瓣內側映著燈芯的光 */s.emi=lc*ins*vC*(.5+5.*uOn)*mix(1.,.25,uNight)*smoothstep(-.02,.25,vL.y)*smoothstep(.86,.45,vL.y)+lc*em*(2.6+1.3*sin(uTime*1.6+uSeed))*mix(1.,.28,uNight);s.shade=farShade(vW)*csm(vW+n*.01,n,d)*smoothstep(0.,.12,dot(n,uSunDir));vec3 c=light(s,vW);c+=backRim(s.alb,n,normalize(uCam-vW),s.shade)*.5;oC=vec4(aerial(em>.5?c:glint(c),vW),1.);}`,side:2})}spawn(e,t,n,r,i,a,o,s,c,l,u,d,f,p=1){let m=this.pi=(this.pi+1)%l4;this.pp.set([e,t,n],m*3),this.pv.set([r,i,a,o,o,p],m*6),this.pc.set([l,u,d,f],m*4),this.ps.set([s,c],m*2),this.a0??=new Float32Array(l4),this.a0[m]=f}ride(e,t){let n=this.R,r=e.speed,i=this.data;if(e.ground<.4||r<1.2)return;let a=Math.sin(e.yaw),o=-Math.cos(e.yaw),s=e.x-a*.57,c=e.z-o*.57,l=i.height(s,c),u=e.pathK>.5||e.surf===`gravel`,d=K((e.skid-.35)*2),f=1+Math.min(2,Math.abs(e.vl))*.5;if(e.surf!==`water`){for(this.accD=(this.accD||0)+t*(u?Math.min(26,r*2.2)+30*d:26*d);this.accD>1;){this.accD--;let t=n()-.5;this.spawn(s+t*.2,l+.05+.28*e.grass*d,c+(n()-.5)*.2,e.vx*.3+(n()-.5)*.9,.35+n()*.7+.5*d,e.vz*.3+(n()-.5)*.9,.7+n()*.8,.1+n()*.16+.1*d,0,...u?[.42,.33,.22]:[.27,.24,.17],(u?.15:.06)+(u?.1:.02)*d,2+.5*d)}for(this.acc=(this.acc||0)+t*Math.min(170+90*d,r*(2.1+9*d)*f+55*(e.bush||0));this.acc>1;){this.acc--;let t=n()-.5;if(n()<(u?.6:.55)*d){let r=.7+n()*.75,i=.7+n()*.6;this.spawn(s+t*.16,l+.12+.16*e.grass,c+(n()-.5)*.16,e.vx*r+(n()-.5)*1.7,1.5+n()*n()*3.3+.5*e.grass,e.vz*r+(n()-.5)*1.7,.55+n()*.5,.03+n()**2.5*.066,3+n()*.9,...n()<.3?[.05,.062,.018]:[.066*i,.042*i,.024*i],1,1)}else if(e.grass>.15&&n()<.7){let r=Y.uWet.value>.3&&n()<.6;this.spawn(s+t*.2,l+.12+n()*.2,c+(n()-.5)*.2,e.vx*(.35+.4*d)+(n()-.5)*1.8,1+n()*1.9+.9*d,e.vz*.35+(n()-.5)*1.8,.5+n()*.6,r?.018+n()*.026:.022+n()*.02+.018*d,r?4:1,r?.8:.13,r?.85:.16,r?.9:.05,r?.5:.9,1)}}}}splash(e,t){let n=this.R,r=Math.sin(e.yaw),i=-Math.cos(e.yaw),a=Math.min(e.speed,12),o=K((a-1)/8);this.wh=!this.wh;let s=this.wh?.57:-.57,c=e.x+r*s,l=e.z+i*s;for(let e=0;e<8+26*o;e++){let e=n()<.5?-1:1,s=n(),u=(.25+1.7*s)*(.4+o*.8)*e,d=(.5+2.6*n()**1.4*(1-s*.35))*(.5+o*.7),f=a*(.25+.55*n());this.spawn(c-i*e*.05+r*(n()-.5)*.35,t+.02,l+r*e*.05+i*(n()-.5)*.35,r*f-i*u,d,i*f+r*u,.26+n()*.42,.024+.058*n()**3,4,1,1,1,.5+.45*n(),1)}for(let e=0;e<2+3*o;e++){let e=n()<.5?-1:1;this.spawn(c-i*e*.15,t+.06,l+r*e*.15,r*a*.22-i*e*(.4+n())*(.4+o),.35+n()*.9*o,i*a*.22+r*e*(.4+n())*(.4+o),.3+n()*.3,.1+n()*.1,5,.85,.92,1,.025+.035*o,2.6)}}burst(e,t,n,r,i,a){let o=this.R;for(let s=0;s<r;s++){let r=o()*6.28,c=a*(.3+o());if(i===`splash`)this.spawn(e,t,n,Math.cos(r)*c*.7,1+o()*a*1.1,Math.sin(r)*c*.7,.5+o()*.5,.02+o()*.035,2,.9,.95,1,.6,1);else{let i=.15+o()*.45;this.spawn(e+Math.cos(r)*i,t+.04,n+Math.sin(r)*i,Math.cos(r)*c,.2+o()*.5,Math.sin(r)*c,.8+o()*.9,.1+o()*.16,0,.42,.33,.22,.22,2.8),s&1&&this.spawn(e,t+.1,n,Math.cos(r)*c*1.5,1.5+o()*2,Math.sin(r)*c*1.5,.7+o()*.5,.03,1,.13,.16,.05,.9,1)}}}update(e,t,n,r,i,a){this.pU.uH.value=a;for(let e=0;e<l4;e++){let n=e*6,i=this.pv;if(i[n+3]<=0){this.pc[e*4+3]=0;continue}i[n+3]-=t;let a=this.ps[e*2+1],o=a<.5||a>4.9995?1.8:.9;i[n+1]-=(a<.5?.15:a>4.9995?1.5:8.5)*t;let s=Math.exp(-o*t);i[n]*=s,i[n+1]*=s,i[n+2]*=s;let c=a<.5?.5:0;if(this.pp[e*3]+=(i[n]+Y.uWind.value.x*c)*t,this.pp[e*3+1]+=i[n+1]*t,this.pp[e*3+2]+=(i[n+2]+Y.uWind.value.y*c)*t,a>=4&&a<5){let t=r.matrixWorld.elements,a=Math.atan2(i[n+1],i[n]*t[0]+i[n+2]*t[2])/Math.PI;this.ps[e*2+1]=4+(a-Math.floor(a))*.99}let l=Math.max(0,i[n+3]/i[n+4]);this.pc[e*4+3]=this.a0[e]*Math.min(1,l*2)*(a<.5?Math.min(1,(1-l)*7):1),i[n+5]>1&&(this.ps[e*2]+=t*.35*i[n+5])}for(let e of[`position`,`aC`,`aS`])this.pg.attributes[e].needsUpdate=!0;let o=this.R,s=Y.uNight.value;this.bugs.forEach((r,i)=>{let a=Math.hypot(r.p.x-n.x,r.p.z-n.z);if(a>34||r.p.y<-50){let e=o()*6.28,t=9+o()*22;r.p.set(n.x+Math.cos(e)*t+n.vx*1.5,0,n.z+Math.sin(e)*t+n.vz*1.5);let i=this.data.coverAt(r.p.x,r.p.z,this._c??={});r.p.y=this.data.height(r.p.x,r.p.z)+.5+o()*.5,r.off=i.flower<.12+o()*.3||s>.3,r.t.copy(r.p)}r.scare=Math.max(r.scare-t,a<3&&n.speed>1.5?1.6:0),o()<t*.8&&r.t.set(r.p.x+(o()-.5)*5,0,r.p.z+(o()-.5)*5);let c=this.data.height(r.p.x,r.p.z)+.55+.3*Math.sin(e*.7+i)+r.scare*1.6,l=r.scare>0?3.4:.9,u=r.t.x-r.p.x+(r.scare>0?(r.p.x-n.x)*3:0),d=r.t.z-r.p.z+(r.scare>0?(r.p.z-n.z)*3:0),f=Math.hypot(u,d)||1;r.v.x=m0(r.v.x,u/f*l+Math.sin(e*5+i)*.5,3,t),r.v.z=m0(r.v.z,d/f*l+Math.cos(e*4.3+i*2)*.5,3,t),r.v.y=m0(r.v.y,(c-r.p.y)*2+Math.sin(e*9+i)*.5,5,t),r.p.addScaledVector(r.v,t),r.ph+=t*(r.scare>0?62:38),this.bA.setXYZW(i,r.p.x,r.off?-200:r.p.y,r.p.z,Math.atan2(-r.v.x,-r.v.z)),this.bB.setXYZW(i,r.c,r.ph,0,0)}),this.bA.needsUpdate=this.bB.needsUpdate=!0;{let r=this.fl;r.t+=t;let i=Math.hypot(r.c.x-n.x,r.c.z-n.z);if(r.st===`ground`)i<26&&n.speed>1?(r.st=`fly`,r.t=0,r.d.set((r.c.x-n.x)/i,0,(r.c.z-n.z)/i),this.birds.forEach(e=>{e.v.set((o()-.5)*4,3+o()*4,(o()-.5)*4)}),this.onFlush?.()):i>420&&(r.t=0,r.c.set(n.x+n.vx*14+(o()-.5)*60+Math.sin(n.yaw)*160,0,n.z+n.vz*14+(o()-.5)*60-Math.cos(n.yaw)*160)),r.c.y=this.data.height(r.c.x,r.c.z);else{let e=r.t*.1+1;r.d.x+=(Math.sin(e*2.1)*.8-r.d.x)*t*.25,r.d.z+=(-Math.cos(e)-r.d.z)*t*.25,r.c.addScaledVector(r.d,11*t),r.c.y=m0(r.c.y,this.data.height(r.c.x,r.c.z)+26+10*Math.sin(r.t*.2),.5,t),(r.t>45||i>520)&&(r.st=`ground`,r.c.set(n.x+Math.sin(n.yaw)*170+(o()-.5)*80,0,n.z-Math.cos(n.yaw)*170+(o()-.5)*80),this.reseat=!0)}this.birds.forEach((n,i)=>{if(r.st===`ground`){let e=r.c.x+n.o.x,t=r.c.z+n.o.z;n.p.set(e,this.data.height(e,t)+.12,t),n.fl=0,n.v.set(0,0,0)}else{let a=r.c.x+n.o.x+Math.sin(e*.9+i)*2.5,o=r.c.y+n.o.y,s=r.c.z+n.o.z;n.v.x+=((a-n.p.x)*1.4-n.v.x*1.1+r.d.x*11)*t,n.v.y+=((o-n.p.y)*1.1-n.v.y*1.4)*t,n.v.z+=((s-n.p.z)*1.4-n.v.z*1.1+r.d.z*11)*t;let c=n.v.length();c>17&&n.v.multiplyScalar(17/c),n.p.addScaledVector(n.v,t),n.fl=1}n.ph+=t*(24+i%5)*!!n.fl,this.fA.setXYZW(i,n.p.x,n.p.y,n.p.z,Math.atan2(-n.v.x,-n.v.z)+(n.fl?0:i)),this.fB.setXYZW(i,n.ph,n.fl*(.6+.4*Math.sin(e*.8+i*3)),G(n.v.y*.05,-.5,.5),0)}),this.fA.needsUpdate=this.fB.needsUpdate=!0}this.flM.visible=(this.flare||0)>.003,this.flU.uF.value=this.flare||0,this.flU.uC.value.copy(i),this.beacons.forEach((o,s)=>{o.k=m0(o.k,+!!o.done,2.1,t),o.u.uOn.value=o.k,o.up=m0(o.up||0,1-J(2.2,9,Math.min(Math.hypot(n.x-o.P.x,n.z-o.P.z),Math.hypot(r.position.x-o.P.x,r.position.z-o.P.z)+.6)),3.5,t),o.body.position.y=1.42+Math.sin(e*.8+s)*.05+o.k*1.55+o.up*1.65+46*J(.05,1,(this.finale||0)/1.6)**1.5,o.body.visible=!(this.finale>1.58),o.sp+=t*(.35+o.k*.9+(o.flash||0)*3),o.body.rotation.y=o.sp*.6;{let t=-.05+.025*Math.sin(e*.9+s)+.1*J(26,8,Math.hypot(n.x-o.P.x,n.z-o.P.z))*(1-o.k)+.62*o.k*o.k*(3-2*o.k);for(let e of o.ro)e.rotation.z=-t}o.ri.rotation.set(.3*(1-o.k)+Math.sin(e*.31+s)*.06,-o.sp*1.5,0,`XYZ`),o.ri.position.y=q(.02,-.1,o.k),o.ri.scale.setScalar(1+o.k*.42);let c=this.beams[s];c.u.uB.value.copy(i),c.u.uPx.value=2*Math.tan(r.fov*Math.PI/360)/a;let l=this.hideBeams?0:this.only?this.only===o.P.id?1.5:0:o.done?.06+(this.finale||0)*.42:1;c.i=m0(c.i??l,l,1,t),c.u.uI.value=c.i+(o.flash||0),o.flash=m0(o.flash||0,0,.8,t),c.m.visible=c.i>.01,c.u.uK.value=J(.15,.9,this.finale||0)})}},d4=(e,t,n)=>new V(e,t,n),f4=e=>l0.find(t=>t.id===e),p4=class{constructor(){this.p=[],this.n=[],this.c=[],this.k=[],this.i=[]}add(e,t,n,r,i){let a=this.p.length/3,o=e.attributes.position,s=e.attributes.normal,c=d4(0,0,0),l=new fn().getNormalMatrix(t);for(let e=0;e<o.count;e++){c.fromBufferAttribute(o,e),i&&i(c),c.applyMatrix4(t),this.p.push(c.x,c.y,c.z),c.fromBufferAttribute(s,e).applyMatrix3(l).normalize(),this.n.push(c.x,c.y,c.z);let a=typeof n==`function`?n(this.p.slice(-3)):n;this.c.push(...a),this.k.push(r)}for(let t of e.index.array)this.i.push(t+a);return this}ball(e,t,n,r,i=0,a,o=18,s=12){return this.add(new nd(1,o,s),new H().compose(e,new ln().setFromEuler(new hr(i,0,0)),t),n,r,a)}rod(e,t,n,r,i,a,o=7){let s=t.clone().sub(e),c=s.length();return this.add(new Sc(r,n,c,o,1),new H().compose(e.clone().add(t).multiplyScalar(.5),new ln().setFromUnitVectors(d4(0,1,0),s.normalize()),d4(1,1,1)),i,a)}geo(e,t){let n=new yf;n.setAttribute(`position`,new U(this.p,3)),n.setAttribute(`normal`,new U(this.n,3)),n.setAttribute(`color`,new U(this.c,3)),n.setAttribute(`aP`,new U(this.k,1)),n.setIndex(this.i);for(let r of t)n.setAttribute(r,new bs(new Float32Array(e*4),4).setUsage(ht));return n.instanceCount=e,n}},m4=`in vec3 vW,vN,vC,vL,vM;in float vK;
#define TW(k,o) (nz(vL.zy*k+o)*w.x+nz(vL.xz*k+o)*w.y+nz(vL.xy*k+o)*w.z)
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float d=distance(vW,uCam);Surf s;float wool=smoothstep(.20,.30,vC.g)*WOOL;vec3 w=abs(vM);w*=w;w/=w.x+w.y+w.z+1e-4;vec4 q=TW(1.9,.1),q2=TW(4.3,.37),q3=TW(.8,.6);/* 捲毛：把雜訊折起來，谷底就是毛束之間的縫 */float cu=abs(q.g-.5)*2.6+abs(q2.r-.5)*1.5;cu=smoothstep(.05,.95,cu);float nr=smoothstep(34.,7.,d);s.alb=vC*mix(1.,mix(1.,.80+.26*cu,nr)*(.84+.32*q3.r),wool);s.n=normalize(n+(vec3(q.r,q.b,q2.g)-.5)*.85*wool*nr);s.rough=.95;s.metal=0.;s.ao=mix(.36,1.,smoothstep(.0,.62,vW.y-groundH(vW.xz)))*mix(1.,.84+.16*cu,wool*nr);s.trans=vC*.06;s.emi=vec3(0);s.shade=farShade(vW)*csm(vW+n*.03,n,d);vec3 c=light(s,vW)+backRim(s.alb,n,normalize(uCam-vW),s.shade)*(.4+.5*wool);oC=vec4(aerial(c,vW),1.);}`,h4=class{constructor(e,t){this.data=e,this.group=new ci;let n=this.R=p0(4242),r=t.shScene,i=(t,n)=>e.height(t,n),a=(e,t,n)=>{let i=new _s(e,iv({vs:t,fs:`#define WOOL ${n}
`+m4,side:2})),a=new _s(e,iv({vs:t,fs:`void main(){oC=vec4(0);}`,side:2}));return i.frustumCulled=a.frustumCulled=!1,i.renderOrder=5,this.group.add(i),r.add(a),[i,a]};{let e=f4(`pasture`);this.home=d4(e.x+34,0,e.z-30),this.sheep=Array.from({length:34},()=>{let e=n()*6.28,t=6+34*Math.sqrt(n()),r=this.home.x+Math.cos(e)*t*1.35,i=this.home.z+Math.sin(e)*t;return{x:r,z:i,tx:r,tz:i,yaw:n()*6.28,v:0,ph:n()*6,hd:1,t:n()*9,st:`graze`,sc:.88+n()*.24-(n()<.22?.32:0),look:0}});let t=this.sg=function(e){let t=new p4,n=e=>{let t=.8+.32*K((e[1]-.38)/.5);return[.44*t,.395*t,.32*t]},r=[.06,.05,.042];d4(0,0,0);let i=e=>{let t=1+.075*v0(e.x*5.3,e.y*5.3+e.z*4.1,3)+.035*v0(e.x*13,e.z*13+e.y*9,4);e.multiplyScalar(t)};t.ball(d4(0,.705,.02),d4(.242,.262,.47),n,0,0,e=>{i(e),e.y>.62&&(e.y=.62+(e.y-.62)*.55)},30,20),t.ball(d4(0,.64,.27),d4(.215,.215,.205),n,0,0,i,22,14),t.ball(d4(0,.635,-.24),d4(.2,.205,.19),n,0,0,i,20,12),t.ball(d4(0,.8,-.43),d4(.112,.128,.235),n,4.6,.42,i,20,14),t.ball(d4(0,.7,.478),d4(.04,.1,.034),n,0,-.15),t.ball(d4(0,.905,-.535),d4(.082,.092,.105),n,5,0,i,14,10),t.ball(d4(0,.872,-.64),d4(.062,.072,.15),r,5,-.46,null,16,12),t.ball(d4(0,.818,-.742),d4(.043,.042,.05),r,5,-.4,null,12,8);for(let e of[-1,1]){let n=new H().compose(d4(e*.112,.915,-.575),new ln().setFromEuler(new hr(.2,0,-e*.35)),d4(.075,.022,.036));t.add(new nd(1,8,6),n,r,5)}return[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([e,a],o)=>{let s=e*.112,c=a*.28+.01,l=a>0?.03:0;t.ball(d4(s,.49,c+l*.4),d4(.066,.135,.088),n,o+1,0,i,12,9),t.rod(d4(s,.43,c+l),d4(s,.24,c+.018+l),.036,.022,r,o+1),t.rod(d4(s,.24,c+.018+l),d4(s,.035,c),.023,.02,r,o+1),t.rod(d4(s,.04,c),d4(s,0,c-.008),.024,.028,[.03,.026,.022],o+1)}),t.geo(e,[`iA`,`iB`])}(34);this.sm=a(t,`in vec3 color;in float aP;in vec4 iA,iB;out vec3 vW,vN,vC,vL,vM;out float vK;void main(){vec3 p=position,n=normal;vL=position;vM=normal;if(aP>4.5){vec3 pv=vec3(0.,.78,-.32);float wt=aP>4.8?1.:.62;vec3 q=p-pv;float a=iB.y*1.02*wt;float c=cos(a),s=sin(a);q=vec3(q.x,q.y*c+q.z*s,-q.y*s+q.z*c);n=vec3(n.x,n.y*c+n.z*s,-n.y*s+n.z*c);p=pv+q+vec3(0.,-.10,-.02)*iB.y*wt;}else if(aP>.5){float ph=iB.x+(aP<1.5||aP>3.5?0.:3.1416);float a=sin(ph)*iB.z*.55;float y=p.y-.60;p.z+=y*sin(a)*-1.;p.y+=max(0.,cos(ph))*iB.z*.05*smoothstep(.4,.0,p.y);}p.y+=abs(sin(iB.x))*iB.z*.045*step(aP,.5)+0.;p*=iB.w;float c=cos(iA.w),k=sin(iA.w);vW=iA.xyz+vec3(p.x*c+p.z*k,p.y,-p.x*k+p.z*c);/* 前後腳各自貼地，身體順著坡斜 */{vec2 e=vec2(k,c)*.29*iB.w;vW.y+=mix(groundH(iA.xz-e),groundH(iA.xz+e),clamp(p.z/(.58*iB.w)+.5,-.4,1.4))-groundH(iA.xz);}vN=vec3(n.x*c+n.z*k,n.y,-n.x*k+n.z*c);vC=color;vK=aP;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,`1.`)}let o=e.lake,s=[];for(let e=0;e<1400;e++){let t=e/1400*6.2832,n=o.r-90,r=n;for(;n<o.r+150&&!(i(o.x+Math.cos(t)*n,o.z+Math.sin(t)*n)>o.level);n+=1.5)r=n;s.push([t,r+.7])}this.shore=s;{let t=[];s.forEach(([e,r],a)=>{let s=Math.cos(e),c=Math.sin(e),l=v0(s*5.1+3,c*5.1,61)+.5*v0(s*17,c*17,62);if(!(l<.02))for(let e=0;e<2+3*K(l*3);e++){let e=r-3.4+n()*5.2,a=o.x+s*e+(n()-.5)*1.4,u=o.z+c*e+(n()-.5)*1.4,d=i(a,u);d<o.level-.75||d>o.level+.22||t.push([a,d,u,n()*6.28,.72+.5*n()+.25*K(l*2)])}}),e.world.creek.forEach(([e,r,a,o],s,c)=>{if(v0(e/21,r/21,63)<.12||s>c.length-6||!s)return;let l=c[s+1],u=l[0]-e,d=l[1]-r,f=Math.hypot(u,d)||1;for(let s=0;s<5;s++){let s=n()<.5?-1:1,c=o*(1+.45*n())*s,l=e+u*n()-d/f*c,p=r+d*n()+u/f*c,m=i(l,p);m<a-.3||m>a+.35||t.push([l,m,p,n()*6.28,.5+.3*n()])}});let r=[],a=[],c=[],l=[],u=p0(8),d=(e,t,n,i,o,s,d)=>{let f=r.length/3,p=Math.cos(o),m=Math.sin(o),h=u();for(let o=0;o<=7;o++){let u=o/7,g=n*u*(1-.25*s*u*u),_=s*n*u*u*.75,v=i*(d?1-.5*u:(1-u)**.6*(1-.5*(1-u)**6)+.02);for(let n of[-1,1])r.push(e+p*_-m*v*n,g,t+m*_+p*v*n),a.push(-p*.7+-m*n*.5,.45,-m*.7+p*n*.5),c.push(u,d,n,h);o&&l.push(f+o*2-2,f+o*2-1,f+o*2,f+o*2-1,f+o*2+1,f+o*2)}};for(let e=0;e<15;e++){let e=u()*6.28,t=.42*Math.sqrt(u());d(Math.cos(e)*t,Math.sin(e)*t,1.25+u()*.95,.011+.008*u(),e+(u()-.5)*1.8,.12+.55*u()*u(),0)}for(let e=0;e<4;e++){let e=u()*6.28,t=.3*Math.sqrt(u()),n=Math.cos(e)*t,i=Math.sin(e)*t,o=1.75+.5*u();d(n,i,o,.0055,e,.05,1);let s=new bc(.0165,.155,4,9),f=r.length/3,p=d4(n+Math.cos(e)*.05*o*.55,o*.84,i+Math.sin(e)*.05*o*.55);for(let e=0;e<s.attributes.position.count;e++)r.push(s.attributes.position.getX(e)+p.x,s.attributes.position.getY(e)+p.y,s.attributes.position.getZ(e)+p.z),a.push(s.attributes.normal.getX(e),s.attributes.normal.getY(e),s.attributes.normal.getZ(e)),c.push(.84,2,0,0);for(let e of s.index.array)l.push(e+f)}this.reeds=[];let f=new Map;t.forEach(e=>{let t=Math.floor(e[0]/64)+`,`+Math.floor(e[2]/64);f.has(t)||f.set(t,[]),f.get(t).push(e)});let p=iv({side:2,vs:`in vec4 aU,iA,iB;out vec3 vW,vN;out vec4 vU;void main(){vec3 p=position*vec3(1.,iB.x,1.);float c=cos(iA.w),k=sin(iA.w);p=vec3(p.x*c+p.z*k,p.y,-p.x*k+p.z*c);vec3 w=iA.xyz+p;float g=gust(w.xz),t=aU.x;w.xz+=uWind.xy*uWind.z*(.05+.42*g+.05*sin(uTime*2.6+iA.x*3.+aU.w*5.)*(.4+g))*t*t*iB.x;w.y-=.10*g*g*t*t;vW=w;vN=vec3(normal.x*c+normal.z*k,normal.y,-normal.x*k+normal.z*c);vU=vec4(aU.xyz,iB.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fs:`in vec3 vW,vN;in vec4 vU;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float d=distance(vW,uCam);Surf s;vec3 g=mix(vec3(.040,.075,.018),vec3(.135,.165,.050),vU.x);g=mix(g,vec3(.30,.235,.115),smoothstep(.35,1.,vU.x+(vU.w-.5)*1.1)*.75);if(vU.y>1.5)g=vec3(.085,.043,.020);else if(vU.y>.5)g=vec3(.17,.17,.075);s.alb=g*(.8+.4*nz(vW.xz*1.7+vW.y).r);s.n=n;s.rough=.7;s.metal=0.;s.trans=vU.y>1.5?vec3(0):g*vec3(1.1,1.25,.5);s.emi=vec3(0);s.ao=mix(.25,1.,smoothstep(0.,.6,vU.x));s.shade=farShade(vW)*csm(vW,vec3(0,1,0),d)*mix(.45,1.,vU.x);oC=vec4(aerial(light(s,vW),vW),1.);}`}),m={p:new U(r,3),n:new U(a,3),u:new U(c,4)};for(let e of f.values()){let t=new yf;t.setAttribute(`position`,m.p),t.setAttribute(`normal`,m.n),t.setAttribute(`aU`,m.u),t.setIndex(l);let r=new Float32Array(e.length*4),i=new Float32Array(e.length*4);e.forEach((e,t)=>{r.set([e[0],e[1]-.04,e[2],e[3]],t*4),i.set([e[4],n(),0,0],t*4)}),t.setAttribute(`iA`,new bs(r,4)),t.setAttribute(`iB`,new bs(i,4)),t.instanceCount=e.length;let a=new _s(t,p);a.frustumCulled=!1,a.renderOrder=6,this.group.add(a),this.reeds.push({m:a,x:e.reduce((e,t)=>e+t[0],0)/e.length,z:e.reduce((e,t)=>e+t[2],0)/e.length})}this.reedN=t.length}{let e=f4(`lake`),t=Math.atan2(e.z-o.z,e.x-o.x);this.eg=Array.from({length:11},(e,r)=>{let i={ph:n()*6,w:0,v:d4(0,0,0),t:n()*6,st:`stand`,yaw:n()*6.28,sc:.95+n()*.2,look:0};return this.perch(i,t+(r/11-.5)*.62+(n()-.5)*.05),i.p=i.to.clone(),i});let r=this.gg=function(e){let t=new p4,n=[.8,.79,.74],r=[.035,.034,.032],i=[.62,.4,.06];t.ball(d4(0,.5,.02),d4(.075,.085,.19),n,0,.32,null,16,12),t.ball(d4(0,.43,.2),d4(.035,.02,.09),n,0,.5,null,8,6);let a=[d4(0,.56,-.12),d4(0,.64,-.2),d4(0,.74,-.165),d4(0,.83,-.155),d4(0,.895,-.2)];for(let e=0;e<4;e++)t.rod(a[e],a[e+1],q(.04,.017,e/3),q(.03,.016,e/3),n,5,8);t.ball(d4(0,.905,-.225),d4(.022,.024,.042),n,5,0,null,10,8),t.rod(d4(0,.902,-.255),d4(0,.885,-.36),.01,.002,i,5,6);for(let e of[-1,1])t.rod(d4(e*.028,.45,.04),d4(e*.03,.22,.055),.008,.006,r,1,5),t.rod(d4(e*.03,.22,.055),d4(e*.03,0,.03),.006,.006,r,1,5);for(let e of[-1,1]){let r=t.p.length/3;[[0,-.1,.12],[.24,-.13,.14],[.46,-.08,.13],[.62,.03,.1]].forEach(([r,i,a])=>{for(let o of[i,a])t.p.push(e*(.05+r),.555,o),t.n.push(0,1,0),t.c.push(...n),t.k.push(e<0?6:7)});for(let e=0;e<3;e++){let n=r+e*2;t.i.push(n,n+1,n+2,n+1,n+3,n+2)}}return t.geo(e,[`iA`,`iB`])}(11);this.em=a(r,`in vec3 color;in float aP;in vec4 iA,iB;out vec3 vW,vN,vC,vL,vM;out float vK;void main(){vec3 p=position,n=normal;vL=position;vM=normal;float f=iB.y;/* 飛行時頸收回、腳往後伸 */if(aP>5.5){float s=aP<6.5?-1.:1.,x=max(abs(p.x)-.05,0.);float a=sin(iB.x-x*1.5)*.75*f+.10;p=vec3(s*(.05+x*f*cos(a*.8)*1.25),p.y+x*f*sin(a),mix(.05,p.z,f));n=vec3(0.,1.,0.);}else if(aP>4.5){vec3 q=p-vec3(0.,.56,-.12);q=mix(q,vec3(q.x,q.y*.22+.02,q.z*1.15-q.y*.30),f);q.y*=1.-.62*iB.z*(1.-f);q.z-=.20*iB.z*(1.-f)*smoothstep(.0,.3,position.y-.56);p=vec3(0.,.56,-.12)+q;}else if(aP>.5){float y=(.46-p.y)*f;p=mix(p,vec3(p.x,.46-y*.10,.10+y*.95),f);}p*=iB.w;float c=cos(iA.w),k=sin(iA.w);vW=iA.xyz+vec3(p.x*c+p.z*k,p.y,-p.x*k+p.z*c);vN=vec3(n.x*c+n.z*k,n.y,-n.x*k+n.z*c);vC=color;vK=aP;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,`.0`)}{let e=new mo,t=new Float32Array(4500),r=new Float32Array(4500);for(let e=0;e<4500;e++)t[e]=n(),r[e]=n();e.setAttribute(`position`,new wa(t,3)),e.setAttribute(`aS`,new wa(r,3)),this.fu={uFl:{value:0},uFi:{value:0},uHp:{value:1080},uOf:{value:new V}},this.fl=new pc(e,iv({transparent:!0,depthWrite:!1,uniforms:this.fu,vs:`in vec3 aS;uniform float uFl,uFi,uHp;uniform vec3 uOf;out float vA,vG;out vec3 vW;void main(){const vec3 B=vec3(30.,7.5,30.);vec3 q=position*B+uOf*mix(.75,1.25,aS.x);if(uFi>uFl)q=position*B;vec3 c=uCam-vec3(0.,1.5,0.);q=mod(q-c+B*.5,B)-B*.5+c;float t=uTime;vG=uFi>uFl?1.:0.;
      if(vG>.5){q.xz+=vec2(sin(t*.5+aS.y*40.),cos(t*.43+aS.z*40.))*1.1;}else{q+=vec3(sin(t*1.9+aS.y*30.),sin(t*1.3+aS.z*30.)*.7,cos(t*1.7+aS.x*30.))*.28;}float gy=groundH(q.xz);float hh=mix(.35+position.y*3.6,.30+position.y*1.6+.25*sin(t*.6+aS.x*20.),vG);q.y=gy+hh;vW=q;float d=distance(q,uCam);float bl=smoothstep(.35,.95,sin(t*(1.1+aS.x)+aS.y*50.));vA=step(aS.z,max(uFl,uFi))*smoothstep(15.,10.,d)*smoothstep(.5,1.6,d)*mix(1.,bl,vG);vec4 v=viewMatrix*vec4(q,1.);gl_Position=vA<=0.?vec4(2,2,2,1):projectionMatrix*v;gl_PointSize=clamp(mix(.030+.034*aS.x*aS.x,.105,vG)*uHp*projectionMatrix[1][1]*.5/max(-v.z,.1),1.6,60.);}`,fs:`in float vA,vG;in vec3 vW;uniform float uExposure;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(vG>.5){float a=exp(-r*26.)+.11*exp(-r*4.5)*(1.-smoothstep(.55,1.,r));oC=vec4(mix(vec3(.55,1.,.16),vec3(1.,1.,.62),exp(-r*40.))*14./uExposure,min(a*vA,1.));return;}/* 絨毛：中心一點、外圈疏疏的毛 */float an=atan(q.y,q.x);float a=exp(-r*16.)*.9+(.30+.30*abs(sin(an*4.5)))*smoothstep(1.,.15,r)*.55;vec3 L=uSunCol*farShade(vW)*(.42+1.5*pow(sat(dot(normalize(vW-uCam),uSunDir)),3.))/PI+ambient(vec3(0,1,0))*.9;oC=vec4(aerial(vec3(.85,.83,.78)*L,vW),min(a*vA*1.15,1.));}`})),this.fl.frustumCulled=!1,this.fl.renderOrder=961,this.group.add(this.fl)}}perch(e,t){let n=this.shore,r=this.data.lake,[i,a]=n[(Math.round(t/6.2832*n.length)%n.length+n.length)%n.length],o=a;for(let e=0;e<14&&(o-=.5,!(this.data.height(r.x+Math.cos(i)*o,r.z+Math.sin(i)*o)<r.level-.13));e++);let s=r.x+Math.cos(i)*o,c=r.z+Math.sin(i)*o;e.a=i,e.to=d4(s,Math.max(this.data.height(s,c),r.level-.3),c)}update(e,t,n,r,i){let a=this.data,o=this.R,s=Y.uNight.value,c=(e,t,n)=>Math.hypot(r.position.x-e,r.position.z-t)<n;{let r=c(this.home.x,this.home.z,620);if(this.sm.forEach(e=>e.visible=r),r){let r=this.sg.attributes.iA,i=this.sg.attributes.iB;this.sheep.forEach((s,c)=>{let l=s.x-n.x,u=s.z-n.z,d=Math.hypot(l,u)||1;s.t-=t;let f=Math.sin(n.yaw),p=-Math.cos(n.yaw),m=l*f+u*p,h=-l*p+u*f,g=Math.abs(h)<.15?c&1?1:-1:Math.sign(h);if((d<12||m>0&&m<6+n.speed*1.5&&Math.abs(h)<5)&&n.speed>1.2&&s.st!==`run`&&(s.st=`run`,s.t=1.6+o()*1.6),s.st===`run`){let e=m>-1&&Math.abs(h)<4.5,t=(e?Math.atan2(g*f+p*.35,-g*p+f*.35):Math.atan2(u,l))+Math.sin(c*2.4)*(e?.15:.55);s.tx=s.x+Math.cos(t)*8,s.tz=s.z+Math.sin(t)*8,d>20&&s.t<0&&(s.st=`look`,s.t=1.5+o()*2.5)}else if(s.t<0){if(s.st===`graze`&&o()<.55){let e=o()*6.28,t=3+o()*7,n=this.home.x-s.x,r=this.home.z-s.z,i=Math.hypot(n,r)>46;s.st=`walk`,s.tx=s.x+(i?n*.3:Math.cos(e)*t),s.tz=s.z+(i?r*.3:Math.sin(e)*t),s.t=7}else s.st=o()<.22?`look`:`graze`,s.t=3+o()*9}let _=s.tx-s.x,v=s.tz-s.z,y=Math.hypot(_,v),b=s.st===`run`?5.4+1.6*K(1-Math.abs(h)/5):s.st===`walk`&&y>.5?.55:0;if(s.st===`walk`&&y<=.5&&(s.t=0),s.v=m0(s.v,b,s.st===`run`?6:2.5,t),b>0){let e=Math.atan2(-_,-v)-s.yaw;e=Math.atan2(Math.sin(e),Math.cos(e)),s.yaw+=e*Math.min(1,t*(s.st===`run`?7:1.8))}else if(s.st===`look`&&d<60){let e=Math.atan2(l,u)-s.yaw;e=Math.atan2(Math.sin(e),Math.cos(e)),s.yaw+=e*Math.min(1,t*.9)}for(let e=0;e<this.sheep.length;e++)if(e!==c){let n=this.sheep[e],r=s.x-n.x,i=s.z-n.z,a=r*r+i*i;if(a<1.7&&a>1e-4){let e=(1.3-Math.sqrt(a))*t*1.6/Math.sqrt(a);s.x+=r*e,s.z+=i*e}}if(s.x+=-Math.sin(s.yaw)*s.v*t,s.z+=-Math.cos(s.yaw)*s.v*t,d<1.5&&n.speed>.3){let e=Math.min(1.5-Math.abs(h),t*14);e>0&&(s.x+=-p*g*e,s.z+=f*g*e)}s.ph+=t*(s.v>1.5?15:s.v*11),s.hd=m0(s.hd,s.st===`graze`?1+.06*Math.sin(e*3.3+c):s.st===`walk`?.35:-.1,3.2,t),r.setXYZW(c,s.x,a.height(s.x,s.z)-.02+(s.v>2?Math.abs(Math.sin(s.ph*.5))*.07:0),s.z,s.yaw),i.setXYZW(c,s.ph,s.hd,K(s.v/2.2)+K(s.v)*.35,s.sc)}),r.needsUpdate=i.needsUpdate=!0}}{let e=a.lake,r=c(e.x,e.z,900);if(this.em.forEach(e=>e.visible=r),r){let r=this.gg.attributes.iA,i=this.gg.attributes.iB;this.eg.forEach((a,s)=>{let c=Math.hypot(a.p.x-n.x,a.p.z-n.z);if(a.t-=t,a.st===`stand`){if(c<21&&n.speed>.8||a.scare){a.scare=0,a.st=`fly`,a.t=0,this.onWings?.(a.p);let e=a.a+(.45+o()*.6)*(Math.sin(s*3.1)>0?1:-1);this.perch(a,e),a.v.set((a.p.x-n.x)/c*2,2.6,(a.p.z-n.z)/c*2),this.eg.forEach(e=>{e!==a&&e.st===`stand`&&e.p.distanceTo(a.p)<16&&o()<.7&&(e.scare=1)})}else a.t<0&&(a.t=2+o()*7,a.dip=+(o()<.4),a.ty=a.yaw+(o()-.5)*1.6);let e=(a.ty??a.yaw)-a.yaw;a.yaw+=e*Math.min(1,t*1.2),a.look=m0(a.look,a.dip&&a.t>1?1:0,a.dip?6:3,t),a.w=m0(a.w,0,5,t)}else{let n=a.to.x-a.p.x,r=a.to.z-a.p.z,i=Math.hypot(n,r),o=e.level+1.2+6.5*K(i/60),s=Math.min(1,t*1.3),c=Math.min(9.5,1.5+i*.5);a.v.x+=(n/(i||1)*c-a.v.x)*s,a.v.z+=(r/(i||1)*c-a.v.z)*s,a.v.y+=((i<5?(a.to.y-a.p.y)*1.6:(o-a.p.y)*.9)-a.v.y)*Math.min(1,t*2.2),a.p.addScaledVector(a.v,t);let l=Math.atan2(-a.v.x,-a.v.z)-a.yaw;l=Math.atan2(Math.sin(l),Math.cos(l)),a.yaw+=l*Math.min(1,t*4),a.ty=a.yaw,a.look=0,a.w=m0(a.w,1,6,t),i<.5&&Math.abs(a.p.y-a.to.y)<.25&&(a.p.copy(a.to),a.st=`stand`,a.t=3)}a.ph+=t*(a.w>.1?9.5:0),r.setXYZW(s,a.p.x,a.p.y,a.p.z,a.yaw),i.setXYZW(s,a.ph,a.w,a.look,a.sc)}),r.needsUpdate=i.needsUpdate=!0}}for(let e of this.reeds)e.m.visible=c(e.x,e.z,330);let l=f4(`wind`),u=1-J(140,330,Math.hypot(n.x-l.x,(n.z-l.z)*.55)),d=f4(`flowers`),f=.35*(1-J(120,260,Math.hypot(n.x-d.x,n.z-d.z))),p=+(a.water(n.x,n.z)>-1e3);this.wet=m0(this.wet||0,Math.max(p,1-J(200,460,Math.hypot(n.x+1010,n.z+600)),.8*(1-J(60,220,Math.hypot(n.x-260,n.z+480)))),.5,t),this.fu.uFl.value=Math.max(u,f)*(1-s),this.fu.uFi.value=s*q(.06,.75,this.wet),this.fu.uHp.value=i;let m=Y.uWind.value.z*5.2;this.fu.uOf.value.x+=Y.uWind.value.x*m*t,this.fu.uOf.value.z+=Y.uWind.value.y*m*t,this.fl.visible=this.fu.uFl.value>.01||this.fu.uFi.value>.01}},Q=(e,t,n)=>{let r=Math.max(n-Math.abs(e-t),0)/n;return Math.min(e,t)-r*r*n*.25},g4=(e,t,n)=>-Q(-e,-t,n),_4=(e,t,n,r=n)=>{let i=e.x,a=e.y,o=e.z,s=t.x-i,c=t.y-a,l=t.z-o,u=s*s+c*c+l*l||1e-9;return(e,t,d)=>{let f=e-i,p=t-a,m=d-o,h=K((f*s+p*c+m*l)/u),g=f-s*h,_=p-c*h,v=m-l*h;return Math.sqrt(g*g+_*_+v*v)-(n+(r-n)*h)}},v4=(e,t)=>{let n=Math.min(t.x,t.y,t.z);return(r,i,a)=>{let o=(r-e.x)/t.x,s=(i-e.y)/t.y,c=(a-e.z)/t.z;return(Math.sqrt(o*o+s*s+c*c)-1)*n}},y4=(e,t,n,r,i,a,o,s)=>{let c=t.clone().sub(e),l=c.lengthSq(),u=c.clone().normalize();return(t,d,f)=>{let p=t-e.x,m=d-e.y,h=f-e.z,g=K((p*c.x+m*c.y+h*c.z)/l),_=p-c.x*g,v=m-c.y*g,y=h-c.z*g,b=i+(o-i)*g,x=a+(s-a)*g,S=Math.min(b,x),C=(_*n.x+v*n.y+y*n.z)/b,w=(_*r.x+v*r.y+y*r.z)/x,T=(_*u.x+v*u.y+y*u.z)/S;return(Math.sqrt(C*C+w*w+T*T)-1)*S}},b4=(e,t,n)=>(r,i,a)=>{let o=Math.abs(r-e.x)-t.x+n,s=Math.abs(i-e.y)-t.y+n,c=Math.abs(a-e.z)-t.z+n;return Math.hypot(Math.max(o,0),Math.max(s,0),Math.max(c,0))+Math.min(Math.max(o,s,c),0)-n},x4=(e,t,n,r,i=.0012)=>{let a=e(t+i,n,r)-e(t-i,n,r),o=e(t,n+i,r)-e(t,n-i,r),s=e(t,n,r+i)-e(t,n,r-i),c=Math.hypot(a,o,s)||1;return[a/c,o/c,s/c]};function S4(e,t,n,r){let i=Math.ceil((n.x-t.x)/r)+1,a=Math.ceil((n.y-t.y)/r)+1,o=Math.ceil((n.z-t.z)/r)+1,s=i*a,c=new Float32Array(s*o),l=6*r*.87+.012;for(let n=0;n<o;n+=6)for(let u=0;u<a;u+=6)for(let d=0;d<i;d+=6){let f=e(t.x+(d+2.5)*r,t.y+(u+2.5)*r,t.z+(n+2.5)*r),p=Math.abs(f)>l;for(let l=n;l<Math.min(o,n+6);l++)for(let n=u;n<Math.min(a,u+6);n++)for(let a=d;a<Math.min(i,d+6);a++)c[a+n*i+l*s]=p?f:e(t.x+a*r,t.y+n*r,t.z+l*r)}let u=new Int32Array(s*o).fill(-1),d=[],f=[],p=[],m=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],h=new Float32Array(8);for(let n=0;n<o-1;n++)for(let o=0;o<a-1;o++)for(let a=0;a<i-1;a++){let l=a+o*i+n*s,p=0;for(let e=0;e<8;e++)h[e]=c[l+(e&1)+(e>>1&1)*i+(e>>2)*s],h[e]<0&&(p|=1<<e);if(p===0||p===255)continue;let g=0,_=0,v=0,y=0;for(let[e,t]of m)if((p>>e&1)!=(p>>t&1)){let n=h[e]/(h[e]-h[t]);g+=q(e&1,t&1,n),_+=q(e>>1&1,t>>1&1,n),v+=q(e>>2,t>>2,n),y++}g=t.x+(a+g/y)*r,_=t.y+(o+_/y)*r,v=t.z+(n+v/y)*r;let b=e(g,_,v),x=x4(e,g,_,v),S=Math.max(-r*.6,Math.min(r*.6,b));g-=x[0]*S,_-=x[1]*S,v-=x[2]*S;let C=x4(e,g,_,v,Math.max(.0012,r*.75));u[l]=d.length/3,d.push(g,_,v),f.push(C[0],C[1],C[2])}for(let e=1;e<o-1;e++)for(let t=1;t<a-1;t++)for(let n=1;n<i-1;n++){let r=n+t*i+e*s,a=c[r]<0,o=(e,t,n)=>{if(a===c[r+e]<0)return;let i=u[r],o=u[r-t],s=u[r-t-n],l=u[r-n];i<0||o<0||s<0||l<0||(a?p.push(i,o,s,i,s,l):p.push(i,s,o,i,l,s))};o(1,i,s),o(i,s,1),o(s,1,i)}return{p:d,n:f,ix:p}}var C4=(e,t,n,r,i,a,o)=>{let s=1;for(let[c,l]of[[.014,.3],[.042,.38]])s-=l*K((c-e(t+i*c,n+a*c,r+o*c))/c);return Math.max(.35,s)},w4=({p:e,n:t,ix:n})=>{let r=new mo;return r.setAttribute(`position`,new U(e,3)),r.setAttribute(`normal`,new U(t,3)),r.setIndex(n),r},T4=(e,t,n)=>e.clone().lerp(t,n),E4=(e,t,n)=>{let r=t.clone().normalize(),i=n.clone().addScaledVector(r,-n.dot(r)).normalize(),a=i.clone().cross(r);return new H().makeBasis(i,r,a).setPosition(e)};function e3(e){let t=[];t[0]=E4(e.hip,e.mid.clone().sub(e.hip),e.sd),t[1]=E4(e.neck,e.neck.clone().sub(e.mid),e.sd);for(let n of[0,1])t[2+n]=E4(e.sh[n],e.el[n].clone().sub(e.sh[n]),e.an[n]),t[4+n]=E4(e.el[n],e.wr[n].clone().sub(e.el[n]),e.an[n]),t[6+n]=E4(e.hp[n],e.kn[n].clone().sub(e.hp[n]),e.ln[n]),t[8+n]=E4(e.kn[n],e.ak[n].clone().sub(e.kn[n]),e.ln[n]);return t[10]=new H().makeRotationFromQuaternion(e.hq).setPosition(e.hb),t}var t3=null,n3=6,r3=[[.03,.08],[.046,.15],[.036,.085]];function i3(e,t){let n=t&1,r=t>>1,i=e.hip.clone().sub(e.neck).normalize(),[a,o,s]=r===0?[e.el[n],e.el[n].clone().sub(e.sh[n]),e.wr[n].clone().sub(e.el[n])]:r===1?[e.hp[n],i,e.kn[n].clone().sub(e.hp[n])]:[e.sh[n],i,e.el[n].clone().sub(e.sh[n])];return o.normalize(),s.normalize(),{o:a,ax:o.clone().add(s).normalize(),inn:s.clone().sub(o).normalize(),bend:o.angleTo(s),k:r}}var a3=`uniform vec4 uFp[6],uFr[6],uFi[6];uniform vec3 uFa[6];out vec4 vF;out vec3 vK;in vec3 color,aC2;in vec2 aM;in vec4 aI,aW;in float aZ;uniform mat4 uBn[11];uniform vec3 uKn[2],uTh[6];uniform vec4 uHm;uniform float uFlap;out vec3 vW,vN,vC,vC2,vP,vO;out vec2 vM;out float vZ;void main(){vO=normal;mat4 b=uBn[int(aI.x)]*aW.x+uBn[int(aI.y)]*aW.y+uBn[int(aI.z)]*aW.z+uBn[int(aI.w)]*aW.w;vec3 p=position;
 if(aM.y<.5){float f=sin(uTime*19.+position.y*34.+position.x*21.)*.5+sin(uTime*31.+position.z*41.)*.5;p+=normal*uFlap*(.0022*f+.0012);}
 vec3 mp=(b*vec4(p,1.)).xyz,mn=mat3(b)*normal;
 /* 夾克碰到抬高的大腿時被頂到外面，下襬才會搭在腿上，不會讓短褲戳穿。uTh＝髖、膝、往肚子的方向，左右各一組 */
 if(abs(aM.x-.82)<.01&&aI.x<1.5)for(int i=0;i<2;i++){vec3 A=uTh[i*3],D=uTh[i*3+1]-A,e=mp-A;float L=length(D);D/=L;float t=clamp(dot(e,D),-.02,L*.8),R=mix(.113,.098,sat(t/(L*.8)))-.020*smoothstep(.25,.6,-dot(normal,uHm.xyz))*smoothstep(.030,.012,dot(position,uHm.xyz)-uHm.w);vec3 r=e-D*t;float l=length(r);if(l<R){vec3 q=normalize(r+uTh[i*3+2]*.075*(1.-l/R)+1e-5);float k=R-l;mp=A+D*t+q*(R+l*.03);mn=normalize(mix(normalize(mn),q,.75*smoothstep(0.,.035,k)));}}
 /* 短褲在夾克底下的部分縮進去，不然會從下襬上方戳出一排裂縫 */if(abs(aM.x-.86)<.01){float pw=dot(aW,vec4(lessThan(aI,vec4(.5))));mp-=normalize(mn)*.014*pw*pw*smoothstep(.012,.050,dot(position,uHm.xyz)-uHm.w);}
 vec4 w=modelMatrix*vec4(mp,1.);vW=w.xyz;vN=mat3(modelMatrix)*mn;vC=color;vC2=aC2;vP=position;vM=aM;vF=vec4(0);float bw=0.,kd=9.;for(int j=0;j<6;j++){vec3 e=position-uFp[j].xyz;if(j>1&&position.x*uFp[j].x<0.)continue;float r=uFi[j].w,g=uFp[j].w*exp(-dot(e,e)/(r*r))*smoothstep(-.35,.35,dot(e,uFi[j].xyz)/r);if(g>bw){bw=g;vF=vec4(uFa[j],g);vK.x=dot(e,uFr[j].xyz)/uFr[j].w;}}vF.xyz=mat3(modelMatrix)*vF.xyz;for(int j=0;j<2;j++)kd=min(kd,length(position-uKn[j]));vK.y=kd;vK.z=0.;vZ=aZ;gl_Position=projectionMatrix*viewMatrix*w;}`,o3=`in vec4 vF;in vec3 vK;in vec3 vW,vN,vC,vC2,vP,vO;in vec2 vM;in float vZ;
     /* 布料的起伏：小皺加大皺。k 是布面座標 */
     vec3 cb(vec2 k,vec3 n,vec3 t){vec2 e=vec2(.02,0.),f=vec2(.012,0.),q=k*.31+.4;vec3 b=cross(n,t);float w=nz(k).r,v=nz(q).g;return (t*(w-nz(k+e.xy).r)+b*(w-nz(k+e.yx).r))*1.1+(t*(v-nz(q+f.xy).g)+b*(v-nz(q+f.yx).g))*2.0;}
 uniform vec3 uKn[2],uAk[2];uniform float uEye;void main(){if(distance(vW,uCam)<uEye)discard;/* 第一人稱：貼著眼睛的領口切掉，其餘的軀幹手腳都在 */vec3 n=normalize(vN),v=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;vec3 Ng=n;float fw=max(fwidth(vZ),1e-5),k2=smoothstep(-fw,fw,vZ);vec3 a=mix(vC,vC2,k2);bool skin=vM.y>.5&&k2<.5,sock=vM.y>.5&&!skin;/* 繞小腿骨一圈的角度當座標：直接投影的話，側面會繞成指紋；用法線算會被皺褶帶歪。兩個接縫錯開，挑變化小的那個 */int li=vP.x>0.?1:0;vec3 la=normalize(uKn[li]-uAk[li]),lx=normalize(cross(la,vec3(0,0,1))),lp=vP-uAk[li];float h1=atan(dot(lp,lx),dot(lp,cross(lx,la)))/6.2832,h2=fract(h1),hu=fwidth(h1)<=fwidth(h2)+1e-3?h1:h2;float dist=distance(vW,uCam),r=vM.x;Surf s;s.trans=vec3(0);s.metal=0.;s.emi=vec3(0);
  vec4 q=nz(vP.xy*2.1+vP.zz*1.3),q2=nz(vP.zy*5.3+vP.xx*2.7);
  if(skin){a*=vec3(.95,.94,.93)+vec3(.10,.11,.12)*q2.r;a=mix(a,a*vec3(1.05,.93,.90),smoothstep(.45,.8,q.g)*.5);r=.46+.12*q2.g;
   /* 皮膚：毛孔起伏、膝蓋泛紅帶橫紋、朝前朝上的地方曬得深，小腿有細毛 */float nr=1.-smoothstep(1.2,4.,dist);vec3 t=normalize(cross(n,vec3(.1,1.,.2)));float kr=exp(-vK.y*vK.y/.0042);a=mix(a,a*vec3(1.10,.80,.72),kr*(.45+.4*q2.b));a*=mix(1.,.80,smoothstep(.1,.9,-vO.z*.7+vO.y*.6+.25*(q.b-.5)));n=normalize(n+cb(vP.zy*vec2(9.,9.)+vP.x*3.,n,t)*.10*nr);float hl=smoothstep(.56,.70,nz(vec2(hu*3.,vP.y*.95+q.b*.06)).a)*smoothstep(.055,.11,vK.y)*step(vP.y,.75);a*=1.-.19*hl*nr;float ln=smoothstep(.30,.0,abs(fract(vP.y*62.+(q2.g-.5)*2.2)-.5))*kr*nr;a*=1.-.07*ln;r+=.10*hl+.05*q2.a;}
  else{/* 前後面用 xy、側面用 zy 投影：只用一種再斜拉，胸口與背後會出現絨毛般的斜刮痕 */vec3 t=normalize(cross(n,vec3(.1,1.,.2)));n=normalize(n+(sock?.22:1.)*mix(cb(vP.zy*vec2(3.2,4.)+vP.x*.6,n,t),cb(vP.xy*vec2(3.2,4.)+vP.z*.6+.37,n,t),smoothstep(.40,.75,abs(vO.z))));float near=1.-smoothstep(1.5,5.,dist);vec2 wv=vec2(vP.x+vP.z*.7,vP.y-vP.z*.4)*900.;a*=1.+near*(1.-smoothstep(.35,1.1,max(fwidth(wv.x),fwidth(wv.y))))*.10*sin(wv.x)*sin(wv.y);a*=.87+.24*q.g;a=mix(a,a*vec3(1.10,1.04,.92)+vec3(.006,.005,.003),smoothstep(.45,.75,q2.r));/* 縫線：配色交界留一道暗槽 */a*=1.-.45*smoothstep(.0035,.0008,abs(vZ))*near;r=.97;
   if(sock){/* 襪子：直向羅紋，襪口一道色條 */float w=hu*46.,g=(1.-smoothstep(.25,.8,fwidth(w)))*near;a*=1.-.34*g*smoothstep(.1,.9,.5+.5*cos(6.2832*w));a*=1.-.06*near*smoothstep(.3,.5,abs(fract(vP.y*260.)-.5))*(1.-smoothstep(.3,.9,fwidth(vP.y*260.)));a=mix(a,vec3(.060,.105,.100),smoothstep(-fw,fw,min(vZ-.0050,.0092-vZ)));}
   if(vF.w>.004){float ph=vK.x+(nz(vP.xy*1.3+vP.z*.9).r-.5)*1.6+(q2.g-.5)*.12,cw=.5+.5*cos(6.2832*ph),am=vF.w*(1.-smoothstep(6.,14.,dist))*(.55+.9*nz(vP.zy*2.7+vP.x).b);n=normalize(n+vF.xyz*min(am,.62)*2.9*cw*sin(6.2832*ph));a*=1.-.26*min(am,1.)*(1.-cw)*(1.-cw);}}
  if(!skin)n=normalize(mix(Ng,n,.42+.58*smoothstep(.05,.55,dot(Ng,uSunDir))));/* 光斜著掃過時，起伏會變成潑墨般的黑斑 */
  /* 騎過濕地的泥：靠近鞋口是一片髒漬，往上只有零星幾滴。斑點一多就像豹紋 */{float lw=smoothstep(.31,.04,vP.y),m1=nz(vec2(vP.z*1.9+vP.x*2.3,vP.y*1.5)).a,m2=nz(vP.zy*vec2(3.4,2.9)+vP.xx*2.7).b;float sp=smoothstep(.70,.75,m1*.50+m2*.42+lw*.05)*smoothstep(.42,.10,vP.y),fl=smoothstep(.15,.95,lw*1.15+(m1-.5)*.9);a=mix(a,vec3(.150,.108,.068),fl*.62);a=mix(a,vec3(.125,.090,.055),sp*.8);r=mix(r,.95,max(sp,fl));}
  s.alb=a;s.n=n;s.rough=r;s.ao=.60+.40*smoothstep(-.9,.6,n.y+.25);/* 幾何法線先收到 0，明暗交界就不會露出陰影貼圖的鋸齒 */
  float gl=dot(Ng,uSunDir),fs=farShade(vW)*csm(vW+Ng*(skin?.014:.026),Ng,dist);s.shade=fs*smoothstep(.0,.24,gl);vec3 c=light(s,vW);if(skin)c+=a*vec3(.26,.085,.05)/PI*uSunCol*fs*smoothstep(-.22,.10,gl)*(1.-smoothstep(.10,.50,gl))*.13;/* 皮下散射：交界帶微紅 */float rim=pow(1.-max(dot(n,v),0.),3.);c+=rim*a*ambient(-v)*(skin?.25:.7);if(!skin){c=mix(c,a*(max(dot(n,uSunDir),0.)/PI*uSunCol*s.shade+ambient(n)*s.ao),.72);c=min(c,a*6.+.006*uSunCol);}/* 深色布的鏡面項比本色還亮，會像皮革，只留兩成多 *//* 布料沒有鏡面反光，掠射角不准超過漫射 *//* 布的亮邊只留窄窄一圈，跟著織紋深淺；鋪太寬會像皮褲 */float ez=1.-sat(dot(Ng,v));c+=backRim(a,Ng,v,rimShade(vW,Ng,v,dist))*(skin?2.:3.*smoothstep(.38,.92,ez)*(.55+.9*q2.a*q.b+.25*q2.r));oC=vec4(aerial(glint(c),vW),1.);}`,s3=class{constructor(e,t,n){if(!t3){let n=function(e,t){let n={p:[],n:[],c:[],c2:[],z:[],m:[],bi:[],bw:[],core:[],limb:[],fp:[]},r=(e,t,r,i,a,o,s)=>{let c=n.p.length/3,l=new hi(t),u=new hi(r),d=[];for(let t=0;t<e.p.length;t+=3){let r=e.p[t],c=e.p[t+1],f=e.p[t+2];n.p.push(r,c,f),n.n.push(e.n[t],e.n[t+1],e.n[t+2]);let p=s?C4(s,r,c,f,e.n[t],e.n[t+1],e.n[t+2]):1;n.c.push(l.r*p,l.g*p,l.b*p),n.c2.push(u.r*p,u.g*p,u.b*p),n.z.push(i(r,c,f)),n.m.push(a[0],a[1]);let m=o(r,c,f).filter(e=>e[1]>.004).sort((e,t)=>t[1]-e[1]).slice(0,4),h=0;for(let e of m)h+=e[1];for(let e=0;e<4;e++)n.bi.push(m[e]?m[e][0]:0),n.bw.push(m[e]?m[e][1]/h:0);let g=0;for(let e of m)e[0]>1&&e[0]<10&&(g+=e[1]/h);d.push(g>.985?2:+(g>.5))}for(let t=0;t<e.ix.length;t+=3){let r=e.ix[t],i=e.ix[t+1],a=e.ix[t+2];(d[r]&&d[i]&&d[a]?n.limb:n.core).push(r+c,i+c,a+c),d[r]+d[i]+d[a]===6&&n.fp.push(r+c,i+c,a+c)}},i=e.hip,a=e.neck,o=a.clone().sub(i).normalize(),s=a.distanceTo(i),c=Z(1,0,0),l=c.clone().cross(o).negate();l.z<0&&l.negate();let u=(e,t,n)=>i.clone().addScaledVector(c,e).addScaledVector(o,t*s).addScaledVector(l,n),d=(e,t,n)=>{let r=e-i.x,a=t-i.y,c=n-i.z;return[r,(r*o.x+a*o.y+c*o.z)/s,r*l.x+a*l.y+c*l.z]},f=(e,t,n)=>{let r=t.clone().sub(e),i=n.clone().sub(t),a=r.length(),o=i.length();return r.normalize(),i.normalize(),(n,s,c)=>{let l=((n-e.x)*r.x+(s-e.y)*r.y+(c-e.z)*r.z)/a,u=((n-t.x)*i.x+(s-t.y)*i.y+(c-t.z)*i.z)/o,d=K((l-1)*a/.12+u*o/.12+.5);return q(Math.min(l,1.15),1+Math.max(u,-.15),d)}},p=[0,1].map(t=>f(e.sh[t],e.el[t],e.wr[t])),m=[0,1].map(t=>f(e.hp[t],e.kn[t],e.ak[t])),h=y4(u(0,-.03,.012),u(0,.3,.03),c,l,.16,.126,.152,.116),g=y4(u(0,.3,.034),u(0,.74,.04),c,l,.15,.116,.166,.118),_=y4(u(0,.74,.03),u(0,.93,.004),c,l,.15,.104,.092,.07),v=[-1,1].map(e=>v4(u(e*.085,.74,.092),Z(.075,.085,.06))),y=[0,1].map(t=>_4(u((t?1:-1)*.045,.95,.004),e.sh[t].clone().addScaledVector(o,.006),.062,.066)),b=[0,1].map(t=>_4(e.sh[t],T4(e.sh[t],e.el[t],.3),.0625,.054)),x=(e,t,n)=>{let r=Q(h(e,t,n),g(e,t,n),.07);return r=Q(r,_(e,t,n),.07),r=Q(r,v[0](e,t,n),.05),r=Q(r,v[1](e,t,n),.05),r=Q(r,y[0](e,t,n),.055),Q(r,y[1](e,t,n),.055)},S=[0,1].map(t=>{let n=e.sh[t],r=e.el[t],i=e.wr[t],a=_4(T4(n,r,.15),r,.0525,.0395),o=_4(r,T4(r,i,.95),.0415,.0335),s=v4(T4(n,r,.46),Z(.0505,.0505,.0505));return(e,n,r)=>Q(Q(Q(b[t](e,n,r),a(e,n,r),.04),o(e,n,r),.035),s(e,n,r),.05)}),C=(e,t,n)=>{let r=v0(e,t,n);return Math.exp(-r*r*14)},w=(t,n,r,i,a)=>{let o=a<1?T4(e.sh[t],e.el[t],K(a)):T4(e.el[t],e.wr[t],K(a-1)),s=Math.atan2((n-o.x)*(t?1:-1),i-o.z+(r-o.y)*.4);return(.22+.95*Math.exp(-(((a-.98)/.22)**2))+.75*Math.exp(-(((a-1.78)/.14)**2))+.55*Math.exp(-(((a-.12)/.18)**2)))*(C(a*4.1+s*.42,Math.cos(s)*.62+t*5,31)-.45)*.0088},T=v4(i.clone().add(Z(0,.01,.012)),Z(.147,.115,.122)),E=[-1,1].map(e=>v4(i.clone().add(Z(e*.062,-.006,.044)),Z(.086,.098,.088))),D=(e,t,n)=>Q(Q(T(e,t,n),E[0](e,t,n),.05),E[1](e,t,n),.05),O=v4(i.clone().add(Z(0,-.03,.01)),Z(.176,.112,.112)),k=(e,t,n)=>{let r=Q(x(e,t,n),Q(D(e,t,n),O(e,t,n),.03)-.011,.05),i=S[0](e,t,n),a=S[1](e,t,n),o=Q(Q(r,i,.052),a,.052);if(Math.abs(o)<.03){let[s,c,l]=d(e,t,n),u=i<a?0:1,f=Math.min(i,a),m=p[u](e,t,n),h=K(.5+(r-f)/.05);if(h>0&&(o-=w(u,e,t,n,m)*h),h<1){let e=K(-l*9),t=Math.exp(-(((c-.16)/.2)**2));o-=(1-h)*((C(c*7.5+Math.abs(s)*3,s*5+3,33)-.45)*.0085*(e*t*1.5+.28)+(C(c*4-Math.abs(s)*12,l*5,34)-.5)*.005*Math.exp(-(((c-.62)/.2)**2))),o-=(1-h)*.01*Math.exp(-(((c-.03)/.055)**2)),o+=(1-h)*.006*Math.exp(-(((c+.075)/.025)**2))}m>1.8&&(o+=h*.004*J(1.82,1.86,m))}return o},A=_4(u(0,.9,-.004),e.nk1,.067,.066),j=_4(u(0,.9,-.004),T4(e.nk1,e.nk2,.8),.0585,.0585),ee=e.nk1.clone().sub(a).normalize(),M=e.nk1.clone().addScaledVector(ee,-.002),N=(e,t,n)=>{let r=Q(k(e,t,n),A(e,t,n),.022);r=g4(r,(e-M.x)*ee.x+(t-M.y)*ee.y+(n-M.z)*ee.z,.006),r=g4(r,-j(e,t,n),.005);let i=d(e,t,n)[1];return r=g4(r,(-.115-i)*s,.006)},te=e.sd.clone().cross(a.clone().sub(e.mid).normalize()).normalize(),ne=a.clone().sub(e.mid).normalize(),P=e.mid.clone().lerp(a,.16).addScaledVector(te,.098),F=b4(Z(0,0,.072),Z(.118,.18,.062),.052),re=(t,n,r)=>{let i=t-P.x,a=n-P.y,o=r-P.z;return F(i*e.sd.x+a*e.sd.y+o*e.sd.z,i*ne.x+a*ne.y+o*ne.z,i*te.x+a*te.y+o*te.z)},ie=v4(Z(0,1.028-n2,.325),Z(.074,.026,.137)),I=v4(e.hb.clone().add(Z(0,.06,-.03)),Z(.058,.062,.078)),L=e=>J(.02,.7,e);r(S4(N,Z(-.42,Math.min(e.wr[0].y,i.y)-.16,e.wr[0].z-.1),Z(.42,e.nk1.y+.06,i.z+.22),.0075),t.jacket,t.jacket2,(e,t,n)=>{let r=e<0?0:1,i=p[r](e,t,n),[,a,o]=d(e,t,n),c=S[r](e,t,n),l=J(0,1,K(.5+(x(e,t,n)-c)/.1));return Math.max(l>.9?(i-1.8)*.26:-.05,q((a-.8-o*.35)*s,(.13-i)*.2,l),(-.075-a)*s)},[.82,0],(e,t,n)=>{let r=x(e,t,n),i=[0,1].map(i=>K(.5+(r-S[i](e,t,n))/.15)*q(.55,1,J(-.06,.42,p[i](e,t,n)))),a=d(e,t,n)[1],o=[],s=1;for(let r of[0,1]){let a=J(.8,1.2,p[r](e,t,n)),c=i[r]*i[r]*(3-2*i[r]);o.push([2+r,c*(1-a)],[4+r,c*a]),s-=c}s=Math.max(0,s);let c=L(a);return o.push([1,s*c],[0,s*(1-c)]),o},(e,t,n)=>Math.min(N(e,t,n),re(e,t,n),I(e,t,n)));let ae=[0,1].map(t=>{let n=e.hp[t],r=e.kn[t],i=e.lf[t],a=_4(T4(n,r,.05),T4(n,r,.92),.089,.0775),o=_4(T4(n,r,.2).addScaledVector(i,.018),T4(n,r,.7).addScaledVector(i,.01),.08,.07);return(e,t,n)=>Q(a(e,t,n),o(e,t,n),.04)}),oe=[0,1].map(t=>_4(T4(e.hp[t],e.kn[t],.5),T4(e.hp[t],e.kn[t],1.05),.058,.0655)),se=[0,1].map(t=>e.kn[t].clone().sub(e.hp[t]).normalize()),ce=[0,1].map(t=>T4(e.hp[t],e.kn[t],.865)),le=[0,1].map(t=>(n,r,i)=>{let a=m[t](n,r,i),o=ae[t](n,r,i),s=T4(e.hp[t],e.kn[t],K(a)),c=Math.atan2(n-s.x,i-s.z);o-=(C(a*5.5+c*.5,Math.cos(c)*1.1+t*7,41)-.45)*.0125*(.45+.9*Math.exp(-(((a-.12)/.2)**2))+.35*J(.5,.85,a));{let e=J(.6,.52,Math.abs(c*(t?1:-1)-1.45))*J(.36,.385,a)*J(.7,.675,a);o-=e*(.003+.003*J(.455,.435,a))}let l=(n-ce[t].x)*se[t].x+(r-ce[t].y)*se[t].y+(i-ce[t].z)*se[t].z;return o=g4(o,l,.006),g4(o,-oe[t](n,r,i),.004)}),ue=(e,t,n)=>Q(D(e,t,n)+.014*J(-.095,-.035,d(e,t,n)[1]),Math.min(le[0](e,t,n),le[1](e,t,n)),.045),de=(e,t,n)=>{let r=D(e,t,n),i=[0,1].map(i=>{let a=K(.5+(r-ae[i](e,t,n))/.085);return a*a*(3-2*a)*(e*(i?1:-1)>-.03)}),a=i[0]+i[1]>1?1/(i[0]+i[1]):1;return[[6,i[0]*a],[7,i[1]*a],[0,Math.max(0,1-(i[0]+i[1])*a)]]},fe=Math.min(e.kn[0].y,e.kn[1].y),pe=Math.min(e.kn[0].z,e.kn[1].z);r(S4(ue,Z(-.24,fe-.12,pe-.14),Z(.24,i.y+.15,i.z+.19),.0075),t.short,t.short2,(t,n,r)=>{let i=t<0?0:1,a=m[i](t,n,r);return Math.max((a-.825)*.425,.012-Math.abs(Math.atan2(r-T4(e.hp[i],e.kn[i],K(a)).z,Math.abs(t)-.088))*.05-.004)},[.86,0],de,(e,t,n)=>Math.min(ue(e,t,n),ie(e,t,n),N(e,t,n)));for(let n of[0,1]){let i=e.hp[n],a=e.kn[n],o=e.ak[n],s=e.lf[n],c=n?1:-1,l=o.clone().sub(a).normalize(),u=s.clone().addScaledVector(l,-s.dot(l)).normalize().negate(),d=Z(c,0,0),f=_4(T4(i,a,.62),T4(i,a,.97),.066,.053),p=v4(a.clone().addScaledVector(s,.01),Z(.049,.052,.05)),h=v4(a.clone().addScaledVector(s,.036),Z(.027,.031,.024)),g=_4(T4(a,o,.06),T4(a,o,.95),.046,.0325),_=_4(T4(a,o,.2).addScaledVector(u,.019).addScaledVector(d,.006),T4(a,o,.4).addScaledVector(u,.02),.04,.038),v=_4(T4(a,o,.24).addScaledVector(u,.017).addScaledVector(d,-.012),T4(a,o,.46).addScaledVector(u,.013),.036,.029),y=[-1,1].map(e=>v4(o.clone().add(Z(e*.023,.004,0)),Z(.011,.014,.012))),b=_4(T4(a,o,.55).addScaledVector(u,.012),o.clone().addScaledVector(u,.015),.026,.013),x=_4(o,o.clone().addScaledVector(l,.018),.032,.029),S=(e,t,r)=>{let i=Q(f(e,t,r),p(e,t,r),.035);i=Q(i,h(e,t,r),.022),i=Q(i,g(e,t,r),.03),i=Q(i,_(e,t,r),.03),i=Q(i,v(e,t,r),.024),i=Q(i,b(e,t,r),.02),i=Q(i,x(e,t,r),.02),i=Q(i,y[0](e,t,r),.012),i=Q(i,y[1](e,t,r),.012);let a=m[n](e,t,r);if(a>1.5){let e=J(1.555,1.568,a);i-=e*(.0028+.0018*Math.exp(-(((a-1.585)/.02)**2))+.0012*J(1.72,1.8,a)*Math.sin(a*150))}return i},C=T4(i,a,.6);r(S4(S,C.clone().min(a).min(o).addScalar(-.1),C.clone().max(a).max(o).addScalar(.1),.0062),t.skin,t.sock,(e,t,r)=>(m[n](e,t,r)-1.561)*.415,[.52,1],(e,t,r)=>{let i=J(.84,1.16,m[n](e,t,r));return[[6+n,1-i],[8+n,i]]},(e=>(t,n,r)=>Math.min(S(t,n,r),e(t,n,r)))(_4(T4(i,a,.5),T4(i,a,.855),.088,.079)))}{let n=u(0,.93,.006),i=e.nk1,a=e.nk2,o=_4(n,a,.0505,.0475),s=[-1,1].map(e=>_4(T4(n,i,.5).add(Z(e*.018,0,0)).addScaledVector(l,-.04),a.clone().add(Z(e*.046,.01,.01)),.01,.012)),c=(e,t,n)=>{let r=o(e,t,n);return r=Q(r,s[0](e,t,n),.02),Q(r,s[1](e,t,n),.02)};r(S4(c,n.clone().min(a).addScalar(-.09),n.clone().max(a).addScalar(.09),.0065),t.skin,t.skin,()=>-1,[.52,1],(e,t,r)=>{let i=J(.25,.95,K(((e-n.x)*(a.x-n.x)+(t-n.y)*(a.y-n.y)+(r-n.z)*(a.z-n.z))/n.distanceToSquared(a)));return[[1,1-i],[10,i]]},(e,t,n)=>Math.min(c(e,t,n),I(e,t,n),A(e,t,n)))}let me=(e,t,n,i,a=0,o=44,s=x)=>{let c=new ol(e),l=[],u=[];for(let e=0;e<=o;e++){let t=c.getPoint(e/o),n;for(let e=0;e<6;e++){n=x4(s,t.x,t.y,t.z,.004);let e=s(t.x,t.y,t.z)-a;s===x&&(t.x-=n[0]*e),t.y-=n[1]*e,t.z-=n[2]*e}l.push(t),u.push(Z(...n))}for(let e=0;e<(s===x?4:14);e++)for(let e=1;e<o;e++)l[e].lerp(l[e-1].clone().add(l[e+1]).multiplyScalar(.5),.5),u[e].lerp(u[e-1].clone().add(u[e+1]).multiplyScalar(.5),.5).normalize();s===x&&l.forEach((e,t)=>{for(let t=0;t<4;t++){let t=x4(s,e.x,e.y,e.z,.004),n=s(e.x,e.y,e.z)-a;e.x-=t[0]*n,e.y-=t[1]*n,e.z-=t[2]*n}});let f={p:[],n:[],ix:[]};l.forEach((e,r)=>{let i=l[Math.min(o,r+1)].clone().sub(l[Math.max(0,r-1)]).normalize(),a=u[r],s=i.clone().cross(a).normalize();for(let i=0;i<12;i++){let o=i/12*Math.PI*2,c=Math.sign(Math.cos(o))*Math.abs(Math.cos(o))**.45,l=Math.sign(Math.sin(o))*Math.abs(Math.sin(o))**.6,u=e.clone().addScaledVector(s,c*t).addScaledVector(a,l*n);f.p.push(u.x,u.y,u.z);let d=s.clone().multiplyScalar(c*n*1.5).addScaledVector(a,l*t*.6).normalize();if(f.n.push(d.x,d.y,d.z),r){let e=(r-1)*12+i,t=(r-1)*12+(i+1)%12;f.ix.push(e,e+12,t,t,e+12,t+12)}}}),r(f,i,i,()=>-1,[.9,0],(e,t,n)=>{let r=L(d(e,t,n)[1]);return[[1,r],[0,1-r]]})};for(let e of[-1,1])me([u(e*.075,.8,.16),u(e*.088,.93,.1),u(e*.098,.985,.01),u(e*.104,.86,-.1),u(e*.108,.66,-.13),u(e*.128,.47,-.1),u(e*.16,.4,.01),u(e*.128,.4,.115),u(e*.085,.4,.15)],.025,.0042,t.strap,.01);return me([u(-.105,.7,-.12),u(0,.69,-.14),u(.105,.7,-.12)],.009,.003,t.strap,.012,20),me([u(0,1,-.1),u(0,.85,-.12),u(0,.6,-.14),u(0,.32,-.14),u(0,.115,-.14)],.0045,.003,1842206,.005,40,N),n}(e,t),r=e=>{let t=new mo;return t.setIndex(e),t},i={position:[n.p,3],normal:[n.n,3],color:[n.c,3],aC2:[n.c2,3],aZ:[n.z,1],aM:[n.m,2],aI:[n.bi,4],aW:[n.bw,4]},a=r(n.core),o=r(n.limb),s=r(n.fp);for(let e in i){let t=new U(i[e][0],i[e][1]);a.setAttribute(e,t),o.setAttribute(e,t),s.setAttribute(e,t)}t3={core:a,limb:o,fp:s,hem:(()=>{let t=e.neck.clone().sub(e.hip),n=t.length();return t.normalize(),new er(t.x,t.y,t.z,e.hip.dot(t)-.115*n)})(),inv:e3(e).map(e=>e.invert()),n:n.p.length/3}}this.B=t3.inv.map(()=>new H),t3.f0||(t3.f0=Array.from({length:n3},(t,n)=>i3(e,n)),t3.kn=e.kn.map(e=>e.clone()),t3.ak=e.ak.map(e=>e.clone()));let r=e=>t3.f0.map((t,n)=>{let r=e(t,n);return new er(r[0].x,r[0].y,r[0].z,r[1])}),i=this.u={uFp:{value:r(e=>[e.o,0])},uFr:{value:r(e=>[e.ax,r3[e.k][0]])},uFi:{value:r(e=>[e.inn,r3[e.k][1]])},uFa:{value:t3.f0.map(e=>e.ax.clone())},uKn:{value:t3.kn},uAk:{value:t3.ak},uHm:{value:t3.hem},uTh:{value:Array.from({length:6},()=>Z(0,0,0))},uBn:{value:this.B},uFlap:{value:0},uEye:{value:0}},a=iv({vs:a3,fs:n||o3,uniforms:i,side:2,...n?{transparent:!0,depthWrite:!1}:{}});a.shadowMat=iv({vs:a3,fs:`void main(){oC=vec4(0);}`,uniforms:i,side:1}),this.core=new _s(t3.core,a),this.limb=new _s(t3.limb,a),this.fp=new _s(t3.fp,a),this.fp.visible=!1,this.meshes=[this.core,this.limb,this.fp],this.meshes.forEach(e=>e.frustumCulled=!1)}pose(e,t){e3(e).forEach((e,t)=>this.B[t].multiplyMatrices(e,t3.inv[t])),this.u.uFlap.value=t;let n=e.neck.clone().sub(e.hip).normalize();for(let t of[0,1]){let r=this.u.uTh.value,i=e.kn[t].clone().sub(e.hp[t]).normalize();r[t*3].copy(e.hp[t]),r[t*3+1].copy(e.kn[t]),r[t*3+2].copy(n).addScaledVector(i,.35).addScaledVector(i,-n.clone().addScaledVector(i,.35).dot(i)).normalize()}for(let t=0;t<n3;t++){let n=i3(e,t),r=n.k;this.u.uFa.value[t].copy(n.ax),this.u.uFp.value[t].w=r===0?J(.25,1.5,n.bend):r===1?J(.75,2,n.bend):.55*J(.6,1.7,n.bend)}}},c3={},l3=(e,t)=>c3[e]||=t(),u3=(e,t,n,r,i,a)=>{let o=w4(S4(e,Z(...t),Z(...n),r));if(i){let e=o.attributes.position,t=o.attributes.normal,n=[],r={};for(let o=0;o<e.count;o++){let s=e.getX(o),c=e.getY(o),l=e.getZ(o),u=i(s,c,l),d=a?C4(a,s,c,l,t.getX(o),t.getY(o),t.getZ(o)):1,f=r[u]||=new hi(u);n.push(f.r*d,f.g*d,f.b*d)}o.setAttribute(`color`,new U(n,3))}return o},$=(e,t,n=0)=>Z(n,t-n2,-e),d3=$(-i2,n2),f3=$(i2,n2),p3=$(-.14,.335),m3=$(-.165,.43),h3=$(.319,.836),g3=$(.272,.94),_3=Z(0,.914,.407),v3=Z(0,.407,-.914),y3=.17,b3=.14*.22,x3=.0286,S3=3234382,C3=1513498,w3=0xa9adb0,T3=1907739;function E3(e){let t=new p2;p0(e?3:4);let n=new rd(n2-.031,.029,14,88);n.rotateY(Math.PI/2),t.add(n,{color:T3,rough:.92});let r=new rd(.303,.011,8,88);r.scale(1,1,1.5),r.rotateY(Math.PI/2),t.add(r,{color:2237478,rough:.35,metal:.2});for(let e=0;e<76;e++){let n=e/76*Math.PI*2;new ln().setFromAxisAngle(Z(1,0,0),n);let r=(e,r,i,a,o,s=0)=>{let c=new ln().setFromAxisAngle(Z(1,0,0),n+s);t.box(Z(e,r,0).applyQuaternion(c),Z(i,a,o),{color:2105118,rough:.95},c)};e&1?(r(.007,n2-.001,.01,.008,.013),r(-.007,n2-.001,.01,.008,.013)):r(0,n2-.001,.018,.007,.01),r(.0225,n2-.0125,.009,.01,.015,.02),r(-.0225,n2-.0125,.009,.01,.015,.02)}for(let e=0;e<28;e++){let n=e&1?1:-1,r=e/28*Math.PI*2,i=r+(e>>1&1?.95:-.95),a=Z(n*.029,Math.cos(i)*.027,Math.sin(i)*.027),o=Z(n*.004,Math.cos(r)*.298,Math.sin(r)*.298);t.tube(a,o,95e-5,95e-5,{color:0x9a9da0,rough:.3,metal:.9},5),t.tube(o.clone().multiplyScalar(.955),o,.0021,.0019,{color:3816510,rough:.4,metal:.6},5)}t.tube(Z(-.05,0,0),Z(.05,0,0),.014,.014,{color:C3,rough:.3,metal:.5},16);for(let e of[-1,1])t.tube(Z(e*.026,0,0),Z(e*.031,0,0),.031,.031,{color:C3,rough:.3,metal:.5},20);{let n=new bl,r=e?.09:.08;for(let e=0;e<=48;e++){let t=e/48*Math.PI*2,i=r-(e%4<2?0:.004);e?n.lineTo(Math.cos(t)*i,Math.sin(t)*i):n.moveTo(i,0)}let i=new yl;i.absarc(0,0,r-.017,0,7,!0),n.holes.push(i);let a=new wu(n,{depth:.0018,bevelEnabled:!1});a.rotateY(Math.PI/2),a.translate(-.044,0,0),t.add(a,{color:0xb8bbbd,rough:.28,metal:1});for(let e=0;e<6;e++){let n=e/6*Math.PI*2;t.tube(Z(-.043,Math.cos(n)*.02,Math.sin(n)*.02),Z(-.043,Math.cos(n+.5)*(r-.015),Math.sin(n+.5)*(r-.015)),.0032,.0024,{color:2369322,rough:.4,metal:.8},6)}}return t}var e6=class{constructor(){let e=this.root=new ci;this.meshes=[];let t=(e,t,n)=>{let r=new _s(e,t);return r.frustumCulled=!1,n.add(r),this.meshes.push(r),r};this.mPaint=v2({mud:.5,clear:1,deco:1}),this.mPaint2=v2({mud:.5,clear:1,deco:2}),this.mPart=v2({mud:.35}),this.mTire=v2({mud:.85}),this.mSkin=v2({}),this.mCloth=v2({cloth:1,side:2});{let n=new p2,r={color:S3,rough:.32,metal:.25};$(.312,.852);let i=[$(.3,.862),$(.17,.64),$(0,.43),$(-.115,.358)],a=(e,t,n=0,r=1,i=0,a=1)=>{let o=new ol(e),s=[],c=[],l=[];for(let e=0;e<=28;e++){let u=n+(r-n)*e/28,d=o.getPoint(u),f=o.getTangent(u),p=Z(1,0,0),m=f.clone().cross(p).normalize(),[h,g]=t(u);for(let e=0;e<=16;e++){let t=(i+(a-i)*e/16)*Math.PI*2,n=Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**.72,r=Math.sign(Math.sin(t))*Math.abs(Math.sin(t))**.72,o=d.clone().addScaledVector(p,n*h).addScaledVector(m,r*g);s.push(o.x,o.y,o.z);let l=p.clone().multiplyScalar(n/h).addScaledVector(m,r/g).normalize();c.push(l.x,l.y,l.z)}if(e)for(let t=0;t<16;t++){let n=(e-1)*17+t,r=n+16+1;l.push(n,n+1,r,n+1,r+1,r)}}let u=new mo;return u.setAttribute(`position`,new U(s,3)),u.setAttribute(`normal`,new U(c,3)),u.setIndex(l),u};n.add(a(i,e=>[q(.024,.03,e),q(.036,.032,e)]),r),n.add(a(i,e=>{let t=.0022*J(.42,.46,e);return[q(.024,.03,e)+t,q(.036,.032,e)+t]},.42,.97,.54,.96),{color:1316118,rough:.78}),n.add(a([$(.285,.918),$(.1,.835),$(-.08,.755),$(-.228,.7)],e=>[q(.02,.015,e),q(.028,.016,e)]),r),n.add(a([$(-.13,.345),$(-.165,.47),$(-.205,.6),$(-.249,.755)],e=>[q(.03,.018,e),q(.03,.018,e)]),r),n.add(a([$(-.223,.665),$(-.15,.7),$(-.05,.765)],()=>[.011,.011]),r),n.tube($(.318,.836),g3,.029,.026,r,22),n.tube($(.3215,.829),$(.3165,.841),.031,.031,{color:C3,rough:.3,metal:.6},22),n.tube(g3,g3.clone().addScaledVector(_3,.012),.026,.023,{color:C3,rough:.3,metal:.6},22),n.tube(p3.clone().add(Z(-.045,0,0)),p3.clone().add(Z(.045,0,0)),.026,.026,{color:C3,rough:.35,metal:.5},22),n.tube(m3.clone().add(Z(-.036,0,0)),m3.clone().add(Z(.036,0,0)),.015,.015,{color:w3,rough:.3,metal:.9},18);for(let e of[-1,1])n.curve([$(.01,.452,e*.018),$(.03,.49,e*.024),$(.035,.515,e*.024)],.0095,r,10,8);t(n.build(),this.mPaint,e)}{let n=new p2,r=$(.1,.62).sub($(.02,.505)).normalize(),i=$(.1,.668);n.tube(i.clone().addScaledVector(r,-.03),i.clone().addScaledVector(r,.125),.035,.035,{color:0xd8d6cc,rough:.45},20),n.tube(i.clone().addScaledVector(r,.125),i.clone().addScaledVector(r,.148),.034,.018,{color:0xd8d6cc,rough:.45},20),n.tube(i.clone().addScaledVector(r,.148),i.clone().addScaledVector(r,.168),.013,.01,{color:2829615,rough:.5},14);for(let e of[-1,1])n.curve([i.clone().addScaledVector(r,-.03).add(Z(e*.037,0,0)),i.clone().addScaledVector(r,.03).add(Z(e*.038,0,-.01)),i.clone().addScaledVector(r,.07).add(Z(e*.026,.02,-.022))],.003,{color:C3,rough:.4},12,6);t(n.build(),this.mPart,e)}{this.seat=new ci,e.add(this.seat);let n=new p2,r=$(-.324,1.03),i=$(-.25,.757),a=new p2;a.tube(i,i.clone().lerp(r,.08),.0195,.0195,{color:C3,rough:.4,metal:.5},18),t(a.build(),this.mPart,e),n.tube(i.clone().lerp(r,-.35),r.clone().add(Z(0,-.03,0)),.0152,.0152,{color:2763823,rough:.18,metal:.8},18);for(let e of[-1,1])n.curve([$(-.4,1.005,e*.02),$(-.33,.992,e*.022),$(-.24,1.004,e*.012)],.0035,{color:w3,rough:.3,metal:.9},12,6);let o=new nd(1,28,16),s=o.attributes.position;for(let e=0;e<s.count;e++){let t=s.getX(e),n=s.getY(e),r=s.getZ(e),i=(r+1)/2,a=q(.018,.073,J(.25,.92,i)),o=(n>0?n*.02:n*.03)+.012*J(.6,1,i)-.008*Math.sin(i*Math.PI)-.01*t*t;s.setXYZ(e,t*a,o,r*.135)}o.computeVertexNormals(),n.add(o,{color:1776412,rough:.62,m:new H().makeTranslation(0,1.03-n2,.325)}),t(n.build(),this.mPart,this.seat)}this.swing=new ci,this.swing.position.copy(m3),e.add(this.swing);{let e=new p2,n={color:S3,rough:.32,metal:.25},r=e=>e.clone().sub(m3);for(let t of[-1,1])e.curve([r($(-.165,.43,t*.024)),r($(-.26,.405,t*.04)),r($(-.42,.385,t*.062)),r($(-.575,n2,t*.068))],.0125,n,20,10),e.curve([r($(-.575,n2+.012,t*.067)),r($(-.44,.5,t*.056)),r($(-.32,.605,t*.036)),r($(-.235,.64,t*.026))],.0095,n,20,10),e.tube(r($(-.575,n2,t*.056)),r($(-.575,n2,t*.078)),.015,.013,{color:C3,rough:.35,metal:.6},14);e.curve([r($(-.25,.4075,.0385)),r($(-.33,.3955,.05)),r($(-.42,.385,.062)),r($(-.505,.3755,.0655))],.0142,{color:1316118,rough:.82},18,12),e.tube(r($(-.3,.49,-.04)),r($(-.3,.49,.04)),.009,.009,n,10),e.box(r($(-.505,.44,-.052)),Z(.022,.05,.036),{color:C3,rough:.35,metal:.4}),t(e.build(),this.mPaint2,this.swing)}this.wR=new ci,this.wR.position.copy(d3).sub(m3),this.swing.add(this.wR);{let e=E3(!1);[51,45,39,33,28,24,21,18,16,14,12,10].forEach((t,n)=>{let r=t*.0127/2/Math.PI,i=.024+n*.0033,a=new bl,o=t*2;for(let e=0;e<=o;e++){let t=e/o*Math.PI*2,n=r+(e&1?.0028:-.0022);e?a.lineTo(Math.cos(t)*n,Math.sin(t)*n):a.moveTo(n,0)}let s=new yl;s.absarc(0,0,r*.72,0,7,!0),a.holes.push(s);let c=new wu(a,{depth:.0016,bevelEnabled:!1});c.rotateY(Math.PI/2),c.translate(i,0,0);let l=c.attributes.position,u=[];for(let e=0;e<l.count;e++){let t=q(.018,n&1?.2:.3,J(.8,1,Math.hypot(l.getY(e),l.getZ(e))/r));u.push(t,t*1.02,t*1.05)}c.setAttribute(`color`,new U(u,3)),e.add(c,{rough:.42,metal:1})}),e.tube(Z(.022,0,0),Z(.062,0,0),.024,.017,{color:4474698,rough:.4,metal:.8},20),this.mwR=t(e.build(),this.mTire,this.wR)}{let n=new p2,r={color:C3,rough:.3,metal:.5};n.tube(Z(0,.012,0),Z(0,.128,0),.0215,.0215,r,22),n.tube(Z(0,.124,0),Z(0,.136,0),.0235,.0205,{color:3099203,rough:.3,metal:.6},22),n.tube(Z(0,-.012,0),Z(0,.016,0),.012,.016,{color:w3,rough:.3,metal:.9},16),n.tube(Z(-.026,0,0),Z(.026,0,0),.0075,.0075,{color:w3,rough:.3,metal:.9},14),this.shA=t(n.build(),this.mPart,e);let i=new p2,a={color:2106150,rough:.35,metal:.4};i.tube(Z(0,.084,0),Z(0,.205,0),.0125,.0125,{color:0xc9b277,rough:.15,metal:1},18);for(let e of[-1,1])i.curve([Z(e*.03,0,0),Z(e*.031,.045,0),Z(e*.027,.074,0),Z(0,.088,0)],.0068,a,16,8);i.tube(Z(-.034,0,0),Z(.034,0,0),.0085,.0085,{color:w3,rough:.3,metal:.9},14),this.shB=t(i.build(),this.mPart,e)}{let e=new p2;e.tube(Z(.055,-.02,0),Z(.055,.008,0),.012,.01,{color:C3,rough:.4,metal:.4}),e.tube(Z(.05,0,0),Z(.05,-.075,.012),.008,.006,{color:C3,rough:.4,metal:.4});for(let t of[-.026,-.088])e.tube(Z(.046,t,.006),Z(.052,t,.006),.021,.021,{color:3356218,rough:.5},16);this.mech=t(e.build(),this.mPart,this.swing),this.mech.position.copy($(-.575,n2-.02)).sub(m3)}this.fork=new ci,this.fork.position.copy(h3),e.add(this.fork);let n=e=>e.clone().sub(h3);{let e=new p2,r={color:C3,rough:.35,metal:.35},i=h3.clone().addScaledVector(v3,.012);e.rbox(n(i),Z(.145,.034,.052),.013,r,new ln().setFromUnitVectors(Z(0,1,0),_3));for(let t of[-1,1])e.tube(n(i).add(Z(t*.062,0,0)),n(i).addScaledVector(_3,-.3).add(Z(t*.062,0,0)),.0175,.0175,{color:9206357,rough:.14,metal:1},20);let a=g3.clone().addScaledVector(_3,.03);e.tube(n(g3.clone().addScaledVector(_3,.01)),n(g3.clone().addScaledVector(_3,.052)),.0195,.0195,r,20);let o=a.clone().addScaledVector(v3,.045);e.tube(n(a),n(o),.018,.02,r,16),e.tube(n(o).add(Z(-.026,0,0)),n(o).add(Z(.026,0,0)),.0215,.0215,r,20),this.clamp=o.clone();let s=e=>[Z(0,0,0),Z(e*.05,0,0),Z(e*.12,.019,.004),Z(e*.24,.026,.016),Z(e*.38,.031,.036)].map(e=>e.add(n(o)));for(let t of[-1,1]){e.curve(s(t),.0128,{color:2105892,rough:.38,metal:.3},26,12);let n=s(t),i=n[3].clone().lerp(n[4],.06),a=n[4];e.tube(i,a,.0158,.0158,{color:2302755,rough:.95},16);for(let t=0;t<11;t++){let n=i.clone().lerp(a,(t+.5)/11);e.tube(n.clone().add(Z(-.0035,0,0)),n.clone().add(Z(.0035,0,0)),.0172,.0172,{color:2763048,rough:.95},14)}e.tube(a,a.clone().add(Z(t*.006,0,6e-4)),.0172,.015,r,16);let o=n[3].clone().lerp(n[4],-.18);e.tube(o.clone().add(Z(-t*.008,0,0)),o.clone().add(Z(t*.008,0,0)),.0165,.0165,r,14),e.rbox(o.clone().add(Z(t*.012,-.01,-.028)),Z(.052,.018,.022),.007,r),e.curve([o.clone().add(Z(t*.012,-.012,-.04)),o.clone().add(Z(t*.045,-.018,-.058)),o.clone().add(Z(t*.1,-.019,-.052)),o.clone().add(Z(t*.132,-.018,-.046))],.0042,{color:w3,rough:.3,metal:.8},14,8),t>0&&(e.rbox(o.clone().add(Z(-.012,-.026,.008)),Z(.03,.02,.03),.006,r),e.box(o.clone().add(Z(.006,-.034,.022)),Z(.018,.006,.02),r))}let c=(t,n,r,i)=>e.curve([t,n,r,i],.0024,{color:1052688,rough:.5},20,6),l=n(o);c(l.clone().add(Z(-.185,.012,-.02)),l.clone().add(Z(-.1,.02,-.075)),l.clone().add(Z(-.03,-.06,-.07)),l.clone().add(Z(-.045,-.2,.035))),c(l.clone().add(Z(.185,.012,-.02)),l.clone().add(Z(.1,.025,-.08)),l.clone().add(Z(.02,-.055,-.075)),l.clone().add(Z(.02,-.13,.06))),c(l.clone().add(Z(.19,-.004,0)),l.clone().add(Z(.1,-.012,-.07)),l.clone().add(Z(.01,-.07,-.06)),l.clone().add(Z(-.02,-.14,.06))),this.mFork=t(e.build(),this.mPart,this.fork),this.gripL=[-1,1].map(e=>{let t=s(e);return{s:e,c:t[3].clone().lerp(t[4],.52),d:t[4].clone().sub(t[3]).normalize()}})}this.lower=new ci,this.fork.add(this.lower);{let e=new p2,r={color:1842720,rough:.3,metal:.2},i=n(f3);for(let t of[-1,1]){let a=n(h3).addScaledVector(v3,.012).addScaledVector(_3,-.235).add(Z(t*.062,0,0)),o=i.clone().addScaledVector(v3,-.034).addScaledVector(_3,-.01).add(Z(t*.062,0,0));e.tube(o,a,.02,.0235,r,18),e.tube(a,a.clone().addScaledVector(_3,.008),.0245,.022,{color:789516,rough:.7},18),e.tube(i.clone().add(Z(t*.05,0,0)),i.clone().add(Z(t*.078,0,0)),.014,.014,r,14),e.tube(o,i.clone().add(Z(t*.062,0,0)),.019,.016,r,12)}let a=n(h3).addScaledVector(_3,-.2);e.curve([a.clone().add(Z(-.062,0,0)),a.clone().addScaledVector(v3,.02).addScaledVector(_3,.055).add(Z(-.045,0,0)),a.clone().addScaledVector(v3,.022).addScaledVector(_3,.07),a.clone().addScaledVector(v3,.02).addScaledVector(_3,.055).add(Z(.045,0,0)),a.clone().add(Z(.062,0,0))],.0135,r,24,10),e.box(i.clone().add(Z(-.06,.066,.052)),Z(.024,.052,.034),r),t(e.build(),this.mPart,this.lower);let o=new p2,s=new td(1,1,14,30),c=s.attributes.position;for(let e=0;e<c.count;e++){let t=c.getX(e)*2,n=c.getY(e)+.5,r=q(.62,1.74,n),i=.041*(1-.42*J(.62,1,n))*Math.sqrt(1-.75*J(.93,1,n))*(1-.25*J(.1,0,n)),a=.398-.017*t*t-.006*J(.8,1,n);c.setXYZ(e,t*i,Math.sin(r)*a,Math.cos(r)*a)}s.computeVertexNormals(),o.add(s,{color:1908513,rough:.48});for(let e of[-1,1]){let t=(t,n,r)=>Z(e*r,Math.sin(t)*n,Math.cos(t)*n);o.curve([t(1.16,.4005,.012),t(1.16,.397,.03),t(1.16,.386,.044),t(1.16,.372,.05)],.0032,{color:921102,rough:.5},12,6),o.curve([t(.98,.4005,.01),t(.98,.397,.028),t(1.02,.388,.042),t(1.08,.374,.05)],.0032,{color:921102,rough:.5},12,6)}this.fender=t(o.build(),v2({mud:.8,side:2}),this.lower),this.fender.position.copy(i)}this.wF=new ci,this.wF.position.copy(n(f3)),this.lower.add(this.wF),t(E3(!0).build(),this.mTire,this.wF),this.crank=new ci,this.crank.position.copy(p3),e.add(this.crank);{let e=new p2,n={color:2500651,rough:.3,metal:.55},r=.2032/Math.PI,i=new bl;for(let e=0;e<=64;e++){let t=e/64*Math.PI*2,n=r+(e&1?.003:-.0025);e?i.lineTo(Math.cos(t)*n,Math.sin(t)*n):i.moveTo(n,0)}let a=new yl;a.absarc(0,0,r*.78,0,7,!0),i.holes.push(a);let o=new wu(i,{depth:.0024,bevelEnabled:!1});o.rotateY(Math.PI/2),o.translate(.044,0,0),e.add(o,{color:5593436,rough:.3,metal:1});for(let t=0;t<4;t++){let i=t*Math.PI/2+.6;e.tube(Z(.045,0,0),Z(.045,Math.cos(i)*r*.85,Math.sin(i)*r*.85),.009,.006,n,8)}for(let t of[-1,1])e.tube(Z(t*.062,0,0),Z(t*.072,-.17*t,0),.0135,.0105,{...n,sz:.8},14),e.tube(Z(t*.045,0,0),Z(t*.07,0,0),.016,.016,n,16),e.tube(Z(t*.066,-.17*t,0),Z(t*.083,-.17*t,0),.012,.012,n,14);t(e.build(),this.mPart,this.crank)}this.pedal=[-1,1].map(n=>{let r=new ci;e.add(r);let i=new p2,a={color:3882303,rough:.4,metal:.7};i.tube(Z(-n*.035,0,0),Z(n*.05,0,0),.0055,.0055,{color:w3,rough:.3,metal:1},8);for(let e of[-.046,.046])i.box(Z(0,0,e),Z(.088,.013,.01),a);for(let e of[-.042,0,.042])i.box(Z(e,0,0),Z(.009,.013,.095),a);for(let e of[-.036,-.012,.012,.036])for(let t of[-.046,.046])i.tube(Z(e,.006,t),Z(e,.0105,t),.0018,.0018,{color:w3,rough:.3,metal:1},5);return t(i.build(),this.mPart,r),r});{let t=new p2;for(let e of[-1,1])t.rbox(Z(e*.0024,0,0),Z(.001,.0082,.015),4e-4,{color:5527386,rough:.46,metal:1});t.tube(Z(-.003,0,.006),Z(.003,0,.006),.0036,.0036,{color:4079940,rough:.5,metal:1},6),this.NCH=116,this.chain=new tc(t.build(),this.mPart,this.NCH),this.chain.frustumCulled=!1,e.add(this.chain),this.meshes.push(this.chain)}let r={jacket:0xb0502a,jacket2:3356987,short:3093818,short2:2238251,skin:0xbd9076,sock:0xc9c3b2,pack:5002817,pack2:3423023,pack3:5858377,strap:3422767};this.gloves=this.gripL.map(({s:e,c:n,d:r})=>{let i=new p2;return i.add((e=>l3(`glove`+e,()=>{let t=(t,n,r)=>Z(e*t,n,r),n=t(-.004,.036,.062),r=[.031,.0105,-.0105,-.0315],i=[.0092,.0102,.0104,.01],a=r.map((e,n)=>{let r=i[n],a=n===3,o=t(e,.027,-.013),s=a?t(e-.002,.018,-.04):t(e,.013,-.0325),c=a?t(e-.003,-.004,-.06):t(e,-.013,-.03),l=a?t(e-.003,-.016,-.056):t(e,-.0255,-.01),u=[_4(o,s,r*1.08,r),_4(s,c,r,r*.95),_4(c,l,r*.95,r*.86)];return(e,t,n)=>Q(Q(u[0](e,t,n),u[1](e,t,n),.004),u[2](e,t,n),.004)}),o=r.map((e,n)=>_4(t(e*.55-.002,.032,.05),t(e,.0265,-.01),.015,.0128)),s=r.map((e,n)=>v4(t(e,.0315,-.012),Z(.0088,.0062,.0105))),c=_4(t(-.028,.016,.024),t(.026,.015,.022),.0135,.0125),l=_4(t(-.003,.034,.046),n.clone().add(t(0,.012,.022)),.0265,.029),u=[_4(t(-.03,.022,.036),t(-.047,.006,.014),.0145,.012),_4(t(-.047,.006,.014),t(-.044,-.014,-.006),.0118,.0108),_4(t(-.044,-.014,-.006),t(-.026,-.0245,-.018),.0106,.0092)],d=(e,t,n)=>{let r=l(e,t,n);for(let i of o)r=Q(r,i(e,t,n),.01);r=Q(r,c(e,t,n),.014);let i=Q(Q(u[0](e,t,n),u[1](e,t,n),.008),u[2](e,t,n),.005);r=Q(r,i,.014);let d=9;for(let r of a)d=Math.min(d,r(e,t,n));r=Q(r,d,.007);for(let i of s)r=Q(r,i(e,t,n),.003);return r};return u3(d,[-.085,-.055,-.085],[.085,.085,.125],.003,(e,t,n)=>s.some(r=>r(e,t,n)<.0012)?6181702:n>.068?4934213:2369323,d)}))(e),{rough:.8,m:new H().compose(n,new ln().setFromUnitVectors(Z(e,0,0),r),Z(1,1,1))}),t(i.build(),v2({cloth:.35}),this.fork)}),this.wristL=this.gripL.map(({s:e,c:t})=>t.clone().add(Z(-e*.004,.034,.06))),this.shoe=[-1,1].map(n=>{let r=new ci;return e.add(r),t((e=>l3(`shoe`+e,()=>{let t=(t,n,r)=>{let i=q(.0335,.0475,J(.05,-.075,r))*Math.sqrt(K(1-(Math.max(0,-r-.105)/.066)**2))*Math.sqrt(K(1-(Math.max(0,r-.07)/.042)**2)),a=.0045+.006*J(-.09,-.165,r)+.004*J(.05,.1,r),o=-.0215+.01*J(-.115,-.168,r)+.003*J(.08,.11,r);return g4(g4(Math.abs(t-(t=>e*.007*J(.02,-.13,t))(r))-i,n-a,.006),o-n,.005)},n=[v4(Z(e*.006,.016,-.1),Z(.0425,.036,.062)),_4(Z(e*.003,.028,-.07),Z(0,.056,.012),.0385,.04),v4(Z(0,.036,.064),Z(.0345,.052,.04)),_4(Z(0,.05,.05),Z(0,.096,.066),.042,.0415)],r=_4(Z(e*.002,.019,-.06),Z(0,.021,.058),.037,.0325),i=_4(Z(0,.07,-.018),Z(0,.11,.026),.022,.018),a=_4(Z(0,.08,.058),Z(0,.13,.072),.0335,.035),o=(e,t,o)=>{let s=Q(n[0](e,t,o),n[1](e,t,o),.03);return s=Q(s,n[2](e,t,o),.03),s=Q(s,n[3](e,t,o),.025),s=Q(s,r(e,t,o),.022),s=Q(s,i(e,t,o),.012),s=g4(s,t-(.108+.01*J(.02,.09,o)),.006),s=g4(s,-a(e,t,o),.006),g4(s,-.004-t,.004)},s=new p2;s.add(u3(t,[-.07,-.035,-.18],[.07,.03,.125],.0032,()=>0xffffff),{rough:.85}),s.add(u3(o,[-.07,-.012,-.18],[.07,.13,.125],.0034,()=>0xffffff,o),{rough:.82});let c=(e,t,n)=>{let r=.16;for(let i=0;i<40;i++){let i=o(e,r,t)-n;if(i<2e-4)break;r-=Math.max(i*.8,3e-4)}return Z(e,r,t)},l={color:0xd8cfb8,rough:.92},u=e=>-.06+e*.0145,d=(e,t,n,r,i)=>s.curve(Array.from({length:7},(a,o)=>{let s=o/6;return c(q(e,n,s),q(t,r,s),i+.0012*Math.sin(s*Math.PI))}),.0021,l,12,5);d(-.0205,u(0),.0205,u(0),.0012);for(let e=0;e<5;e++)d(-.0205,u(e),.0205,u(e+1),.0012),d(.0205,u(e),-.0205,u(e+1),.0032);let f=u(5)-.003,p=c(0,f,.0045);s.ball(p,Z(.0052,.004,.0045),l,void 0,10,8);for(let e of[1,-1])s.curve([[0,0],[.012,-.007],[.027,-.013],[.034,-.006],[.026,.001],[.012,.001],[0,0]].map(([t,n],r)=>c(e*t,f+n,r%6?.0045:.005)),.0019,l,22,5),s.curve([[0,0],[.01,-.01],[.02,-.023],[.029,-.033]].map(([t,n])=>c(e*t,f+n,.0035)),.0018,l,12,5);return s.build()}))(n),v2({mud:.5,cloth:.3,deco:3}),r),r}),this.head=new ci,e.add(this.head),t(l3(`head`,()=>{let e=(e,t,n,r,i,a)=>v4(Z(e,t,n),Z(r,i,a)),t=e=>{let t=e(1),n=e(-1);return(e,r,i)=>e>0?t(e,r,i):n(e,r,i)},n=e(0,.136,.012,.0745,.08,.094),r=e(0,.088,-.036,.06,.08,.06),i=e(0,.042,-.04,.0495,.037,.05),a=e(0,.0195,-.08,.019,.0155,.0165),o=t(t=>e(t*.041,.076,-.066,.0205,.018,.022)),s=_4(Z(-.03,.1185,-.0855),Z(.03,.1185,-.0855),.0115),c=_4(Z(0,.11,-.094),Z(0,.077,-.113),.0068,.0098),l=e(0,.0735,-.1135,.0105,.009,.011),u=t(t=>e(t*.011,.0705,-.104,.007,.007,.009)),d=_4(Z(-.0165,.0478,-.089),Z(.0165,.0478,-.089),.0052),f=e(0,.049,-.0945,.0105,.0052,.0062),p=_4(Z(-.012,.0385,-.089),Z(.012,.0385,-.089),.0062),m=_4(Z(-.0215,.0434,-.096),Z(.0215,.0434,-.096),.0017),h=t(t=>e(t*.0305,.0985,-.101,.018,.0125,.015)),g=t(t=>e(t*.0305,.0985,-.08,.014,.0125,.0135)),_=_4(Z(0,.055,.008),Z(0,0,.014),.05,.05),v=t(t=>function(t){let n=e(t*.076,.093,.014,.009,.031,.019),r=e(t*.086,.095,.012,.0075,.02,.0105),i=e(t*.073,.066,.008,.007,.009,.008);return(e,t,a)=>Q(g4(n(e,t,a),-r(e,t,a),.006),i(e,t,a),.008)}(t)),y=t(t=>e(t*.046,.055,-.012,.014,.03,.026)),b=(e,t,m)=>{let b=Q(n(e,t,m),r(e,t,m),.04);return b=Q(b,i(e,t,m),.03),b=Q(b,y(e,t,m),.022),b=Q(b,a(e,t,m),.022),b=Q(b,o(e,t,m),.024),b=Q(b,s(e,t,m),.018),b=g4(b,-h(e,t,m),.014),b=Q(b,g(e,t,m),.004),b=Q(b,c(e,t,m),.012),b=Q(b,l(e,t,m),.006),b=Q(b,u(e,t,m),.007),b=Q(b,d(e,t,m),.007),b=Q(b,f(e,t,m),.005),b=Q(b,p(e,t,m),.008),b=Q(b,v(e,t,m),.006),Q(b,_(e,t,m),.02)},x=(e,t,n)=>{let r=0;for(let i of[16,8,0])r|=Math.round(q(e>>i&255,t>>i&255,n))<<i;return r},S=(e,t,n,r,i,a,o)=>Math.exp(-((e-r)**2+(t-i)**2+(n-a)**2)/(o*o)),C=(e,t,n)=>{if(n>-.03)return 0xbd9076;let r=Math.abs(e),i=x(0xbd9076,0xa9745f,.55*J(.056,.03,t)*J(.008,.024,Math.hypot(r*.8,t-.045)));return i=x(i,0xc0705a,Math.min(1,.55*S(r,t,n,.043,.074,-.082,.02)+.6*S(r,t,n,0,.071,-.12,.014))),i=x(i,9393478,.75*J(.0024,2e-4,Math.min(d(e,t,n),f(e,t,n),p(e,t,n)))*(n<-.08)),x(i,5909541,.85*J(.0036,8e-4,m(e,t,n)+.0016*J(.012,.021,r)))},w=new p2,T=v4(Z(0,.154,.01),Z(.1,.056,.133)),E=b4(Z(0,.17,-.14),Z(.07,.006,.055),.005),D=e(0,.1,-.004,.08,.0165,.118);w.add(u3(b,[-.1,-.045,-.135],[.1,.225,.115],.0034,C,(e,t,n)=>Math.min(b(e,t,n),T(e,t,n),E(e,t,n),n<-.03?D(e,t,n):9)),{rough:.5,metal:-1});let O=e(0,.124,.023,.08,.085,.09);w.add(u3((e,t,n)=>g4(g4(O(e,t,n)-.0016*v0(e*260,t*40+n*60,5),.034+.044*J(.05,-.02,n)-t,.008),-.03-n+Math.max(0,.1-t)*.7,.008),[-.09,.035,-.05],[.09,.22,.125],.0045),{color:2891028,rough:.75});for(let e of[-1,1])w.curve([Z(e*.012,.1195,-.0975),Z(e*.028,.124,-.0945),Z(e*.044,.1185,-.082)],.0034,{color:2891028,rough:.9},10,6);return w.build()}),v2({}),this.head),t(l3(`glasses`,()=>{let e=v4(Z(0,.1,-.004),Z(.08,.09,.118)),t=(t,n,r)=>g4(g4(g4(Math.abs(e(t,n,r))-.0022,.081+.013*Math.exp(-((t/.013)**2))+.01*J(.035,.075,Math.abs(t))-n,.002),n-.1195+.004*J(.03,.08,Math.abs(t)),.002),r+.042,.003),n=new p2;n.add(u3(t,[-.09,.07,-.13],[.09,.13,-.03],.0022,(e,t)=>t>.1155?1447706:2824720),{rough:.07,metal:.55});for(let e of[-1,1])n.curve([Z(e*.0755,.108,-.045),Z(e*.0785,.107,-.01),Z(e*.079,.102,.022)],.0027,{color:1447706,rough:.4},12,6);return n.build()}),v2({clear:1}),this.head),t(l3(`helmet`,()=>{let e=Z(0,.14,.013),t=v4(e,Z(.103,.099,.137)),n=v4(e,Z(.088,.085,.121)),r=e=>q(.133,.07,J(-.1,.105,e))+.012*Math.exp(-(((e-.012)/.03)**2)),i=[];for(let[e,t]of[[0,[[-.074,.02],[-.012,.024],[.052,.02]]],[.42,[[-.062,.026],[.012,.026]]],[.86,[[-.04,.028],[.036,.024]]],[1.24,[[-.018,.024],[.046,.016]]]])for(let[n,r]of t)for(let t of e?[1,-1]:[1])i.push([e*t,n,r]);let a=(e,a,o)=>{let s=Math.atan2(e,a-.118),c=g4(t(e,a,o)-.0022*Math.cos(s*14.6)*J(.105,.045,Math.abs(o-.01)),-n(e,a,o),.004),l=9;for(let[e,t,n]of i)l=Math.min(l,Math.hypot((s-e)*.098,Math.max(0,Math.abs(o-t)-n))-.01);if(o>.06)for(let[t,n,r]of[[0,.158,.017],[.0475,.166,.016],[.0755,.148,.011]])l=Math.min(l,Math.max(Math.hypot(Math.abs(e)-t-(a-n)*-.22*(t>0),Math.max(0,Math.abs(a-n)-r))-.0086,.088-o));return c=g4(c,-l,.007),g4(c,r(o)-a,.008)},o=(e,t,n)=>g4(g4(s(e,t,n),-c(e,t,n),.003),r(n)+.004-t,.004),s=v4(e,Z(.0935,.09,.127)),c=v4(e,Z(.08,.082,.106)),l=(e,t)=>.164+(-t-.1)*.2-e*e*3.4,u=(e,t,n)=>{let r=q(.088,.066,J(-.1,-.2,n));return g4(g4(Math.abs(t-l(e,n))-.003,Math.abs(e)-r,.006),Math.max(-.196+e*e*5-n,n+.092),.006)},d=new p2,f=e=>r(e)+.0125+.024*J(.07,.135,e),p=(e,t,n)=>Math.max(Math.abs(e)-.0165-.01*J(-.04,.1,n),f(n)-t);d.add(u3((e,t,n)=>g4(g4(a(e,t,n),f(n)-t,.003),6e-4-p(e,t,n),.005),[-.115,.055,-.14],[.115,.25,.165],.0036),{color:0xdad6cb,rough:.32}),d.add(u3((e,t,n)=>g4(a(e,t,n)+.001,p(e,t,n),.002),[-.05,.055,-.14],[.05,.25,.165],.0036),{color:2050640,rough:.38}),d.add(u3((e,t,n)=>g4(a(e,t,n),t-f(n),.002),[-.115,.055,-.14],[.115,.165,.165],.0036),{color:3422266,rough:.5}),d.add(u3(o,[-.105,.055,-.13],[.105,.24,.155],.0065),{color:1513498,rough:.9}),d.add(u3(u,[-.1,.12,-.21],[.1,.2,-.08],.0034),{color:2830129,rough:.45});for(let e of[-1,1]){let t=Z(e*.0745,.048,-.004),n={color:1776412,rough:.9};d.curve([Z(e*.089,.12,-.045),Z(e*.083,.085,-.026),t],.0032,n,12,6),d.curve([Z(e*.089,.105,.055),Z(e*.083,.076,.03),t],.0032,n,12,6),d.curve([t,Z(e*.058,.018,-.026),Z(e*.032,.001,-.05),Z(0,-.001,-.058)],.0034,n,14,6),d.rbox(t,Z(.007,.012,.014),.003,n)}return d.rbox(Z(0,.08,.133),Z(.034,.022,.012),.005,{color:2237478,rough:.5}),d.build()}),v2({clear:.3}),this.head),this.pack=new ci,e.add(this.pack),t((e=>l3(`pack`,()=>{let t=(e,t,n)=>1-Math.min(1,Math.abs(v0(e,t,n))*2.4),n=b4(Z(0,0,.072),Z(.122,.185,.064),.052),r=v4(Z(0,-.05,.105),Z(.112,.125,.06)),i=(e,i,a)=>{let o=Q(n(e,i,a),r(e,i,a),.05);return Math.abs(o)<.025&&(o-=(t(e*9+i*5,i*13-Math.abs(e)*9,51)-.5)*.0075*J(.01,.05,a)),o},a=b4(Z(0,-.07,.15),Z(.09,.082,.03),.028),o=(e,n,r)=>{let i=a(e,n,r);return Math.abs(i)<.02&&(i-=(t(e*12,n*16,52)-.5)*.005),i},s=b4(Z(0,.158,.078),Z(.118,.042,.074),.038),c=(e,n,r)=>{let i=s(e,n,r);return Math.abs(i)<.02&&(i-=(t(e*10,r*14+n*8,53)-.5)*.006),i},l=new p2,u={color:e.pack,rough:.92},d={color:e.pack2,rough:.92},f={color:e.strap,rough:.9},p=(e,t,n)=>Math.min(i(e,t,n),o(e,t,n),c(e,t,n),m(e,t,n)),m=_4(Z(-.135,-.215,.098),Z(.135,-.215,.098),.046);l.add(u3(i,[-.15,-.21,-.01],[.15,.21,.19],.0075,()=>e.pack,p),u),l.add(u3(o,[-.12,-.18,.09],[.12,.04,.2],.0065,()=>e.pack3,p),{rough:.92}),l.add(u3(c,[-.15,.09,-.02],[.15,.23,.18],.007,()=>e.pack2,p),d),l.curve([Z(-.08,-.004,.1735),Z(0,.003,.1815),Z(.08,-.004,.1735)],.0024,{color:1382170,rough:.7},16,6);for(let e of[-1,1])l.curve([Z(e*.06,.2,.08),Z(e*.061,.175,.148),Z(e*.062,.1,.152),Z(e*.063,.02,.172),Z(e*.064,-.06,.185),Z(e*.064,-.14,.178),Z(e*.062,-.18,.12)],.0052,f,30,6),l.rbox(Z(e*.062,.09,.152),Z(.026,.034,.012),.004,{color:1710876,rough:.5}),l.curve([Z(e*.118,.06,.03),Z(e*.129,.055,.075),Z(e*.11,.05,.13)],.004,f,12,6);{let e=-.215,t=.098;l.tube(Z(-.135,e,t),Z(.135,e,t),.046,.046,{color:9272411,rough:.95},26);for(let n of[-1,1]){for(let r=0;r<4;r++){let i=.046*(.94-r*.22);l.tube(Z(n*.135,e,t),Z(n*(.1375+r*8e-4),e,t),i,i-.003,{color:r&1?6181435:0xa08e69,rough:.95},22)}l.tube(Z(n*.066,e,t),Z(n*.082,e,t),.048,.048,f,26)}}return l.curve([Z(-.045,.195,.04),Z(-.03,.224,.036),Z(.03,.224,.036),Z(.045,.195,.04)],.0055,f,14,6),l.build()}))(r),v2({cloth:.5}),this.pack);for(let e of this.meshes)e.renderOrder=1;this.st={stand:0,lean:0,look:0,bounce:0,bv:0,crouch:0,back:0,foot:0,sway:0,ph:0},this.q=new ln,this.tmp=Z(0,0,0),this.shScene=null,this.update({lean:0,yaw:0,pitch:0,crash:0,crashT:0,cad:0,stand:0,crank:Math.PI/2,whip:0,x:0,y:0,z:0,cF:b3,cR:x3,steer:0,wheelF:0,wheelR:0,cFv:0,cRv:0,ground:1,speed:5,acc:0,tuck:0,hopHold:0,foot:0,gear:5},1),this.body=new s3(this.J,r,h2?_2:null);for(let t of this.body.meshes)t.renderOrder=1,e.add(t),this.meshes.push(t)}ik(e,t,n,r,i,a){let o=this.tmp.copy(t).sub(e),s=G(o.length(),.05,(n+r)*.9995);o.normalize();let c=G((n*n+s*s-r*r)/(2*n*s),-1,1),l=i.clone().addScaledVector(o,-i.dot(o)).normalize();return a.copy(e).addScaledVector(o,n*c).addScaledVector(l,n*Math.sqrt(Math.max(0,1-c*c))),l}tumble(e,t,n,r,i){this.tb||(this.tb=1,this.tv=K(((e.crashV??e.speed)-3)/6));let a=e.crashT,o=1-J(1.65,2.1,a),s=J(0,.62,a),c=this.tv,l=Z(1,0,0),u=Z(0,1,0),d=Z(0,0,1),f=Z(0,n2,0),p=Z(0,1.02,.08),m=new ln().setFromAxisAngle(l,-Math.PI*2*J(.02,.6,a)*(c>.45)-.25*s*o),h=new ln().setFromAxisAngle(u,-i*.75*s*o).multiply(new ln().setFromAxisAngle(d,-i*1.38*J(.12,.62,a)*o)).multiply(m),g=.24+.78*(1-J(.1,.6,a))+.3*c*Math.sin(Math.PI*K(a/.55))+.07*Math.exp(-7*Math.max(0,a-.6))*Math.abs(Math.sin(Math.max(0,a-.6)*11)),_=Z(i*q(.62,.85,c)*s,g,.08-q(.35,1,c)*s).lerp(p,1-o),v=r.clone().multiply(new ln().setFromAxisAngle(d,-n)).invert(),y=v.clone().multiply(h),b=e=>e.add(f).sub(p).applyQuaternion(h).add(_).applyQuaternion(v).sub(f),x=new Set,S=e=>{e&&!x.has(e)&&(x.add(e),b(e))},C=e=>{e&&!x.has(e)&&(x.add(e),e.applyQuaternion(y))};for(let e of this.gloves){this.fork.updateMatrix();let t=this.fork.quaternion,n=this.fork.position.clone();e.quaternion.copy(t.clone().invert().multiply(y).multiply(t)),e.position.copy(b(n).sub(this.fork.position).applyQuaternion(t.clone().invert()))}for(let e of[t.hip,t.mid,t.neck,t.nk1,t.nk2,this.head.position,this.pack.position,this.shoe[0].position,this.shoe[1].position,...t.sh,...t.el,...t.wr,...t.hp,...t.kn,...t.ak])S(e);for(let e of[t.sd,...t.an,...t.ln,...t.lf])C(e);for(let e of[this.head,this.pack,...this.shoe])e.quaternion.premultiply(y)}setFirst(e,t=0){this.fp=e,this.fw=t;let n=!e||t>.5;this.head.visible=this.pack.visible=!e,this.body.core.visible=this.body.limb.visible=n,this.body.fp.visible=!n,this.body.u.uEye.value=e&&n?.25:0}update(e,t,n=0){let r=this.st,i=this.root,a=(e,n,r)=>m0(e,n,r,t);r.lean=e.lean;let o=new ln().setFromAxisAngle(Z(0,1,0),-e.yaw),s=new ln().setFromAxisAngle(Z(1,0,0),e.pitch),c=e.crash?J(0,.35,e.crashT)*(1-J(1.75,2.1,e.crashT)):0,l=e.crashSide||1,u=+(e.cad>8),d=J(.2,.48,Math.abs(e.lean))*(1-u)*K(e.speed/4),f=Math.max(e.stand,(e.hopHold||0)*.9,d*.75);r.stand=a(r.stand,f,7);let p=e.stand>.8&&u?Math.sin(e.crank)*.13:0;r.sway=a(r.sway,p,14);let m=e.lean+r.sway+e.whip*.7+c*1.35*l-.15*r.foot,h=new ln().setFromAxisAngle(Z(0,0,1),-m),g=new ln().setFromAxisAngle(Z(0,1,0),-e.whip*.55);i.quaternion.copy(o).multiply(s).multiply(g).multiply(h);let _=Z(0,1,0).applyQuaternion(o.clone().multiply(s));i.position.set(e.x,e.y,e.z).addScaledVector(_,-a2-n2),i.position.add(Z(0,1,0).applyQuaternion(i.quaternion).multiplyScalar(n2));let v=G(e.cF,0,.14)-b3,y=G(e.cR,0,.13)-x3;this.lower.position.copy(_3).multiplyScalar(v/.914),this.swing.rotation.x=-Math.asin(G(y/.41,-.5,.5)),this.swing.updateMatrix(),this.fork.quaternion.setFromAxisAngle(_3,-e.steer),this.wF.rotation.x=-e.wheelF,this.wR.rotation.x=-e.wheelR;{let e=$(-.235,.64).sub(m3).applyQuaternion(this.swing.quaternion).add(m3),t=$(.035,.515),n=e.clone().sub(t);this.shA.position.copy(t),this.shA.quaternion.setFromUnitVectors(Z(0,1,0),n.clone().normalize()),this.shB.position.copy(e),this.shB.quaternion.setFromUnitVectors(Z(0,1,0),n.negate().normalize())}let b=e=>Math.atan2(Math.sin(e),Math.cos(e));r.cro=a(r.cro||0,u?0:e.foot>.3?b(-1.12-e.crank):d*b((e.lean>0?Math.PI:0)-e.crank),u?9:5);let x=e.crank+r.cro;this.crank.rotation.x=-x;let S=[-1,1].map((e,t)=>{let n=x+(e>0?Math.PI:0);return Z(e*.125,-Math.cos(n)*-.17,Math.sin(n)*y3*1).add(p3)});S[0].set(-.125,p3.y+Math.cos(x)*y3,p3.z-Math.sin(x)*y3),S[1].set(.125,p3.y-Math.cos(x)*y3,p3.z+Math.sin(x)*y3),r.bv+=(-(e.cFv+e.cRv)*.01*e.ground-(e.ground<.5?-.05:0)-r.bounce)*160*t-r.bv*15*t,r.bounce=G(r.bounce+r.bv*t,-.13,.1);let C=e.pitch,w=K(-C*2.4)*K((e.speed-3)/5),T=K(C*3.2);r.back=a(r.back,w*.15+K(-e.acc*.07)*.07,5),r.crouch=a(r.crouch,e.tuck*.75+(e.hopHold||0)*.9+(e.ground<.5?.55:0)+w*.3,9),r.foot=a(r.foot,e.crash?0:e.foot,9),r.pad=a(r.pad||0,+(Math.abs(e.vf||0)>.12),8),r.att=a(r.att||0,u?0:f,7);let E=r.stand,D=u?Math.cos(x*2)*q(.004,.02,E):Math.sin(performance.now()*0)*0,O=1.03-n2+.098;this.seat.position.y=-.1*K(E*w*1.5);let k=this.J={sh:[],el:[],wr:[],an:[],hp:[],kn:[],ak:[],ln:[],lf:[]},A=Z(0,O,.338),j=Z(0,O+q(.1,.045,r.att)-r.crouch*.13,q(q(.12,.37,r.att),.4,w)+r.back),ee=A.clone().lerp(j,E).add(Z(-r.sway*.55-e.lean*.05,D+r.bounce*E+r.bounce*.25,r.back*.4-T*.085*(1-E)));ee.x-=e.lean*.11*E,r.foot>.01&&ee.lerp(Z(-.004,.968-n2,.04),J(0,1,r.foot));let M=this.wristL.map(e=>e.clone().applyQuaternion(this.fork.quaternion).add(this.fork.position)),N=M[0].clone().add(M[1]).multiplyScalar(.5),te=u*(1-E),ne=q(.8,q(.88,.6,r.att),E)*(1-r.foot)+1.22*r.foot-r.crouch*.3-T*.27-e.tuck*.1+Math.sin(this.time=(this.time||0)+t)*.008,P=Z(e.lean*q(.08,-.42,E)-r.sway*.3+r.foot*.1-te*.014*Math.sin(x),Math.sin(ne),-Math.cos(ne)).normalize(),F=ee.clone().addScaledVector(P,.5),re=F.clone().addScaledVector(P,-.045),ie=re.distanceTo(N);if(ie>.52){let e=N.clone().sub(re).normalize().multiplyScalar(ie-.52);F.add(e),re.add(e),ee.addScaledVector(e,E*.5)}let I=-e.steer*.45,L=Z(Math.cos(I),-P.x,+-Math.sin(I)).normalize(),ae=L.clone().add(Z(0,-te*.085*Math.cos(x),te*.06*Math.sin(x))).normalize(),oe=Z(0,.7,.7).normalize(),se=ee.clone().lerp(F,.5).add(oe.multiplyScalar(.045+r.crouch*.02));k.hip=ee,k.mid=se,k.neck=F,k.sd=L;let ce=[-1,1].map((e,t)=>re.clone().addScaledVector(L,e*.166).add(Z(0,-.012,0)));this.fp&&ce.forEach((e,t)=>e.lerp(Z((t?1:-1)*.27,this.head.position.y-.27,.235),1-this.fw)),[0,1].forEach(e=>{let t=e?1:-1,n=Z(0,0,0),i=Z(t*q(.75,1.05,Math.max(r.att,r.crouch)),-.66+r.att*.1,.3),a=this.ik(ce[e],M[e],.285,.262,i,n),o=M[e].clone().sub(ce[e]).normalize().cross(a).normalize();k.sh[e]=ce[e],k.el[e]=n,k.wr[e]=M[e],k.an[e]=o});let le=this.groundLocal,ue=r.pw=a(r.pw??u,u,7);[0,1].forEach(t=>{let n=t?1:-1,i=x+(t?Math.PI:0),a=q(.01,.1,ue)+q(.05,.2,ue)*Math.sin(i-.6)-w*.24-r.att*.05,o=S[t],s=this.pedal[t];s.position.copy(o),s.rotation.x=a*.6;let c=this.shoe[t],l=o.clone().add(Z(n*.004,.031,.036)),d=-a,f=0;if(t===0&&r.foot>.01){let t=J(0,1,r.foot),n=(e.wheelR*n2/.467%1+1)%1,i=r.pad*(n<.6?q(-.14,.14,n/.6):q(.14,-.14,J(.6,1,n))),a=Z(-.315,.024+r.pad*(n<.6?0:Math.sin((n-.6)/.4*Math.PI)*.07)+(le||0),.04+i).applyAxisAngle(Z(0,0,1),m).add(Z(0,-n2,0));l.lerp(a,t),l.y+=Math.sin(t*Math.PI)*.05,d=q(d,0,t),f=t*.25}c.position.copy(l),c.rotation.set(d,n*-.1+f*.8,t===0?m*r.foot:0);let p=Z(0,.066,.062).applyEuler(c.rotation).add(l),h=ee.clone().addScaledVector(ae,n*(.088+.022*r.foot)).add(Z(0,-.055,-.005)),g=Z(0,0,0),_=Z(n*(.16+e.lean*n*.35*(1-u))-f*.6+(t?.62*r.foot:0),.35,-1),v=this.ik(h,p,.425,.415,_,g),y=v.clone().cross(p.clone().sub(h).normalize()).normalize();k.hp[t]=h,k.kn[t]=g,k.ak[t]=p,k.ln[t]=y.negate(),k.lf[t]=v});{let t=this.head,i=F.clone().addScaledVector(P,.045).add(Z(0,.055,-.012));t.position.copy(i);let a=G(-e.steer*.9-e.lean*.55-n,-1.1,1.1);t.quaternion.setFromEuler(new hr(G(-C*.55-.06-r.crouch*.02,-.6,.5),a,e.lean*.62,`YXZ`));let o=this.pack,s=F.clone().sub(se).normalize(),c=L.clone().cross(s).normalize();o.position.copy(se).lerp(F,.16).addScaledVector(c,.098),o.quaternion.setFromRotationMatrix(new H().makeBasis(L,s,c))}k.hb=this.head.position,k.hq=this.head.quaternion;{let e=k.hb.clone().add(Z(0,.045,.016));k.nk2=e,k.nk1=F.clone().add(e.clone().sub(F).normalize().multiplyScalar(.074))}if(e.crash)this.tumble(e,k,m,g,l);else if(this.tb){this.tb=0;for(let e of this.gloves)e.position.set(0,0,0),e.quaternion.identity()}this.body&&this.body.pose(k,K(e.speed/14));{let t=.2032/Math.PI,n=[51,45,39,33,28,24,21,18,16,14,12,10][e.gear]*.0127/2/Math.PI,r=this.wR.position.clone().applyQuaternion(this.swing.quaternion).add(m3),i=.026+e.gear*.0033,a=p3,o=[r.clone().add(Z(0,-.07,-.002)),r.clone().add(Z(0,-.13,-.012))],s=[],c=(e,t,n,r,i,a)=>{for(let o=0;o<=a;o++){let c=q(n,r,o/a);s.push(Z(i,e.y+Math.sin(c)*t,e.z+Math.cos(c)*t))}};c(r,n,Math.PI*.5,-.25*Math.PI,i,12),s.push(Z(i,o[0].y,o[0].z-.021)),s.push(Z(i,o[1].y+.01,o[1].z+.021),Z(i,o[1].y-.021,o[1].z)),c(a,t,-Math.PI*.5,-Math.PI*1.5,.045,14),s.push(s[0].clone());let l=0,u=[0];for(let e=1;e<s.length;e++)l+=s[e].distanceTo(s[e-1]),u.push(l);let d=l/this.NCH,f=(x*t%d+d)%d,p=1,m=new H,h=new ln,g=Z(1,1,1);for(let e=0;e<this.NCH;e++){let t=l-(e*d+f)%l;for(p=1;u[p]<t&&p<u.length-1;)p++;let n=s[p-1],r=s[p],i=(t-u[p-1])/Math.max(1e-6,u[p]-u[p-1]),a=r.clone().sub(n).normalize();h.setFromUnitVectors(Z(0,0,1),a),m.compose(n.clone().lerp(r,i),h,g),this.chain.setMatrixAt(e,m)}this.chain.instanceMatrix.needsUpdate=!0}this.headPos=this.head.position,i.updateMatrixWorld(!0)}},t6=(e,t,n)=>new V(e,t,n),n6=class{constructor(e,t){this.cam=e,this.t=t,this.mode=`chase`,this.pos=t6(0,0,0),this.tgt=t6(0,0,0),this.yaw=0,this.ox=0,this.oy=.1,this.dist=4,this.shake=0,this.fov=58,this.first=!0,this.idle=0,this.time=0,this.roll=0,this.ph={p:t6(0,0,0),yaw:0,pitch:0,fov:50,focus:0},this.gy=0,this.kx=this.kv=this.kf=0,this.cv={},this.av=t6(0,0,0),this.gv=this.ff=this.lag=this.look=this.lift=this.sp=0}snap(){this.first=!0,this.kx=this.kv=this.kf=0}kick(e){this.kf=-Math.min(52,e*7.5)}update(e,t,n,r){this.time+=e;let i=this.cam,a=Math.hypot(t.vx,t.vz)||0,o=r.mx*.0032+r.lookX*e*2.6,s=r.my*.0026+r.lookY*e*1.6;if(r.mx=r.my=0,this.mode===`photo`)return this.photo(e,r,o,s);r.wheel&&=(this.dist=G(this.dist*(1+r.wheel*.1),2.2,14),0),o||s?(this.ox+=o,this.oy=G(this.oy+s,-.35,1.25),this.idle=0):(this.idle+=e,this.idle>1.6&&this.mode!==`orbit`&&a>1.5&&(this.ox=m0(this.ox,0,2.2,e),this.oy=m0(this.oy,.1,2.2,e))),this.ox=Math.atan2(Math.sin(this.ox),Math.cos(this.ox)),this.shake=m0(this.shake,0,5,e);for(let t=e;t>0;t-=1/120){let e=Math.min(t,1/120);this.kf*=Math.exp(-26*e),this.kv+=(this.kf-110*this.kx-15*this.kv)*e,this.kx+=this.kv*e}let c=Math.sin(this.time*37.1)+Math.sin(this.time*23.7+1),l=Math.sin(this.time*31.3+2)+Math.sin(this.time*19.1),u=t6(t.x,t.y-.42-.37,t.z),d=this.mode===`first`&&!!t.crash;if(d!==!!this.wasOut&&(this.wasOut=d,this.first=!0),this.mode===`first`&&!d){let r=n.head;this.ox=G(this.ox,-1.3,1.3),this.oy=Math.min(this.oy,.8-.4*Math.abs(this.ox)),this.sp=this.first?t.pitch:m0(this.sp,t.pitch,7,e);let o=Math.max(J(.16,.46,Math.abs(this.ox+(this.fps?.y||0))+Math.abs(t.steer)*.6),J(.26,.5,this.oy)),s=this.fw=this.first?o:m0(this.fw||0,o,9,e),u=t6(r.position.x*.6,r.position.y+q(-.05,.12,s),q(.2,r.position.z-.1,s)).applyMatrix4(n.root.matrixWorld);this.pos.copy(u);let d=G(this.sp*.75+this.kx*.3-.27-this.oy+.1,-1.2,1),f=t.steer*.35+t.lean*.25,p=t.lean*.42,m=this.first?1:1-Math.exp(-11*e),h=this.fps??={p:0,y:0,r:0};h.p+=(d-h.p)*m,h.y+=(f-h.y)*m,h.r+=(p-h.r)*m,i.quaternion.setFromEuler(new hr(h.p,-t.yaw-h.y-this.ox,-h.r,`YXZ`)),i.position.copy(this.pos),this.fov=m0(this.fov,82+K(a/18)*7,3,e),i.rotateZ(c*.0012*K(a/9)),i.rotateX(l*9e-4*K(a/9)+this.shake*.012*c),n.setFirst(!0,s)}else{n.setFirst(!1);let r=t.ground<.5,o=K(a/10),s=Math.atan2(t.vx,-t.vz)-t.yaw;s=Math.atan2(Math.sin(s),Math.cos(s));let d=t.crash?this.yaw:a>2.5&&!r?t.yaw+G(t.yawV*.1,-.2,.2)+G(s,-.9,.9)*.8*J(.5,1.6,Math.abs(t.vl)):a>2.5?Math.atan2(t.vx,-t.vz):t.yaw,f=d-this.yaw;f=Math.atan2(Math.sin(f),Math.cos(f)),this.first?(this.yaw=d,this.gy=u.y,this.cv={},this.gv=this.ff=this.lag=this.look=this.lift=0,this.sp=t.pitch):this.yaw+=f*(1-Math.exp(-(this.mode===`orbit`?0:q(2.2,4.4,K(a/8)))*e)),this.ff=m0(this.ff,r?Math.min(0,t.vy):t.vf*t.slope,7,e),this.T=this.first?.15:m0(this.T,r?.24:q(.13,.17,o),7,e);{let t=this.T,n=2/t,r=n*e,i=1/(1+r+.48*r*r+.235*r*r*r),a=u.y+this.ff*t,o=this.gy-a,s=(this.gv+n*o)*e;this.gv=(this.gv-n*s)*i,this.gy=a+(o+s)*i,this.gy<u.y-.5&&(this.gy=u.y-.5)}let p=this.gy;this.sp=m0(this.sp,t.pitch,r?1:3.2,e),this.lag=m0(this.lag,G(t.acc*.085,-.5,.45),2.6,e),this.look=m0(this.look,r||t.crash?0:G(t.yawV*.95,-.68,.68)*o,3.2,e);let m=this.yaw+this.ox,h=this.dist*(1+.16*K((a-4)/12))+this.lag*Math.min(1.4,this.dist/4),g=this.oy+(this.mode===`orbit`?.08:0)-G(this.sp,-.35,.3)*.42,_=(1.62-.16*K((a-6)/9))*Math.min(1,.35+h/6),v=t6(t.x-Math.sin(m)*h*Math.cos(g),p+_+Math.sin(g)*h*.9,t.z+Math.cos(m)*h*Math.cos(g)),y=Math.max(0,this.t.height(v.x,v.z)+(this.mode===`chase`?.8+.95*this.t.coverAt(v.x,v.z,this.cv).grass:.95)-v.y);if(this.mode===`chase`)for(let e of[.15,.3,.45,.6]){let n=q(v.x,t.x,e),r=q(v.z,t.z,e);y=Math.max(y,(this.t.height(n,r)+.5+.95*this.t.coverAt(n,r,this.cv).grass-q(v.y,u.y+.8,e))/(1-e))}y=Math.min(y,1.7),this.lift=this.first?y:m0(this.lift,y,y>this.lift?12:2.5,e),this.pos.copy(v),this.pos.y+=this.lift+this.kx;let b=this.t.height(this.pos.x,this.pos.z)+.5;this.pos.y<b&&(this.pos.y=b);{let t=0,n=0,r=0;this.t.obstacles(this.pos.x,this.pos.z,2.6,e=>{let i=this.t.height(e.x,e.z)+e.h,a=this.pos.x-e.x,o=this.pos.z-e.z,s=Math.hypot(a,o)||.01,c=e.r+.5,l=c+2.1;if(e.kind===`bush`||s>l||this.pos.y>i+.6)return;let u=e.kind===`tree`?0:1-J(.7,2.2,i-this.pos.y),d=(c+(l-c)*(s/l)**2-s)*(1-u);r=Math.max(r,u*(i+.5-this.pos.y)*J(0,1,(l-s)/(l-c))),t+=a/s*d,n+=o/s*d});let i=this.first?1:1-Math.exp(-11*e),a=this.av;a.x+=(t-a.x)*i,a.y+=(Math.max(0,r)-a.y)*i,a.z+=(n-a.z)*i,this.pos.add(a),this.t.obstacles(this.pos.x,this.pos.z,1,e=>{if(e.kind!==`tree`)return;let t=this.pos.x-e.x,n=this.pos.z-e.z,r=Math.hypot(t,n)||.01,i=Math.min(.07,e.r+.24-r);i>0&&(a.x+=t/r*i,a.z+=n/r*i,this.pos.x+=t/r*i,this.pos.z+=n/r*i)})}let x=1-Math.min(1,Math.abs(this.ox)),S=q(.35,3,K(a/11))*x,C=this.yaw+this.look;this.tgt.set(t.x+Math.sin(C)*S,p+1.18,t.z-Math.cos(C)*S),i.position.copy(this.pos),i.up.set(0,1,0),i.lookAt(this.tgt);{let n=Math.atan2(this.pos.y-t.y,Math.hypot(this.pos.x-t.x,this.pos.z-t.z))-Math.atan2(this.pos.y-this.tgt.y,Math.hypot(this.pos.x-this.tgt.x,this.pos.z-this.tgt.z))-.155;this.low=m0(this.first?+!t.crash:this.low,+!t.crash,4,e),i.rotateX(-.8*this.low*(n+Math.sqrt(n*n+.0016))/2)}i.rotateX((i.aspect<1?.05:.088)*K(1-Math.abs(this.oy-.1)*2.5)*K(1.3-Math.abs(this.ox))+this.kx*.16),this.roll=m0(this.roll,-t.lean*.2,4.5,e),i.rotateZ(this.roll+c*6e-4*K(a/14)),i.rotateX(this.shake*.012*l),this.fov=m0(this.fov,(i.aspect<1?74:58)+13*J(5,17,a),2.5,e)}this.first=!1,i.fov=this.fov,i.updateProjectionMatrix(),i.updateMatrixWorld()}enterPhoto(){this.prev=this.mode,this.mode=`photo`;let e=new hr().setFromQuaternion(this.cam.quaternion,`YXZ`);this.ph.p.copy(this.cam.position),this.ph.yaw=e.y,this.ph.pitch=e.x,this.ph.fov=this.cam.fov,this.ph.roll=0}leavePhoto(){this.mode=this.prev||`chase`,this.first=!0,this.fov=58}photo(e,t,n,r){let i=this.ph,a=t.k,o=(a.has(`ShiftLeft`)?18:4)*e;i.roll=G((i.roll||0)+e*.35*(+!!a.has(`KeyZ`)-!!a.has(`KeyX`)),-.6,.6),(t.panX||t.panY)&&(i.p.x-=Math.cos(i.yaw)*t.panX*.012,i.p.z+=Math.sin(i.yaw)*t.panX*.012,i.p.y+=t.panY*.012,t.panX=t.panY=0),i.yaw-=n*i.fov/60,i.pitch=G(i.pitch-r*i.fov/60,-1.5,1.5),i.fov=G(i.fov*(1+t.wheel*.06),8,95),t.wheel=0;let s=t6(-Math.sin(i.yaw)*Math.cos(i.pitch),Math.sin(i.pitch),-Math.cos(i.yaw)*Math.cos(i.pitch)),c=t6(Math.cos(i.yaw),0,-Math.sin(i.yaw)),l=t.out;i.p.addScaledVector(s,o*(+!!a.has(`KeyW`)-!!a.has(`KeyS`)+(t.device===`pad`?-(l.pitch||0):0))).addScaledVector(c,o*(+!!a.has(`KeyD`)-!!a.has(`KeyA`)+(t.device===`pad`?l.steer:0))),i.p.y+=o*(+!!a.has(`KeyE`)-!!a.has(`KeyQ`)),i.p.y=Math.max(i.p.y,this.t.height(i.p.x,i.p.z)+.12);let u=this.cam;u.position.copy(i.p),u.quaternion.setFromEuler(new hr(i.pitch,i.yaw,i.roll,`YXZ`)),u.fov=i.fov,u.updateProjectionMatrix(),u.updateMatrixWorld()}},r6=class{constructor(e){this.k=new Set,this.pressed=new Set,this.any=!1,this.mx=0,this.my=0,this.wheel=0,this.drag=!1,this.out={pedal:0,brake:0,rear:0,steer:0,sprint:!1,hop:!1,pitch:0},this.device=globalThis.matchMedia?.(`(pointer:coarse)`).matches?`touch`:`key`,this.touch={steer:0,pedal:0,brake:0,hop:!1,on:!1,ids:new Map},this.padPrev=[],this.lookX=0,this.lookY=0;for(let e of[`keydown`,`pointerdown`,`pointerup`,`touchend`,`click`])addEventListener(e,()=>this.gesture?.(),{capture:!0,passive:!0});addEventListener(`gamepadconnected`,()=>{this.device=`pad`}),addEventListener(`keydown`,e=>{e.target.closest?.(`input`)||([`Space`,`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,`Tab`].includes(e.code)&&e.preventDefault(),e.repeat||(this.pressed.add(e.code),this.any=!0),this.k.add(e.code),this.device=`key`)}),addEventListener(`keyup`,e=>this.k.delete(e.code)),this.letGo=()=>{this.k.clear(),this.drag=!1,this.touch.ids.clear(),this.touch.steer=this.touch.pedal=this.touch.brake=0,this.touch.hop=!1},addEventListener(`blur`,this.letGo),e.addEventListener(`mousedown`,e=>{this.drag=!0,this.any=!0});let t=null;e.addEventListener(`pointerdown`,e=>{t=[e.clientX,e.clientY]}),e.addEventListener(`pointerup`,e=>{t&&Math.hypot(e.clientX-t[0],e.clientY-t[1])<6&&(this.tap=[e.clientX/innerWidth,1-e.clientY/innerHeight]),t=null}),addEventListener(`mouseup`,()=>this.drag=!1),addEventListener(`mousemove`,e=>{(this.drag||document.pointerLockElement)&&(this.mx+=e.movementX,this.my+=e.movementY)}),addEventListener(`wheel`,e=>this.wheel+=Math.sign(e.deltaY),{passive:!0}),e.addEventListener(`contextmenu`,e=>e.preventDefault());let n=this.touch,r=()=>{n.steer=0,n.pedal=0,n.brake=0,n.hop=!1;for(let e of n.ids.values())if(e.left)n.steer=G((e.x-e.x0)/62,-1,1);else{let t=e.y-e.y0;t>46?n.brake=G((t-46)/60,.25,1):n.pedal=1,t<-46?e.up||(e.up=!0,n.hopF=8):t>-20&&(e.up=!1)}};e.addEventListener(`touchstart`,e=>{e.preventDefault(),this.any=!0,n.on=!0,this.device=`touch`;for(let t of e.changedTouches)n.ids.set(t.identifier,{x0:t.clientX,y0:t.clientY,x:t.clientX,y:t.clientY,left:t.clientX<innerWidth/2});r()},{passive:!1}),e.addEventListener(`touchmove`,e=>{if(e.preventDefault(),this.free){let t=[...n.ids.values()].slice(0,2),r=()=>t.length>1?Math.hypot(t[0].x-t[1].x,t[0].y-t[1].y):0,i=r(),a=0,o=0;for(let t of e.changedTouches){let e=n.ids.get(t.identifier);e&&(a+=t.clientX-e.x,o+=t.clientY-e.y,e.x=t.clientX,e.y=t.clientY)}t.length>1?(this.wheel-=(r()-i)/22,this.panX=(this.panX||0)+a/2,this.panY=(this.panY||0)+o/2):(this.mx-=a,this.my-=o)}else{for(let t of e.changedTouches){let e=n.ids.get(t.identifier);e&&(e.x=t.clientX,e.y=t.clientY)}r()}},{passive:!1});let i=e=>{for(let t of e.changedTouches)n.ids.delete(t.identifier);r()};e.addEventListener(`touchend`,i),e.addEventListener(`touchcancel`,i)}rumble(e,t){e=G(e,0,1),this.device===`pad`?[...navigator.getGamepads?.()||[]].find(Boolean)?.vibrationActuator?.playEffect?.(`dual-rumble`,{duration:t,strongMagnitude:e,weakMagnitude:e*.6})?.catch?.(()=>{}):this.device===`touch`&&e>.3&&navigator.vibrate?.(Math.round(8+22*e))}take(e){let t=this.pressed.has(e);return this.pressed.delete(e),t}read(){let e=this.k,t=this.out,n=(...t)=>+!!t.some(t=>e.has(t));t.pedal=n(`KeyW`,`ArrowUp`),t.brake=n(`KeyS`,`ArrowDown`),t.rear=n(`KeyX`,`ControlLeft`),t.steer=n(`KeyD`,`ArrowRight`)-n(`KeyA`,`ArrowLeft`),t.sprint=!!n(`ShiftLeft`,`ShiftRight`),t.hop=!!n(`Space`)||this.pressed.has(`Space`),this.pressed.delete(`Space`),t.pitch=t.brake?.6:0,this.lookX=this.lookY=0;let r=this.touch;r.on&&(t.pedal=Math.max(t.pedal,r.pedal),t.brake=Math.max(t.brake,r.brake),r.hopF>0&&(r.hopF--,t.hop=!0),r.steer&&(t.steer=r.steer));let i=navigator.getGamepads?.()[0]||[...navigator.getGamepads?.()||[]].find(Boolean);if(i){let e=e=>i.buttons[e]?.value||0,n=e=>{let t=i.axes[e]||0;return Math.abs(t)<.12?0:(t-Math.sign(t)*.12)/.88};(n(0)||e(7)||e(0)||e(6))&&(this.device=`pad`),n(0)&&(t.steer=Math.sign(n(0))*Math.abs(n(0))**1.35),t.pedal=Math.max(t.pedal,e(7)),t.brake=Math.max(t.brake,e(6)),t.rear=Math.max(t.rear,e(4)),t.sprint||=e(5)>.5||e(10)>.5,t.hop||=e(0)>.5,n(1)&&(t.pitch=n(1)),this.lookX=n(2),this.lookY=n(3);let r={0:`Any`,3:`KeyC`,8:`KeyP`,9:`Escape`,1:`KeyR`,2:`KeyT`,12:`KeyF`},a={0:`PadA`,1:`PadB`,12:`PadU`,13:`PadD`,14:`PadL`,15:`PadR`};i.buttons.forEach((e,t)=>{e.pressed&&!this.padPrev[t]&&(this.any=!0,t<17&&(this.device=`pad`),r[t]&&this.pressed.add(r[t]),a[t]&&this.pressed.add(a[t])),this.padPrev[t]=e.pressed});let o=[Math.round(i.axes[0]||0),Math.round(i.axes[1]||0)],s=this.axPrev||[0,0];o[0]&&o[0]!==s[0]&&this.pressed.add(o[0]>0?`PadR`:`PadL`),o[1]&&o[1]!==s[1]&&this.pressed.add(o[1]>0?`PadD`:`PadU`),this.axPrev=o}return t.back=t.brake>.5,t}},i6=(e,t,n,r)=>{let i=document.createElement(e);return t&&(i.className=t),r!=null&&(i.textContent=r),n?.append(i),i},a6=e=>e==null?`—`:`${Math.floor(e/60)}:${(e%60).toFixed(2).padStart(5,`0`)}`,o6=class{constructor(e){this.g=e;let t=this.root=document.getElementById(`ui`);this.hud=i6(`div`,`hud`,t),this.spd=i6(`b`,``,this.hud,`0`),i6(`span`,``,this.hud,`km/h`),this.dots=i6(`div`,`dots`,t),this.dot=l0.map(()=>i6(`i`,``,this.dots)),this.time=i6(`div`,`time`,t),this.tb=i6(`b`,``,this.time),this.tgap=i6(`i`,``,this.time),this.ts2=i6(`small`,``,this.time),this.cnt=i6(`div`,`count`,t),this.hint=i6(`div`,`hint`,t),this.toast=i6(`div`,`toast`,t),this.title=i6(`div`,`title`,t),i6(`h1`,``,this.title,`草原騎行`),this.start=i6(`p`,``,this.title),this.rings=[0,1].map(()=>{let e=i6(`div`,`ring`,t);return{e,i:i6(`i`,``,e)}}),this.photo=i6(`div`,`photo`,t),this.gridL=i6(`div`,`grid`,t);for(let e=0;e<4;e++)i6(`i`,``,this.gridL);this.foc=i6(`div`,`foc`,t),this.buildPhoto(),this.menu=i6(`div`,`menu`,t),this.menuOn=!1,this.build(),this.menu.onclick=t=>{t.target===this.menu&&e.toggleMenu(!1)},this.menuBtn=i6(`button`,`mbtn`,t,`≡`),this.menuBtn.setAttribute(`aria-label`,`選單`),this.menuBtn.onclick=t=>{t.stopPropagation(),e.toggleMenu()},this.vis=0,this.hq=[],this.hT=0,this.tT=0,this.last=-1}row(e,t,n,r){let i=i6(`div`,t.length>3?`row wide`:`row`,this.menu);i6(`span`,``,i,e);let a=i6(`div`,`opts`,i),o=t.map(([e,t])=>{let n=i6(`button`,``,a,t);return n.onclick=t=>{t.stopPropagation(),r(e),this.sync()},n._v=e,n});(this.rows??=[]).push({bs:o,cur:n}),(this.nav??=[]).push(o)}move(e,t){let n=this.nav;if(!this.at)this.at=[n.length-1,0];else{let r=this.at;if(t){r[0]=(r[0]+t+n.length)%n.length;let e=n[r[0]].findIndex(e=>e.classList.contains(`on`));r[1]=Math.max(0,e)}r[1]=(r[1]+e+n[r[0]].length)%n[r[0]].length}this.mark()}mark(){if(this.menu.querySelector(`.cur`)?.classList.remove(`cur`),!this.at)return;let e=this.nav[this.at[0]][this.at[1]];e.classList.add(`cur`),e.scrollIntoView({block:`nearest`})}press(){this.at&&this.nav[this.at[0]][this.at[1]].click()}build(){let e=this.g,t=t=>{e.setMode(t),e.toggleMenu(!1)};this.row(`騎法`,[[`roam`,`漫遊`]],()=>e.mode,t),this.row(`計時`,d0.map(e=>[e.id,e.name]),()=>e.mode,t),this.tbs=this.rows[1].bs.map(e=>i6(`small`,``,e)),this.row(`時刻`,[[`auto`,`隨時間`],[5.2,`清晨`],[12,`正午`],[19,`黃昏`],[23.4,`星夜`]],()=>e.hourSel,t=>e.setHour(t)),this.row(`鏡頭`,[[`chase`,`跟隨`],[`first`,`第一人稱`],[`orbit`,`環繞`]],()=>e.cam.mode,t=>e.setCam(t)),this.row(`畫質`,[[`auto`,`自動`],[`high`,`高`],[`mid`,`中`],[`low`,`低`]],()=>e.qSel,t=>{e.setQuality(t),e.saveOpt()}),this.row(`聲音`,[[!0,`開`],[!1,`關`]],()=>e.sound.on,t=>{e.sound.on=t,e.saveOpt()}),this.row(`配樂`,[[!0,`開`],[!1,`關`]],()=>e.sound.music,t=>{e.sound.music=t,e.saveOpt()});let n=i6(`div`,`row act`,this.menu),r=[];for(let[t,i]of[[`繼續騎`,()=>e.toggleMenu(!1)],[`找下一道光`,()=>{e.toggleMenu(!1),e.mode!==`roam`&&e.setMode(`roam`),e.guide()}],[`相片模式`,()=>{e.toggleMenu(!1),e.togglePhoto()}],[`從頭開始`,()=>{e.stage&&!this.sure?(this.sure=1,r[3].textContent=`再按一次，${e.stage} 道光會熄掉`):(e.toggleMenu(!1),e.restart())}]]){let e=i6(`button`,``,n,t);e.onclick=e=>{e.stopPropagation(),i()},r.push(e)}this.nav.push(r),this.acts=r}buildPhoto(){let e=this.g,t=this.photo,n=this.phTip=i6(`p`,``,t),r=i6(`div`,`bar`,t),i=(e,t)=>{let n=i6(`button`,``,r,e);return n.onclick=e=>{e.stopPropagation(),t()},n},a=(t,n,i)=>{let a=i6(`button`,`hold`,r,t);a.setAttribute(`aria-label`,i),a.onpointerdown=t=>{t.preventDefault(),e.input.k.add(n)},a.onpointerup=a.onpointerleave=a.onpointercancel=()=>e.input.k.delete(n)},o=e=>i6(`span`,``,r,e);a(`◂`,`BracketLeft`,`時刻往前`),o(`時刻`),a(`▸`,`BracketRight`,`時刻往後`),a(`◂`,`KeyZ`,`往左傾`),o(`傾斜`),a(`▸`,`KeyX`,`往右傾`),this.phB={dof:i(``,()=>e.photoSet(`dof`)),grid:i(`構圖線`,()=>e.photoSet(`grid`)),beams:i(`光柱`,()=>e.photoSet(`beams`))},i(`存圖`,()=>e.savePhoto()).className=`main`,i(`離開`,()=>e.togglePhoto()),this.phTip=n}setPhoto(e){this.photo.classList.toggle(`show`,e),e?(this.toast.classList.remove(`show`),this.hint.classList.remove(`show`),this.tT=this.hT=0,this.phTip.textContent={touch:`單指轉向　雙指縮放與平移　點畫面對焦`,pad:`搖桿移動與轉向　A 存圖　View 離開`}[this.g.input.device]||`WASD QE 移動　拖曳轉向　滾輪變焦　點畫面對焦　[ ] 時刻　Z X 傾斜　V 景深　G 構圖線　B 光柱　Enter 存圖　P 離開`,this.syncPhoto(this.g.shot)):(this.gridL.classList.remove(`show`),this.g.fx.beams.forEach(e=>{e.m.material.visible=!0}))}syncPhoto(e,t){if(this.phB.dof.textContent=`景深　`+[`關`,`弱`,`中`,`強`][e.lv],this.phB.dof.classList.toggle(`on`,e.lv>0),this.phB.grid.classList.toggle(`on`,!!e.grid),this.phB.beams.classList.toggle(`on`,e.beams),this.gridL.classList.toggle(`show`,!!e.grid),t){let t=this.foc;t.style.left=e.x*100+`%`,t.style.top=(1-e.y)*100+`%`,t.classList.remove(`show`),t.offsetWidth,t.classList.add(`show`)}}sync(){for(let e of this.rows){let t=e.cur();e.bs.forEach(e=>e.classList.toggle(`on`,e._v===t))}d0.forEach((e,t)=>{let n=this.g.bestOf(e.id);this.tbs[t].textContent=n?`最佳 `+a6(n.time):`還沒騎過`})}setMenu(e){this.menuOn=e,this.menu.classList.toggle(`show`,e),this.root.classList.toggle(`menu-on`,e),e&&(this.sync(),this.sure=0,this.acts[3].textContent=`從頭開始`,this.menu.scrollTop=0,this.at=null,this.g.input.device===`pad`?this.move(0,0):this.mark())}tip(e,t,n,r=3.6){let i=this.seen??={};i[e]||(i[e]=1,this.hq.push([this.g.input.device===`touch`?n:t,r]))}say(e,t=3.4,n=``,r=!1){this.toast.classList.toggle(`low`,r),this.toast.innerHTML=``,i6(`div`,``,this.toast,e),n&&i6(`small`,``,this.toast,n),this.toast.classList.add(`show`),this.tT=t}drawRings(e,t){let n={true:null,false:null};if(t&&e.input.device===`touch`)for(let t of e.input.touch.ids.values())n[t.left]??=t;[n.true,n.false].forEach((t,n)=>{let r=this.rings[n],i=!!t&&!this.menuOn;if(r.on!==i&&(r.on=i,r.e.classList.toggle(`on`,i)),!i)return;!r.dim&&e.phys.dist>260&&(r.dim=1,r.e.classList.add(`dim`));let a=Math.max(-34,Math.min(34,(t.x-t.x0)*.55)),o=Math.max(-34,Math.min(34,(t.y-t.y0)*.55));r.e.style.transform=`translate(${t.x0}px,${t.y0}px)`,r.i.style.transform=n?`translate(0,${o}px)`:`translate(${a}px,0)`})}update(e,t){let n=t.phys,r=n.onF||n.onR?Math.abs(n.vf):Math.hypot(n.vx,n.vz);this.sv=Math.abs(r-(this.sv??r))>6?r:(this.sv??r)+(r-(this.sv??r))*(1-Math.exp(-9*e));let i=Math.round(this.sv*3.6),a=t.state;i!==this.last&&(this.spd.textContent=i,this.last=i);let o=a===`ride`&&!t.hideUI;if(this.root.classList.toggle(`off`,!!t.hideUI),this.hud.style.opacity=o?i>1?.8:.25:0,this.dots.style.opacity=o&&t.dotT>0&&t.mode===`roam`?.9:0,this.dot.forEach((e,n)=>e.classList.toggle(`on`,t.fx.beacons[n].done)),this.title.classList.toggle(`show`,a===`title`&&!t.hideUI),a===`title`){let e={touch:`點一下畫面開始`,pad:`按任意鈕開始`}[t.input.device]||`按任意鍵開始`;e!==this.sT&&(this.start.textContent=this.sT=e)}if(this.drawRings(t,o),this.menuBtn.style.opacity=a===`photo`||a===`finale`||a===`title`?0:t.input.device===`touch`?.85:.5,this.hT>0)this.hT-=e,this.hT<=0&&this.hint.classList.remove(`show`);else if(this.hq.length&&o&&!this.menuOn){let[e,t]=this.hq.shift(),n=e.split(`|`);this.hint.textContent=n[1]?``:e,this.hint.classList.toggle(`two`,!!n[1]),n[1]&&n.forEach(e=>i6(`span`,``,this.hint,e)),this.hint.classList.add(`show`),this.hT=t}this.tT>0&&(this.tT-=e,this.tT<=0&&this.toast.classList.remove(`show`));let s=t.trial;this.time.style.opacity=t.mode!==`roam`&&o?1:0;let c=s?.state===`count`?Math.ceil(s.c)+``:s?.state===`run`&&s.t<.9?`出發`:``;if(this.cs!==c&&(this.cs=c,c&&(this.cnt.textContent=c),this.cnt.classList.toggle(`show`,!!c&&o)),s){let e=a6(s.t);this.ts!==e&&(this.tb.textContent=e,this.ts=e);let t=s.state===`run`,n=t&&s.gap!=null&&s.t>2?s.gap:null,r=n==null?``:Math.abs(n)<.05?`並肩`:(n<0?`快 `:`慢 `)+Math.abs(n).toFixed(1)+` 秒`,i=t?`剩 `+Math.round(s.left/5)*5+` 公尺`:``;this.t2!==i&&(this.ts2.textContent=i,this.t2=i),this.t3!==r&&(this.tgap.textContent=r,this.t3=r,this.tgap.className=n<0?`up`:``),this.time.classList.toggle(`up`,n!=null&&n<0)}}},s6=.46,c6=44100,l6=Math.PI*2;function u6(e,t,n,r,i,a,o){let s=l6*r/c6,c=Math.sin(s)/(2*i),l=1+c,u=c/l,d=-2*Math.cos(s)/l,f=(1-c)/l,p=a*c6|0,m=e.length,h=n*c6|0,g=Math.max(2,Math.min(p*.12,60)),_=1/(p*.24),v=0,y=0,b=0,x=0;for(let n=0;n<p;n++){let r=(t()*2-1)*(n<g?n/g:Math.exp((g-n)*_)),i=u*(r-y)-d*b-f*x;y=v,v=r,x=b,b=i,e[(h+n)%m]+=i*o}}function d6(e,t,n,r,i,a){let o=i*c6|0,s=e.length,c=n*c6|0,l=t()*6;for(let t=0;t<o;t++){let n=t/o;l+=l6*r*(1+n*.7)/c6,e[(c+t)%s]+=Math.sin(l)*Math.min(1,n*14)*Math.exp(-n*4.5)*a}}var f6=(e,t)=>{let n=Array.from({length:t},e);return e=>{let r=(e%1+1)%1*t,i=r|0,a=r-i,o=a*a*(3-2*a);return n[i%t]*(1-o)+n[(i+1)%t]*o}},p6=(e,t)=>{let n=0;for(let t of e)n+=t*t;let r=t/Math.sqrt(n/e.length+1e-12);for(let t=0;t<e.length;t++){let n=e[t]*r;e[t]=n/(1+Math.abs(n)*.5)}},m6=e=>e()**3*1.6+.12,h6={white:[4,1,(e,t)=>{for(let n=0;n<t.length;n++)t[n]=e()*2-1}],brown:[6,1,(e,t)=>{let n=0;for(let r=0;r<t.length;r++)n=(n+(e()*2-1)*.035)*.996,t[r]=n*2.4;let r=8820;for(let e=0;e<r;e++){let n=e/r;t[t.length-r+e]=t[t.length-r+e]*(1-n)+t[e]*n}}],wind:[9,1,(e,t)=>{h6.brown[2](e,t);let n=f6(e,11),r=f6(e,47);for(let e=0;e<t.length;e++){let i=e/t.length;t[e]*=.35+.85*n(i)+.45*r(i)*n(i)}}],rustle:[6,1,(e,t)=>{let n=f6(e,19);for(let r=0;r<1500;r++){let r=e();e()>.25+n(r)||u6(t,e,r*6,1300*6**e(),.8+e()*1.4,.006+.045*e()*e(),m6(e))}p6(t,.2)}],stems:[6,1,(e,t)=>{for(let n=0;n<110;n++){let n=e()*6,r=1100*3.4**e();u6(t,e,n,r,1.6,.004+.01*e(),m6(e)*1.6),e()<.4&&u6(t,e,n+.012+e()*.02,r*1.3,1.4,.02+e()*.03,m6(e)*.6)}p6(t,.13)}],crunch:[5,1,(e,t)=>{for(let n=0;n<1500;n++)u6(t,e,e()*5,900*6**e(),1+e()*1.5,.0015+.006*e(),m6(e));for(let n=0;n<60;n++)u6(t,e,e()*5,420+900*e(),1.8,.008+.012*e(),m6(e)*1.8);p6(t,.18)}],water:[7,1,(e,t)=>{let n=f6(e,23);for(let r=0;r<620;r++){let r=e();e()>.3+n(r)||d6(t,e,r*7,280*6.5**e(),.012+.06*e(),m6(e)*.7)}for(let n=0;n<700;n++)u6(t,e,e()*7,600*6**e(),.7,.02+.07*e(),m6(e)*.8);p6(t,.2)}],link:[1,1,(e,t)=>{for(let n=0;n<32;n++){let r=(n+(e()-.5)*.3)/32+.001;u6(t,e,r,2400+2600*e(),2,.004+.003*e(),.5+.7*e()),u6(t,e,r+.008,1500+700*e(),1.5,.006,.3*e())}p6(t,.12)}],ratch:[.5,1,(e,t)=>{for(let n=0;n<27;n++){let r=n/27*t.length+(e()-.5)*20|0,i=.6+.4*e();for(let n=0;n<260&&r+n<t.length;n++)t[Math.max(0,r+n)]+=(e()*2-1)*Math.exp(-n/34)*i}}],night:[8,2,(e,t,n)=>{for(let r=0;r<5;r++){let i=3900+340*r+e()*160,a=11+r*2+(e()*3|0),o=3+(e()*2|0),s=.026+e()*.006,c=r/4,l=.5+.7*e(),u=e()*8,d=2+(e()*a|0);for(let r=0;r<a;r++)if(r!==d)for(let d=0;d<o;d++){let f=(u+r*8/a+(e()-.5)*.02+d*s)%8,p=l*(.6+.4*d/o);u6(t,e,f,i,24,.022,p*Math.cos(c*1.57)*5),u6(n,e,f+3e-4,i,24,.022,p*Math.sin(c*1.57)*5)}}for(let r=0;r<304;r++){let i=r/38,a=.5*(.6+.4*Math.sin(i*l6/4));u6(t,e,i,3150,14,.02,a),u6(n,e,i+.009,3260,14,.02,a)}p6(t,.1),p6(n,.1)}],day:[9,2,(e,t,n)=>{for(let r=0;r<4;r++){let i=5600+e()*2400,a=r/3,o=48+e()*26;for(let s=0;s<3;s++){let c=(s*3+e()*1.6+r*.7)%9,l=(.5+e()*1.1)*o|0,u=.4+e()*.6;for(let r=0;r<l;r++){let s=Math.sin(Math.PI*Math.min(1,r/l*1.15+.05))*u*(.7+.5*e());u6(t,e,(c+r/o)%9,i,2.2,.009,s*Math.cos(a*1.57)),u6(n,e,(c+r/o)%9,i,2.2,.009,s*Math.sin(a*1.57))}}}p6(t,.09),p6(n,.09)}],space:[2.4,2,(e,t,n)=>{for(let r of[t,n]){let t=0;for(let n=900;n<r.length;n++){let i=n/c6;t+=(e()*2-1-t)*q(.42,.1,Math.min(1,i)),r[n]=t*Math.exp(-i*2.9)*Math.min(1,(n-900)/2600)}p6(r,.0042)}}]},g6={},_6=e=>{if(g6[e])return g6[e];let[t,n,r]=h6[e],i=Array.from({length:n},()=>new Float32Array(t*c6|0));return r(p0(7+e.length*31+e.charCodeAt(0)),...i),g6[e]=i},v6=class{constructor(){this.on=!0,this.music=!0,this.ctx=null,this.acc=0}prep(){let e=Object.keys(h6).filter(e=>!g6[e]);e.length&&!this.ctx&&(_6(e[0]),setTimeout(()=>this.prep(),60))}sleep(e){let t=this.ctx;t?.suspend&&t.state!==`closed`&&(e?t.suspend():t.resume()).catch(()=>{})}start(e){if(!this.dead)try{this.open(e)}catch(e){this.dead=!0,this.ctx=null,console.warn(`聲音無法啟動`,e.message)}}open(e){if(this.ctx){this.ctx.state!==`running`&&this.ctx.resume?.()?.catch?.(()=>{});return}let t=window.AudioContext||window.webkitAudioContext;if(!e&&!t)return;let n=this.ctx=e||new t,r=this.R=p0(7);this.B={};for(let e in h6){let t=_6(e),r=n.createBuffer(t.length,t[0].length,e===`space`?n.sampleRate:c6);t.forEach((e,t)=>r.getChannelData(t).set(e)),this.B[e]=r}let i=e=>{let t=n.createGain();return t.gain.value=e,t},a=(e,t,r=.7)=>{let i=n.createBiquadFilter();return i.type=e,i.frequency.value=t,i.Q.value=r,i};this.G=i,this.F=a,this.master=i(this.on?s6:0);let o=n.createDynamicsCompressor();o.threshold.value=-14,o.knee.value=10,o.ratio.value=12,o.attack.value=.002,o.release.value=.18,this.master.connect(a(`highpass`,42)).connect(o).connect(i(.85)).connect(n.destination);let s=n.createConvolver();s.normalize=!1,s.buffer=this.B.space,this.rev=i(1),this.rev.connect(s).connect(i(.55)).connect(this.master);let c=(e,t,o)=>{let s=n.createBufferSource();s.buffer=this.B[e],s.loop=!0;let c=i(0),l=[],u=s,d;for(let e of t){let t=a(...e);u.connect(t),u=t,l.push(t)}return u.connect(c),o==null?c.connect(this.master):(d=n.createStereoPanner(),d.pan.value=o,c.connect(d).connect(this.master)),s.start(0,r()*s.buffer.duration*.9),{s,g:c.gain,f:l,r:s.playbackRate,pan:d?.pan}};this.windL=c(`wind`,[[`bandpass`,320,.5],[`highpass`,130]],-.6),this.windR=c(`wind`,[[`bandpass`,380,.5],[`highpass`,140]],.6),this.hiss=c(`white`,[[`bandpass`,2600,.5]]),this.blow=c(`rustle`,[[`highpass`,1500],[`lowpass`,5200]],-.2),this.leaf=c(`rustle`,[[`highpass`,900],[`lowpass`,7200]],.12),this.stem=c(`stems`,[[`highpass`,500]],.2),this.tyre=c(`brown`,[[`lowpass`,210,.7],[`highpass`,70]]),this.grit=c(`crunch`,[[`highpass`,380],[`lowpass`,6500]]),this.skid=c(`crunch`,[[`bandpass`,1100,.5]]),this.rat=c(`ratch`,[[`bandpass`,3300,.9]]),this.chain=c(`link`,[[`highpass`,1300]],.08),this.bugs=c(`night`,[]),this.bugs2=c(`day`,[]),this.water=c(`water`,[[`lowpass`,5200]],0),this.hum=c(`brown`,[[`lowpass`,70,.8],[`highpass`,34]]),this.hum2=c(`brown`,[[`bandpass`,78,9]]),this.hum3=c(`brown`,[[`bandpass`,118,12]],-.3),this.nextBird=2,this.nextBleat=3,this.pad()}pad(){let e=this.ctx;this.padG=this.G(0);let t=this.F(`lowpass`,620);this.padG.connect(t),t.connect(this.master);let n=this.G(.5);t.connect(n).connect(this.rev),this.mus=this.G(0),this.mus.connect(this.F(`lowpass`,1900)).connect(this.rev);let r=this.G(.35);this.mus.connect(r).connect(this.master),this.osc=[0,1,2,3].map(t=>{let n=e.createOscillator(),r=e.createOscillator(),i=this.G(.05);return n.type=`triangle`,r.type=`sine`,r.detune.value=7,n.connect(i),r.connect(i),i.connect(this.padG),n.start(),r.start(),{a:n,b:r,g:i}}),this.ch=0,this.chT=0,this.noteT=5}note(e,t,n=0){let r=this.ctx,i=r.currentTime+n;for(let[n,a,o]of[[1,1,3.4],[2.003,.28,1.6],[3.01,.1,.7]]){let s=r.createOscillator(),c=r.createGain();s.frequency.value=e*n,c.gain.setValueAtTime(0,i),c.gain.linearRampToValueAtTime(t*a,i+.012),c.gain.exponentialRampToValueAtTime(1e-4,i+o),s.connect(c).connect(this.mus),s.start(i),s.stop(i+o+.05)}}set(e,t,n=.08){e.setTargetAtTime(t,this.ctx.currentTime,n)}burst({f:e=800,q:t=.8,d:n=.1,g:r=.3,type:i=`bandpass`,f2:a,buf:o=`white`,at:s=0,pan:c,rev:l=0,rate:u=1}){if(!this.ctx)return;let d=this.ctx,f=d.currentTime+s,p=d.createBufferSource(),m=this.B[o];p.buffer=m,p.playbackRate.value=u;let h=this.F(i,e,t);a&&(h.frequency.setValueAtTime(e,f),h.frequency.exponentialRampToValueAtTime(a,f+n));let g=d.createGain();g.gain.setValueAtTime(0,f),g.gain.linearRampToValueAtTime(r,f+.004),g.gain.exponentialRampToValueAtTime(4e-4,f+n),p.connect(h).connect(g);let _=g;if(c&&(_=d.createStereoPanner(),_.pan.value=c,g.connect(_)),_.connect(this.master),l){let e=this.G(l);_.connect(e).connect(this.rev)}p.start(f,this.R()*Math.max(0,m.duration-(n+.1)*u),(n+.05)*Math.max(1,u))}glass(e,t,n,r){let i=this.ctx,a=i.currentTime+t,o=i.createBufferSource();o.buffer=this.B.white,o.loop=!0;let s=this.F(`bandpass`,e,55),c=this.F(`bandpass`,e*1.002,27.5),l=i.createGain(),u=r*Math.sqrt(1212750/e);l.gain.setValueAtTime(0,a),l.gain.linearRampToValueAtTime(u,a+n*.16),l.gain.exponentialRampToValueAtTime(u*.002,a+n),o.connect(s).connect(c).connect(l),l.connect(this.rev);let d=this.G(.6);l.connect(d).connect(this.master),o.start(a,this.R()*3),o.stop(a+n+.1)}event(e,t){if(!this.ctx)return;let n=this.R,r=t?.surf===`grass`||!t?.surf,i=t?.surf===`water`?`water`:r?`rustle`:`crunch`,a=e=>this.burst(e);switch(e.type){case`land`:{let t=K(e.imp/8);a({f:130,f2:55,q:.7,d:.22,g:.5+t,type:`lowpass`,buf:`brown`}),a({f:620,f2:260,q:.7,d:.16,g:.1+.22*t,at:.02}),a({f:r?2600:1700,q:.4,d:.2+.14*t,g:.35+.8*t,buf:i});for(let e=0;e<2+2*t;e++)a({f:2300+900*n(),q:1.6,d:.03,g:(.1+.16*t)/(1+e),at:.05+e*.055+n()*.015});break}case`hop`:a({f:420,f2:900,q:.6,d:.12,g:.16}),a({f:2200,q:.5,d:.14,g:.3,buf:i});break;case`shift`:a({f:3100,q:2,d:.035,g:.55}),a({f:1500,q:1.6,d:.05,g:.5,at:.035+n()*.02}),a({f:2600,q:1.2,d:.05,g:.22,at:.08});break;case`splash`:a({f:1100+900*n(),q:.5,d:.22,g:.55,buf:`water`,rate:1+n()*.5}),a({f:3e3,q:.5,d:.1,g:.05});break;case`crash`:a({f:200,f2:70,q:.6,d:.4,g:1.2,type:`lowpass`,buf:`brown`}),a({f:1800,q:.4,d:.5,g:1.1,buf:i});for(let e=0;e<5;e++)a({f:900+2400*n(),q:1.4,d:.05,g:.22/(1+e*.5),at:.04+e*.07+n()*.04});break;case`bump`:a({f:260,f2:100,q:.8,d:.15,g:.6,type:`lowpass`,buf:`brown`}),a({f:2100,q:1.4,d:.035,g:.1,at:.02});break;case`beacon`:[196,293.7,392,587.3].forEach((e,t)=>this.glass(e,t*.22,5+t*.4,.05)),this.glass(98,0,4.5,.06),a({f:60,q:2,d:3.5,g:.8,type:`lowpass`,buf:`brown`}),a({f:500,f2:2600,q:.5,d:1.4,g:.07,buf:`rustle`,rev:.6});break;case`count`:a({f:820,q:4,d:.1,g:2.6,rev:.25}),a({f:2300,q:2.5,d:.03,g:.5});break;case`go`:a({f:1240,q:4,d:.13,g:3.2,rev:.3}),a({f:820,q:4,d:.14,g:2,at:.006,rev:.3}),a({f:500,f2:2400,q:.6,d:.6,g:.5});break;case`flush`:for(let e=0;e<9;e++)a({f:900+500*n(),q:.7,d:.06,g:.05,at:e*.048+n()*.04});break;case`wings`:for(let t=0;t<8;t++)a({f:420+160*n(),f2:260,q:.7,d:.11,g:.2*e.k/(1+t*.12),at:t*.19+n()*.02,pan:e.pan,rev:.2});break;case`bleat`:this.bleat(e.k,e.pan)}}bleat(e,t){let n=this.ctx,r=this.R,i=n.currentTime,a=r()<.3,o=a?330+r()*60:190+r()*60,s=(a?.45:.7)+r()*.35,c=n.createOscillator(),l=n.createOscillator(),u=this.G(o*.07),d=this.G(.7),f=this.G(.3),p=this.G(0),m=n.createBufferSource(),h=this.G(.22),g=n.createStereoPanner(),_=this.F(`lowpass`,900+3200*e),v=this.G(.5);c.type=`sawtooth`,m.buffer=this.B.white,l.frequency.value=7.4+r()*1.8,c.frequency.setValueAtTime(o*.92,i),c.frequency.linearRampToValueAtTime(o*1.06,i+s*.25),c.frequency.linearRampToValueAtTime(o*.88,i+s),l.connect(u).connect(c.frequency),l.connect(f).connect(d.gain),c.connect(d),m.connect(h).connect(d);for(let[e,t,n]of[[a?900:680,4,1],[a?1500:1180,5,.6],[2750,6,.28]]){let r=this.F(`bandpass`,e,t),i=this.G(n);d.connect(r).connect(i).connect(p)}let y=1.1*e;p.gain.setValueAtTime(0,i),p.gain.linearRampToValueAtTime(y,i+.06),p.gain.setValueAtTime(y,i+s*.7),p.gain.linearRampToValueAtTime(0,i+s),g.pan.value=G(t||0,-1,1),p.connect(_).connect(g),g.connect(this.master),g.connect(v).connect(this.rev);for(let e of[c,l,m])e.start(i),e.stop(i+s+.02)}bird(e=1){let t=this.ctx,n=this.R,r=t.currentTime+.02,i=t.createOscillator(),a=this.G(0),o=n(),s=n(),c=t.createStereoPanner(),l=this.F(`lowpass`,q(7500,3600,o)),u=this.G(.35+o*.7),d=this.G(q(.115,.038,o)*e);c.pan.value=n()*1.8-.9;let f=r,p=(e,t,n,r=1)=>{i.frequency.setValueAtTime(e,f),i.frequency.exponentialRampToValueAtTime(t,f+n),a.gain.setValueAtTime(0,f),a.gain.linearRampToValueAtTime(r,f+Math.min(.012,n*.3)),a.gain.setValueAtTime(r,f+n*.55),a.gain.linearRampToValueAtTime(0,f+n),f+=n};if(s<.45)for(let e=0;e<4+n()*4;e++){let e=2900+n()*2200,t=.8+n()*.5,r=.035+n()*.05,i=3+(n()*5|0);for(let a=0;a<i;a++)p(e,e*t,r,.6+.4*n()),n()<.5&&p(e*1.12,e*.9,r*.6,.5),f+=.012+n()*.02}else if(s<.72){let e=2100+n()*900;for(let t=0;t<2+n()*2;t++)p(e*1.18,e*1.12,.16),f+=.05,p(e,e*.94,.24,.9),f+=.22+n()*.15}else{let e=3400+n()*1500;for(let t=0;t<2+n()*4;t++)p(e*1.2,e*.7,.05+n()*.03),f+=.07+n()*.06}i.connect(a).connect(l).connect(d).connect(c),c.connect(this.master),c.connect(u).connect(this.rev),i.start(r),i.stop(f+.1)}update(e,t,n){let r=this.ctx;if(!r||(this.acc+=e,this.acc<1/31))return;e=this.acc,this.acc=0;let i=(e,t,n)=>this.set(e,t,n);i(this.master.gain,this.on&&!n.mute?s6:0,.15);let a=t.speed,o=t.ground,s=n.gust,c=n.night,l=(a/17)**2,u=(t.surf===`grass`?t.grass:0)+1.1*(t.bush||0),d=t.surf===`water`,f=t.surf===`gravel`,p=t.surf===`path`,m=1-K(a/5),h=1-.5*m;i(this.windL.g,(.11+.26*s)*h+l*.95),i(this.windR.g,(.11+.24*s)*h+l*.9),i(this.windL.f[0].frequency,240+a*34+s*160+m*260),i(this.windR.f[0].frequency,270+a*38+s*130+m*330),i(this.windL.r,.85+a*.03),i(this.windR.r,.8+a*.032),i(this.hiss.g,(a/20)**2*.09),i(this.blow.g,.02+s*.1+m*(.03+s*.16),.5);let g=t.cad>8?1+.3*Math.cos(t.crank*2):1;i(this.leaf.g,o*K(a/9)*u*(.12+.8*u)*g,.05),i(this.leaf.r,.72+a*.04),i(this.leaf.f[0].frequency,700+a*55),i(this.stem.g,o*K(a/2.2)*u*q(.75,.4,K(a/10))*g),i(this.stem.r,G(.45+a*.11,.4,1.9)),i(this.tyre.g,o*K(a/10)*(u?.28:.34)),i(this.tyre.f[0].frequency,120+a*14),i(this.grit.g,o*K(a/8)*(p?.44:f?.75:d?0:.04)),i(this.grit.r,(f?.55:.8)+a*.045),i(this.skid.g,t.skid*K(a/5)*1.1*o,.04);let _=t.cad<8&&a>.6;i(this.rat.g,_?.55:0,.03),i(this.rat.r,G(a/(2*Math.PI*.37)*.5,.05,5),.05),i(this.chain.g,t.cad>8?.16+.1*Math.cos(t.crank*2):0,.04),i(this.chain.r,G(t.cad/60,.2,2),.06),i(this.water.g,Math.max(d?K(a/6)*.9:0,(n.nearWater||0)*.42),.25),i(this.water.pan,G(n.waterPan||0,-.8,.8),.3),i(this.bugs.g,.42*c*(1-.5*K(a/14)),.8),i(this.bugs2.g,.3*(1-c)*(1-n.cold)*(1-.5*K(a/14)),.8);let v=r.currentTime,y=.6+.4*Math.sin(v*.17)*Math.sin(v*.071+1);i(this.hum.g,.034+n.finale*.116,.8),i(this.hum2.g,(.1+n.finale*.22)*y,.8),i(this.hum3.g,(.05+n.finale*.16)*(1.4-y),.8),this.nextBird-=e,this.nextBird<0&&(this.nextBird=c>.5?9:(1.6+this.R()*6)*(1-.4*n.cold),c<.5&&this.bird(1+.7*K(a/8))),n.sheep&&(this.nextBleat-=e,this.nextBleat<0&&(this.nextBleat=2.5+this.R()*8+c*14,this.bleat(n.sheep.k,n.sheep.pan)));let b=[[98,146.8,220,246.9],[87.3,130.8,196,220],[73.4,146.8,185,220],[82.4,123.5,196,246.9]];if(this.chT-=e,this.chT<0){this.chT=14;let e=this.cur=b[this.ch++%4];this.osc.forEach((t,n)=>{i(t.a.frequency,e[n],1.8),i(t.b.frequency,e[n]*2,2.4)})}if(i(this.padG.gain,this.music?.14+n.finale*.28:0,3),i(this.mus.gain,+!!this.music,.5),this.noteT-=e,this.noteT<0){let e=n.finale>.3;if(this.noteT=e?.7+this.R()*1.3:4+this.R()*7,this.music){let t=this.cur,n=()=>t[1+(this.R()*3|0)]*(this.R()<.5?2:1)*(e&&this.R()<.4?2:1);this.note(n(),e?.05:.032),this.R()<.45&&this.note(n(),.022,.32+this.R()*.3)}}}},y6=(e,t,n)=>new V(e,t,n),b6={open:{title:1,hour:5.3,sim:1.2},ride:{at:[-20,800,-.1,6],hour:7.2,sim:3,input:{pedal:1}},side:{at:[-60,760,0,5.5],hour:8.5,sim:1.6,input:{pedal:1},cam:[2.7,.95,-.1],look:[0,.98,-.05],fov:45},pedal:{at:[-1200,560,0,5],hour:16.5,sim:1.5,input:{pedal:1},cam:[1.55,.8,1.25],look:[0,.85,.05],fov:48},front:{at:[-1200,560,0,5],hour:8.5,sim:1.5,input:{pedal:1},cam:[1.1,1.2,-2.6],look:[0,.95,0],fov:38},grass:{at:[60,640,.3,0],hour:17.8,sim:.5,world:[66,.42,634],lookW:[50,.1,600],fov:50,hideRig:1},track:{at:[-60,760,0,6],hour:9,sim:4.5,input:{pedal:1,steer:.12},cam:[1.5,2.3,-3.2],look:[-.2,.2,5],fov:60},macro:{at:[-60,690,.3,0],hour:10.5,sim:.5,world:[-52,.34,700],lookW:[-53.2,.1,698.8],fov:42,hideRig:1},low:{at:[-60,690,.3,0],hour:7.4,sim:.5,world:[-52,.75,700],lookW:[-70,.15,684],fov:55,hideRig:1},slope:{at:[-150,480,.3,0],hour:9,sim:.3,world:[-60,26,830],lookW:[-180,-8,420],fov:50},isle:{at:[0,700,0,0],hour:8.2,sim:.5,world:[20,6,860],lookA:[600,2050,-9e3],fov:46},mainC:{at:[0,700,0,0],hour:8.2,sim:.5,world:[20,40,860],lookA:[1300,2700,-9200],fov:30,clear:1},hullC:{at:[0,700,0,0],hour:9.5,sim:.5,world:[20,40,860],lookA:[1500,2350,-9200],fov:11,clear:1},haloC:{at:[0,700,0,0],hour:16,sim:.5,world:[20,40,860],lookA:[-4700,2950,-7600],fov:20,clear:1},westC:{at:[0,700,0,0],hour:9,sim:.5,world:[20,40,860],lookA:[-8800,2400,-2300],fov:26,clear:1},nightC:{at:[0,700,0,0],hour:22.6,sim:.5,world:[20,40,860],lookA:[600,2500,-9200],fov:34,clear:1,stage:7},terrC:{at:[0,700,0,0],hour:11,sim:.5,world:[20,40,860],lookA:[6300,2350,-6400],fov:20,clear:1},eastC:{at:[0,700,0,0],hour:15,sim:.5,world:[20,40,860],lookA:[9100,3200,2100],fov:18,clear:1},southC:{at:[0,700,0,0],hour:15,sim:.5,world:[20,40,860],lookA:[-2600,2900,8200],fov:22,clear:1},wandC:{at:[0,700,0,0],hour:9,sim:.5,shade:[-400,300],world:[20,40,860],lookA:[2825,3370,1404],fov:30,clear:1},ringC:{at:[0,700,0,0],hour:9,sim:14,world:[20,40,860],lookA:[3600,3100,-9200],fov:9,clear:1,stage:7},duskC:{at:[0,700,0,0],hour:19.4,sim:.5,world:[20,40,860],lookA:[600,2300,-9200],fov:38,stage:4,clear:1},tele:{at:[0,700,0,0],hour:8.2,sim:.5,world:[20,40,860],lookA:[1100,2300,-9200],fov:15},shadow:{at:[-60,520,.2,6],hour:9.5,sim:1,input:{pedal:1},shade:[-560,420],world:[120,30,780],lookW:[-60,0,380],fov:62},shadeC:{at:[-60,520,.2,6],hour:9.5,sim:1,shade:[-560,420],world:[-300,1150,2100],lookW:[-480,0,420],fov:62,clear:1,hideRig:1},flowers:{at:[-420,350,-.1,5],hour:8.4,sim:2,input:{pedal:1}},creek:{at:[262,-484,.25,4.5],hour:15.5,sim:1.6,input:{pedal:1},world:[272,2.1,-486],lookW:[252,.2,-499],fov:62},dusk:{at:[-120,560,-.75,6],hour:19.15,sim:2,input:{pedal:1}},night:{at:[-120,640,0,5],hour:23.4,sim:2,input:{pedal:1}},dawnS:{at:[-20,800,0,6],hour:5.1,sim:1,input:{pedal:1}},mornS:{at:[-20,800,.9,6],hour:6.6,sim:1,input:{pedal:1}},noonS:{at:[-20,800,0,6],hour:12.2,sim:1,input:{pedal:1}},goldS:{at:[-20,800,0,6],hour:18.2,sim:1,input:{pedal:1}},sunsS:{at:[-20,800,-.95,6],hour:19,sim:1,input:{pedal:1}},blueS:{at:[-20,800,0,6],hour:20.2,sim:1,input:{pedal:1}},nightS:{at:[-20,800,0,6],hour:23.2,sim:1,input:{pedal:1}},cloudS:{at:[0,700,0,0],hour:10,sim:.5,world:[20,3,860],lookA:[-5200,2900,-6200],fov:52,hideRig:1},brook:{at:[53,-431,0,3],hour:11,sim:.5,world:[50,1.6,-443.4],lookW:[40.1,.1,-440.4],fov:62,hideRig:1},lake:{at:[-1010,-640,-1.15,5],hour:9.6,sim:1.5,input:{pedal:1},world:[-1052,3.2,-640],lookW:[-1180,2.5,-760],fov:62},herd:{at:[-1150,545,.5,5],hour:8.6,sim:1.5,input:{pedal:1}},tors:{at:[716,-1246,.4,5],hour:15.5,sim:1.5,input:{pedal:1}},first:{at:[-40,700,-.1,7],hour:8,sim:2.5,input:{pedal:1},mode:`first`},phone:{at:[-20,760,-.1,7],hour:18.6,sim:2.5,input:{pedal:1,steer:.5},size:[390,844]}};function x6(e,t,n={}){let r={...b6[t],...n};if(e.manual=!0,e.hideUI=!r.title,e.reset(r.hour),e.time=100,r.stage!=null&&e.setStage(r.stage,!0),e.islands.wz=r.shade?r.shade[1]:-1500,e.islands.wx=r.shade?r.shade[0]:1500,e.override=null,r.title)e.state=`title`;else{e.state=`ride`;let[t,n,i,a]=r.at;e.phys.reset(t,n,i,a),e.cam.mode=r.mode||`chase`,e.cam.snap()}e.rig.root.visible=!r.hideRig,e.simInput={pedal:0,brake:0,rear:0,steer:0,sprint:!1,hop:!1,pitch:0,...r.input||{}},e.cam.ox=0,e.cam.oy=.1,e.P.sky.update(e.hour,e.wx,e.time);let i=Math.max(1,Math.round(r.sim*60));for(let t=0;t<i;t++)e.update(1/60);if(r.pose&&Object.assign(e.phys,r.pose),r.cam||r.world){let t=e.camera,n=e.phys;if(r.cam){let i=new H().makeRotationY(-n.yaw),a=e=>y6(e[0],e[1],e[2]).applyMatrix4(i).add(y6(n.x,n.y-.79,n.z));t.position.copy(a(r.cam)),t.position.y=Math.max(t.position.y,e.data.height(t.position.x,t.position.z)+.2),t.lookAt(a(r.look))}else{let[n,i,a]=r.world;t.position.set(n,e.data.height(n,a)+i,a),r.lookA?t.lookAt(...r.lookA):t.lookAt(r.lookW[0],e.data.height(r.lookW[0],r.lookW[2])+r.lookW[1],r.lookW[2])}t.fov=r.fov||50,t.updateProjectionMatrix(),t.updateMatrixWorld()}let a=e.wx.cloud;r.clear&&(e.wx.cloud=.05),e.fx.beamScene.visible=!r.clear;for(let t=0;t<16;t++)e.draw(0);return e.wx.cloud=a,e.fx.beamScene.visible=!0,t}var S6=[[`high`,1],[`high`,.86],[`mid`,1],[`mid`,.86],[`low`,1],[`low`,.85],[`low`,.72]],C6=(e,t,n)=>new V(e,t,n),w6={pedal:0,brake:0,rear:0,steer:0,sprint:!1,hop:!1,pitch:0},T6=[`窗燈一排排亮起`,`巨環開始轉動`,`龍骨的燈帶點亮`,`水閘打開，瀑布加寬`,`副島的環一起動了`,`核心恢復呼吸`,`艇群離港巡航`],E6=[5.3,6.2,7.4,9.2,12,15.4,17.7,18.7],eb=class{async init(){let e=this.q=new URLSearchParams(location.search),t=document.getElementById(`view`);this.manual=e.has(`manual`)||e.has(`view`);let n=this.P=new ty(t);this.data=await w0();let r=this.data;n.post.push(this.clouds=new mv(n)),this.scene=new _i,this.camera=new _f(58,1,.05,6e4),this.terrain=new oy(n.r,r),this.grass=new yy(n.r,r),this.islands=new Ey,this.props=new s4(r,n),this.fx=new u4(r),this.life=new h4(r,n),this.clouds.after=this.fx.beamScene,this.clouds.afterU=this.fx.beamU,this.rig=new e6,this.scene.add(this.terrain.group,this.grass.group,this.islands.group,this.props.group,this.fx.group,this.life.group,this.rig.root,n.sky.mesh),this.shadowCopies=this.rig.meshes.filter(e=>e.material.shadowMat&&!e.isInstancedMesh&&e!==this.rig.body.fp).map(e=>{let t=new _s(e.geometry,e.material.shadowMat);return t.matrixAutoUpdate=!1,t.frustumCulled=!1,n.shScene.add(t),[e,t]}),n.casters.push({visible:!0,onShadow:e=>{let t=this.camera.position.distanceTo(this.rig.root.position),n=this.rig.root.visible&&e<=(t<22?1:t<100?2:3);for(let[,e]of this.shadowCopies)e.visible=n}}),this.phys=new f2(r),this.input=new r6(t),this.cam=new n6(this.camera,r),this.sound=new v6,this.time=0,this.acc=0,this.state=`title`,this.mode=`roam`,this.hourSel=`auto`,this.qSel=`auto`,this.hour=5.3,this.stage=0,this.dotT=0,this.wx={cloud:.37,mist:0,haze:26e-6},this.fx.onFlush=()=>this.sound.event({type:`flush`}),this.life.onWings=e=>{let t=this.phys,n=Math.hypot(e.x-t.x,e.z-t.z);this.sound.event({type:`wings`,k:1/(1+n/14),pan:G(((e.x-t.x)*Math.cos(t.yaw)+(e.z-t.z)*Math.sin(t.yaw))/(n+3),-.9,.9)})},this.trial=null,this.fade=1,this.finT=0,this.ft=[],this.ui=new o6(this),this.input.gesture=()=>{this.manual||this.sound.start()},document.addEventListener(`visibilitychange`,()=>{this.sound.sleep(document.hidden),document.hidden&&(this.input.letGo(),this.save())}),t.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this.save(),this.lost=!0}),t.addEventListener(`webglcontextrestored`,()=>location.reload()),this.manual&&document.body.classList.add(`still`),this.setQuality(this.manual?e.get(`q`)||`auto`:this.loadOpt(e.get(`q`))),this.reset(+(e.get(`h`)||5.3)),addEventListener(`resize`,()=>this.resize()),this.resize();let i=window.__game={three:`188`,game:this,views:Object.keys(b6),view:(e,t)=>x6(this,e,t),step:(e=1/60)=>this.stepBy(e),quiet:!0};if(!this.manual&&![`place`,`stage`,`mode`,`autoplay`].some(t=>e.has(t))&&this.load(),e.get(`place`)&&this.goto(e.get(`place`)),e.get(`cam`)&&this.setCam(e.get(`cam`)),e.get(`stage`)&&this.setStage(+e.get(`stage`),!0),e.get(`mode`)&&this.setMode(e.get(`mode`)),this.flow=e.has(`flow`),e.has(`autoplay`)&&(this.auto=!0,this.begin()),e.get(`view`))x6(this,e.get(`view`));else{let e=!this.manual&&!this.ghost&&d0.some(e=>this.bestOf(e.id));e&&this.makeGhost(),this.update(1/60),this.draw(1/60),e&&(this.ghost.root.visible=!1)}i.ready=!0,this.manual||setTimeout(()=>this.sound.prep(),500);let a=performance.now(),o=e=>{if(requestAnimationFrame(o),this.manual){a=e;return}let t=Math.min(.1,Math.max(0,(e-a)/1e3));a=Math.max(a,e),document.hidden||this.lost||(this.update(t),this.draw(t),this.adapt(t))};requestAnimationFrame(o)}resize(){let e=this.forceSize,t=e?e[0]:innerWidth,n=e?e[1]:innerHeight,r=e?1:Math.min(devicePixelRatio||1,2)*this.P.q.scale*(this.dyn||1);this.camera.aspect=t/n,this.camera.updateProjectionMatrix(),this.P.setSize(t*r,n*r)}setQuality(e){this.qSel=e;let t=e===`auto`?matchMedia(`(pointer:coarse)`).matches?`low`:`high`:e;this.lv=S6.findIndex(e=>e[0]===t),this.top=e===`auto`&&t===`low`?2:0,this.need=13,this.good=this.hold=0,this.ft=[],this.applyQ(t)}applyQ(e,t=1){this.qNow=e;let n=this.P.q=ey[e]||ey.high;this.grass.k=n.grass,this.P.shN!==n.shadow&&this.P.makeShadow(n.shadow),this.dyn=t,window.__game&&this.resize()}adapt(e){if(this.qSel!==`auto`||this.state===`photo`||this.ui.menuOn)return;let t=this.ft;if(t.push(e),t.length<90)return;let n=t.sort((e,t)=>e-t),r=n[60],i=n[80];if(this.ft=[],this.hold>0){this.hold--;return}let a=e=>{this.lv=G(e,this.top,S6.length-1);let[t,n]=S6[this.lv];t===this.qNow?(this.dyn=n,this.resize()):this.applyQ(t,n),this.hold=1,this.good=0};if(r>1/48){if(this.lv>=S6.length-1)return;this.tried===this.lv&&(this.need=Math.min(this.need*3,240)),this.tried=-1,a(this.lv+(r>1/22?2:1))}else if(r<1/56&&i<1/45){if(++this.good<this.need||this.lv<=this.top){this.good>12&&this.tried===this.lv&&(this.tried=-1);return}a(this.lv-1),this.tried=this.lv}else this.good=0}reset(e=5.3){this.manual||(this.islands.wx=this.islands.wz=void 0),this.phys.reset(c0.x,c0.z,c0.yaw),this.cam.snap(),this.cam.mode=`chase`,this.hour=e,this.setStage(0,!0),this.finT=0,this.islands.finale=this.fx.finale=0,this.trial=null,this.phys.ev.length=0,this.phys.crank=.9}saveOpt(){if(!(this.manual||this.auto))try{localStorage.setItem(`ride.opt`,JSON.stringify({q:this.qSel,s:this.sound.on,m:this.sound.music}))}catch{}}loadOpt(e){try{let t=JSON.parse(localStorage.getItem(`ride.opt`))||{};return typeof t.s==`boolean`&&(this.sound.on=t.s),typeof t.m==`boolean`&&(this.sound.music=t.m),e||([`auto`,`high`,`mid`,`low`].includes(t.q)?t.q:`auto`)}catch{return e||`auto`}}save(){if(!(this.manual||this.auto||!this.input))try{let e=this.fx.beacons.filter(e=>e.done).map(e=>e.P.id);e.length&&e.length<l0.length?localStorage.setItem(`ride.roam`,JSON.stringify({d:e,h:+this.hour.toFixed(2)})):localStorage.removeItem(`ride.roam`)}catch{}}load(){let e;try{e=JSON.parse(localStorage.getItem(`ride.roam`))}catch{}if(!Array.isArray(e?.d))return;let t=0;for(let n of this.fx.beacons)e.d.includes(n.P.id)&&(n.done=!0,n.k=1,t++);this.stage=t,this.islands.anim.fill(0).fill(1,0,t),e.h>=0&&e.h<24&&(this.hour=e.h)}restart(){this.finaleDone=!1,this.setMode(`roam`),this.reset(this.hour),this.save(),this.state=`ride`}begin(){this.state===`title`&&(this.state=`ride`,this.cam.snap(),this.blend={p:this.camera.position.clone(),q:this.camera.quaternion.clone(),r:new ln,f:this.camera.fov,t:0},this.auto||this.ui.tip(`go`,`W 踩踏　A D 轉彎　S 煞車`,`左右滑動：轉彎|按住：踩踏`),this.dotT=6,this.guideAt=this.time+7)}setStage(e,t){this.stage=e,this.fx.beacons.forEach((n,r)=>{t&&(n.done=r<e,n.k=+!!n.done)}),t&&this.islands.anim.fill(0).fill(1,0,e)}setHour(e){this.hourSel=e,e!==`auto`&&(this.hourT=e)}setCam(e){this.cam.mode=e,this.cam.first=!0,this.rig.setFirst(e===`first`)}goto(e){let t=l0.find(t=>t.id===e);t&&(this.phys.reset(t.x+30,t.z+55,-.5),this.cam.snap(),this.state=`ride`)}toggleMenu(e=!this.ui.menuOn){this.state!==`title`&&this.state!==`finale`&&(this.input.pressed.clear(),this.ui.setMenu(e))}togglePhoto(){let e=this.input;this.state===`photo`?(this.state=`ride`,e.free=!1,this.shot=null,this.fx.hideBeams=this.hb0,this.cam.leavePhoto(),this.ui.setPhoto(!1)):this.state===`ride`&&(this.state=`photo`,e.free=!0,e.pressed.clear(),e.tap=null,this.hb0=this.fx.hideBeams,this.shot={x:.5,y:.5,lv:0,beams:!0},this.cam.enterPhoto(),this.ui.setPhoto(!0))}photoSet(e){let t=this.shot;t&&(e===`dof`&&(t.lv=(t.lv+1)%4),e===`grid`&&(t.grid=!t.grid),e===`beams`&&(t.beams=!t.beams,this.fx.beams.forEach(e=>{e.m.material.visible=t.beams})),this.ui.syncPhoto(t))}savePhoto(){this.draw(0),this.P.r.domElement.toBlob(e=>{let t=document.createElement(`a`);t.href=URL.createObjectURL(e),t.download=`草原騎行_${Date.now()}.png`,t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),4e3)},`image/png`)}bestOf(e){try{return JSON.parse(localStorage.getItem(`ride.`+e))}catch{return null}}makeGhost(){this.ghost||(g2(!0),this.ghost=new e6,g2(!1),function(e){let t=[];e.traverse(e=>{e.isMesh&&t.push(e)});for(let e of t){let t=e.material,n=new fd({glslVersion:t.glslVersion,uniforms:t.uniforms,defines:t.defines,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader,side:t.side,transparent:!0,colorWrite:!1,depthWrite:!0}),r=e.isInstancedMesh?new tc(e.geometry,n,e.count):new _s(e.geometry,n);e.isInstancedMesh&&(r.instanceMatrix=e.instanceMatrix),r.frustumCulled=!1,r.renderOrder=970,e.renderOrder=971,e.add(r)}}(this.ghost.root),this.scene.add(this.ghost.root),this.gp=new f2(this.data))}setMode(e){this.mode=e;let t=d0.find(t=>t.id===e);if(!t){this.trial=null,this.fx.only=null,this.ghost&&(this.ghost.root.visible=!1);return}let n=Math.atan2(t.to[0]-t.from[0],-(t.to[1]-t.from[1]));this.phys.reset(t.from[0],t.from[1],n),this.cam.snap(),this.state=`ride`;let r=this.bestOf(e);if(this.trial={T:t,state:`count`,c:3,t:0,rec:[],best:r,next:0,bi:0,gap:null,left:Math.hypot(t.to[0]-t.from[0],t.to[1]-t.from[1])},r){let e=1e9;this.trial.bd=r.rec.map(n=>e=Math.min(e,Math.hypot(n[0]-t.to[0],n[2]-t.to[1])))}this.fx.only=l0.reduce((e,n)=>Math.hypot(n.x-t.to[0],n.z-t.to[1])<Math.hypot(e.x-t.to[0],e.z-t.to[1])?n:e).id,this.ui.say(t.name,3.4,r?`最佳 `+a6(r.time)+`，追上淡藍色的自己`:`朝光柱騎，走哪條路都可以`),r&&this.makeGhost(),this.ghost&&(this.ghost.root.visible=!!r)}updTrial(e){let t=this.trial,n=this.phys;if(t){if(t.state===`count`){let n=Math.ceil(t.c);t.c-=e,t.c<=0?(t.state=`run`,t.t=0,this.sound.event({type:`go`})):Math.ceil(t.c)===n&&t.beep||(t.beep=1,this.sound.event({type:`count`}))}else{if(t.state===`run`){if(t.t+=e,t.t>=t.next&&(t.next+=.1,t.rec.push([n.x,n.y,n.z,n.yaw,n.pitch,n.lean,n.crank,n.speed].map(e=>Math.round(e*1e3)/1e3))),t.left=Math.hypot(n.x-t.T.to[0],n.z-t.T.to[1]),t.bd){for(;t.bi<t.bd.length-1&&t.bd[t.bi]>t.left;)t.bi++;for(;t.bi>0&&t.bd[t.bi-1]<=t.left;)t.bi--;let e=t.bd[t.bi-1],n=t.bd[t.bi];t.gap=t.t-.1*(t.bi-(e>n?G((t.left-n)/(e-n),0,1):0))}if(t.left<9){t.state=`done`,this.fx.beacons.forEach(e=>{e.P.id===this.fx.only&&(e.flash=2.2)}),this.ring(n.x,n.z),this.sound.event({type:`beacon`});let e=!t.best||t.t<t.best.time;if(e)try{localStorage.setItem(`ride.`+t.T.id,JSON.stringify({time:t.t,rec:t.rec}))}catch{}let r=t.best?`${t.t<t.best.time?`快`:`慢`}了 ${Math.abs(t.t-t.best.time).toFixed(2)} 秒`:`第一筆紀錄`;this.ui.say(a6(t.t),9,(e&&t.best?`新的最佳時間，`:``)+r+`　`+({touch:`從選單可以再騎一次`,pad:`B 再騎一次`}[this.input.device]||`R 再騎一次　Esc 換路線`))}}if(t.best&&this.ghost){let n=t.best.rec,r=t.t/.1,i=Math.min(n.length-2,r|0),a=G(r-i,0,1),o=n[i],s=n[i+1],c=this.gp;if(o&&s){let n=e=>q(o[e],s[e],a);Object.assign(c,{x:n(0),y:n(1),z:n(2),yaw:n(3),pitch:n(4),lean:n(5),crank:n(6),speed:n(7),cad:60,foot:0,wheelF:t.t*12,wheelR:t.t*12}),this.ghost.update(c,e)}}}}}ring(e,t){this.pul={x:e,z:t,t:0}}guide(e=5){if(this.mode!==`roam`||this.state!==`ride`)return;let t=this.phys,n=this.fx.beacons.filter(e=>!e.done);if(!n.length){this.ui.say(`七道光都亮了`,e,`草原還很大，想去哪就去哪`);return}let r=e=>Math.hypot(e.P.x-t.x,e.P.z-t.z),i=n.reduce((e,t)=>r(t)<r(e)?t:e),a=r(i),o=Math.atan2(i.P.x-t.x,-(i.P.z-t.z))-t.yaw;o=Math.atan2(Math.sin(o),Math.cos(o));let s=[`正前方`,`右前方`,`右手邊`,`右後方`,`正後方`,`左後方`,`左手邊`,`左前方`][(Math.round(o/(Math.PI/4))%8+8)%8];i.flash=Math.max(i.flash||0,1.6),this.dotT=Math.max(this.dotT,e),this.ui.say(i.P.name,e,`${s}　${a>950?(a/1e3).toFixed(1)+` 公里`:Math.round(a/10)*10+` 公尺`}`)}autoInput(){let e=this.phys,t={...w6,pedal:1},n=[0,4,5,2,6,3,1],r,i;if(this.trial)[r,i]=this.trial.T.to;else{let e=n.find(e=>!this.fx.beacons[e].done);if(e==null)return w6;r=l0[e].x,i=l0[e].z}let a=Math.atan2(r-e.x,-(i-e.z)),o=5+e.speed*1.6;this.data.obstacles(e.x+Math.sin(e.yaw)*o*.6,e.z-Math.cos(e.yaw)*o*.6,o*.6,t=>{let n=t.x-e.x,r=t.z-e.z,i=n*Math.sin(e.yaw)-r*Math.cos(e.yaw),s=n*Math.cos(e.yaw)+r*Math.sin(e.yaw);i>0&&Math.abs(s)<t.r+1.3&&(a+=(s>0?-1:1)*(1.2*(1-i/(o*1.3))))});let s=a-e.yaw;return s=Math.atan2(Math.sin(s),Math.cos(s)),t.steer=G(s*2.2,-1,1),Math.abs(s)>.9&&e.speed>6&&(t.brake=.5,t.pedal=0),t.hop=e.speed>8&&Math.sin(this.time*1.3)>.93,t}menuKeys(){let e=this.input,t=this.ui,n=(...t)=>t.map(t=>e.take(t)).some(Boolean),r=+!!n(`ArrowRight`,`PadR`)-!!n(`ArrowLeft`,`PadL`),i=+!!n(`ArrowDown`,`PadD`)-!!n(`ArrowUp`,`PadU`);(r||i)&&t.move(r,i),n(`PadA`,`Enter`)?t.press():n(`PadB`,`Escape`,`Tab`)&&this.toggleMenu(!1),e.pressed.clear()}keys(){let e=this.input;if(!this.ui.menuOn){if((e.take(`Escape`)||e.take(`Tab`))&&(this.state===`photo`?this.togglePhoto():this.toggleMenu()),e.take(`KeyC`)&&this.state===`ride`&&this.setCam({chase:`first`,first:`orbit`,orbit:`chase`}[this.cam.mode]),e.take(`KeyP`)&&this.togglePhoto(),e.take(`KeyH`)&&(this.hideUI=!this.hideUI),e.take(`KeyM`)&&(this.sound.on=!this.sound.on,this.saveOpt()),e.take(`KeyF`)&&this.guide(),e.take(`KeyR`)&&this.state===`ride`){if(this.trial)this.setMode(this.mode);else{let e=this.phys.safe;this.phys.reset(e.x,e.z,e.yaw),this.cam.snap()}}if(e.take(`KeyT`)&&this.state===`ride`){let e=[5.2,12,19,23.4],t=e.findIndex(e=>e>this.hour+.3);this.setHour(e[t<0?0:t])}if(this.state===`photo`){if(e.k.has(`BracketLeft`)&&(this.hour=(this.hour+23.98)%24),e.k.has(`BracketRight`)&&(this.hour=(this.hour+.02)%24),e.take(`KeyV`)&&this.photoSet(`dof`),e.take(`KeyG`)&&this.photoSet(`grid`),e.take(`KeyB`)&&this.photoSet(`beams`),e.tap){let t=this.shot;[t.x,t.y]=e.tap,t.lv||=2,this.ui.syncPhoto(t,!0)}(e.take(`Enter`)||e.take(`Any`))&&this.savePhoto()}e.tap=null}}update(e){let t=this.phys,n=this.input;if(this.keys(),this.ui.menuOn){n.read(),this.menuKeys(),n.any=!1,this.ui.update(e,this);return}let r=this.state===`photo`;r||(this.time+=e);let i=this.time,a=n.read();if(this.simInput&&(a=this.simInput),this.auto&&this.state===`ride`&&(a=this.autoInput()),this.state===`title`&&(n.any&&!this.manual&&(this.sound.start(),this.begin()),a=w6),n.any=!1,this.state===`finale`&&(a={...w6,brake:1}),this.trial?.state===`count`&&(a={...w6,brake:1}),!r){this.acc+=e;let n=0;for(;this.acc>=.004166666666666667&&n<60;)t.step(a),this.acc-=e2,n++;n>=60&&(this.acc=0)}let o=this.pv??=Object.create(t);Object.setPrototypeOf(o,t),o.x=t.x+t.vx*this.acc,o.y=t.y+t.vy*this.acc,o.z=t.z+t.vz*this.acc,o.yaw=t.yaw+t.yawV*this.acc,o.lean=t.lean+t.leanV*this.acc,o.pitch=t.pitch+t.pitchV*this.acc,o.crank=t.crank+t.cad/60*Math.PI*2*this.acc;let s=this.stats??={};for(let e of t.ev){if(s[e.type]=(s[e.type]||0)+1,this.sound.event(e,t),e.type===`land`&&(n.rumble(e.imp/9,90+e.imp*14),this.cam.kick(e.imp),this.fx.burst(t.x,this.data.height(t.x,t.z),t.z,4+e.imp*1.6|0,`dust`,1.2)),e.type===`clean`&&(e.turns?this.ui.tip(`spun`,e.turns>1?`轉滿兩圈，落地更快`:`轉滿一圈，落地更快`,``,2.6):this.ui.tip(`clean`,`落地乾淨，速度會留住`,`落地乾淨，速度會留住`,2.6),!e.turns&&e.T>.85&&this.ui.seen?.clean&&n.device!==`touch`&&!this.auto&&!this.simInput&&this.ui.tip(`spin`,n.device===`pad`?`跳得夠高時，空中按住 A＋左右：轉一圈`:`跳得夠高時，空中按住 Space＋A D：轉一圈`,``,4)),e.type===`splash`){let e=this.data.water(t.x,t.z);this.fx.splash(t,e),this.props.wake(t.x,t.z,K(t.speed/7))}e.type===`bump`&&n.rumble(.3,70),e.type===`crash`&&(n.rumble(1,320),this.cam.shake=1.1,this.cam.kick(5+Math.min(3,e.v*.3)),this.fx.burst(t.x,this.data.height(t.x,t.z),t.z,16,`dust`,2)),(e.type===`up`&&e.far||e.type===`sink`)&&this.cam.snap()}if(t.ev.length=0,!r&&(!this.manual||this.flow)){if(this.hourSel===`auto`){let t=this.hour,n=(t>18.2&&t<20.4||t>4.2&&t<7?.45:t>21||t<3.6?1.6:1)/95;if(this.mode===`roam`&&this.stage<l0.length&&t>4.5&&t<19.6){let e=E6[this.stage]-t,r=t-E6[this.stage+1];e>0&&e<5?n+=Math.min(e,1.2)/26:r>-.6&&(n*=q(1,.3,J(-.6,.2,r)))}this.rate=m0(this.rate??n,n,.8,e),this.hour=(t+e*this.rate)%24}else{let t=this.hourT-this.hour;t-=Math.round(t/24)*24,this.hour=(this.hour+G(t,-e*1.6,e*1.6)+24)%24}}let c=this.hour,l=this.wx;l.cloud=.4+.09*Math.sin(i*.006+1)+.03*Math.sin(i*.017);let u=J(3.4,5,c)*(1-J(6.2,8.6,c));if(l.mist=u*.01+J(20.6,22.5,c)*.0016,l.haze=23e-6+u*18e-6+J(17,19,c)*(1-J(20.5,22,c))*17e-6,Y.uMistH.value=36,Y.uWet.value=u,Y.uWind.value.z=.75+.3*Math.sin(i*.013)+.5*K((t.x-900)/400),Y.uCloud.value.y=i*6.5,Y.uCloud.value.z=i*4.2,Y.uTime.value=i,this.state!==`finale`&&(this.islands.finale=m0(this.islands.finale,this.finT>0?.8:0,.3,e)),this.fx.finale=this.islands.finale,this.islands.update(i,r?0:e,t,this.stage),this.state===`finale`)this.updFinale(e);else if(this.pul){let t=this.pul;r||(t.t+=e),Y.uPulse.value.set(t.x,t.z,t.t*(16+t.t*9),(1-J(2.2,5,t.t))*J(0,.15,t.t)*q(3.4/Y.uExposure.value,.75,Y.uNight.value)),t.t>5&&(this.pul=null,Y.uPulse.value.w=0)}if(this.updTrial(e),this.rig.update(o,r?1e-5:e),this.rig.root.visible){let e=this.data.height(t.x-Math.cos(t.yaw)*.33,t.z-Math.sin(t.yaw)*.33)-(o.y-.79);this.rig.groundLocal=G(e,-.2,.25)}if(this.state===`title`){let e=i*.02,n=this.camera,r=this.data.height(t.x,t.z),a=t.x-1.75+Math.sin(e)*.25,o=t.z+4.3;n.position.set(a,Math.max(r+.92,this.data.height(a,o)+.7),o),n.lookAt(t.x+1,r+1.95,t.z-6),n.fov=n.aspect<1?66:50,n.updateProjectionMatrix(),n.updateMatrixWorld(),this.rig.setFirst(!1)}else if(this.state!==`finale`&&(this.cam.update(e,o,this.rig,n),this.blend)){let t=this.blend,n=this.camera;t.t+=e/1.7;let r=J(0,1,t.t);n.position.lerpVectors(t.p,n.position,r),n.quaternion.copy(t.r.copy(t.q).slerp(n.quaternion,r)),n.fov=q(t.f,n.fov,r),n.updateProjectionMatrix(),n.updateMatrixWorld(),t.t>=1&&(this.blend=null)}if(!r){let n=Math.sin(t.yaw),r=-Math.cos(t.yaw),a=[[t.x+n*.575,t.z+r*.575],[t.x-n*.575,t.z-r*.575]];t.ground>.4&&this.lastW&&Math.hypot(a[0][0]-this.lastW[0][0],a[0][1]-this.lastW[0][1])<2&&(a.forEach((e,i)=>{let a=this.lastW[i];this.grass.stamp(i,a[0],a[1],e[0],e[1],n,r,t.crash?.55:.19+.05*t.skid,i&&!t.crash?1+K((t.skid-.5)*2):1)}),a[0]&&this.grass.stamp(3,(this.lastW[0][0]+this.lastW[1][0])/2,(this.lastW[0][1]+this.lastW[1][1])/2,t.x,t.z,n,r,.6,.84)),(t.foot>.5||t.crash)&&this.grass.stamp(2,t.x-r*-.3,t.z+n*-.3,t.x-r*-.3,t.z+n*-.3+.01,r,-n,t.crash?.7:.2,.9),this.lastW=a,this.grass.trample(t.x,t.z,e),this.fx.ride(t,e),this.fx.update(i,e,t,this.camera,this.islands.corePos(),this.P.H||1080),this.life.update(i,e,t,this.camera,this.P.H||1080),this.dotT-=e}this.state===`ride`&&this.checkBeacons(),this.tips(t),this.sound.update(e,t,{gust:.35+.3*Math.sin(i*.31)*Math.sin(i*.17+1),night:Y.uNight.value,cold:u*.8,finale:this.islands.finale,...this.hear(e,t),mute:this.quietAudio}),this.ui.update(e,this)}hear(e,t){let n=this.ear??={t:0,nearWater:0,waterPan:0,sheep:null};if(n.t-=e,n.t>0||!this.sound.ctx)return n;n.t=.25;let r=this.data,i=(e,t)=>r.water(e,t)>r.height(e,t),a=(e,n)=>((e-t.x)*Math.cos(t.yaw)+(n-t.z)*Math.sin(t.yaw))/(Math.hypot(e-t.x,n-t.z)+4),o=0,s=0,c=0;if(i(t.x,t.z))o=1;else for(let e of[5,11,19,30]){for(let n=0;n<10;n++){let r=n*.628+e,o=t.x+Math.cos(r)*e,l=t.z+Math.sin(r)*e;i(o,l)&&(c++,s+=a(o,l))}if(c){o=Math.exp(-e/12);break}}if(n.nearWater=o,n.waterPan=c?s/c*.8:0,n.sheep=null,Math.hypot(t.x-this.life.home.x,t.z-this.life.home.z)<170){let e=1e9,r;for(let n of this.life.sheep){let i=Math.hypot(n.x-t.x,n.z-t.z);i<e&&(e=i,r=n)}e<120&&(n.sheep={k:1/(1+e/16),pan:a(r.x,r.z)})}return n}tips(e){this.state!==`ride`||this.auto||this.simInput||(e.dist>60&&this.ui.tip(`sprint`,`Shift 站起來衝刺`,`|往上推：跳`),e.dist>160&&this.ui.tip(`hop`,`Space 按住再放開：跳`,`|往下拉：煞車`),e.dist>330&&this.ui.tip(`cam`,`C 換鏡頭　P 拍照`,`右上角可換鏡頭與時刻`),e.dist>1e3&&this.input.device!==`touch`&&this.ui.tip(`skid`,this.input.device===`pad`?`LB 只煞後輪，邊轉邊按會甩尾`:`X 只煞後輪，邊轉邊按會甩尾`,``),e.dist>600&&this.ui.tip(`guide`,`F 指出最近的一道光`,`選單裡可以找下一道光`))}checkBeacons(){if(this.mode!==`roam`)return;let e=this.phys;this.guideAt&&this.time>this.guideAt&&(this.guideAt=0,this.stage<l0.length&&this.guide(5)),this.fx.beacons.forEach((t,n)=>{t.done||Math.hypot(e.x-t.P.x,e.z-t.P.z)>13||(t.done=!0,t.flash=2.6,this.ring(t.P.x,t.P.z),this.guideAt=this.time+6.5,this.ui.say(t.P.name+`的光亮了`,5,`島上：`+T6[this.stage]),this.stage++,this.save(),this.input.rumble(.35,260),this.dotT=7,this.sound.event({type:`beacon`}),this.fx.burst(t.P.x,t.y+.6,t.P.z,10,`dust`,1),this.stage>=l0.length&&(this.finaleAt=this.time+5.5))}),this.finaleAt&&this.time>this.finaleAt&&(this.finaleAt=0,this.state=`finale`,this.finT=.001,this.finH=this.hour)}planFinale(){let e=this.phys,t=this.camera,n=this.data.world,r=this.islands.corePos(C6(0,0,0)),i=[...n.trees.map(e=>[e[0],e[1],4.6*e[2]]),...n.rocks.filter(e=>e[2]>1.2).map(e=>[e[0],e[1],e[2]*1.2])].filter(t=>Math.hypot(t[0]-e.x,t[1]-e.z)<120),a=Math.atan(Math.tan((t.aspect<1?74:54)*Math.PI/360)*t.aspect),o=(e,t,n)=>Math.max(0,Math.min(e+t,n)-Math.max(e-t,-n))/(2*n),s=(e,t)=>this.data.height(e,t);s(e.x,e.z);let c=1e9,l=[[0,0]];for(let e of[14,24,36])for(let t=0;t<12;t++)l.push([Math.cos(t*.5236)*e,Math.sin(t*.5236)*e]);for(let[t,n]of l){let l=e.x+t,u=e.z+n,d=Math.hypot(t,n),f=Math.atan2(r.x-l,-(r.z-u)),p=d?.22+d*.003:0;if(d){if(this.data.water(l,u)>s(l,u)-.1||Math.hypot(s(l+3,u)-s(l-3,u),s(l,u+3)-s(l,u-3))/6>.22)continue;let e=0;if(this.data.obstacles(l,u,3,()=>e=1),e)continue}for(let e of[20,45,90])p+=Math.max(0,s(l+Math.sin(f)*e,u-Math.cos(f)*e)-s(l,u)-1.2-e*.03)*.12;for(let e of[-1.6,1.6,-3.2,3.2,-4.8,4.8])for(let t of[9.5,7,5]){if(Math.atan2(Math.abs(e),t)>a*.72)continue;let n=l-Math.sin(f)*t+Math.cos(f)*e,r=u+Math.cos(f)*t+Math.sin(f)*e,s=p+Math.abs(e)*.012+(9.5-t)*.02;for(let[e,t,c]of i){let i=e-n,l=t-r,u=Math.hypot(i,l),d=Math.atan2(i,-l)-f;d=Math.atan2(Math.sin(d),Math.cos(d));let p=u<c?1.6:Math.asin(c/u);s+=o(d,p,a)*.5+o(d,p,Math.min(a,.34))*5+(u<c*.5?2:0)}s<c&&(c=s,this.finSide=e,this.finD=t,this.finGo=d?{x:l,z:u,a:f}:null)}}}updFinale(e){let t=this.finT+=e,n=this.phys,r=this.camera,i=this.finH,a=((19.12-i)%24+24)%24;this.hour=(i+a*J(0,9,t)+.37*J(10,27,t))%24,this.hourSel=`auto`,this.islands.finale=J(7,17,t)*1.6;let o=this.islands.corePos(C6(0,0,0)),s=Math.atan2(o.x-n.x,-(o.z-n.z)),c=this.data.height(n.x,n.z),l=J(0,16,t);if(this.finSide??this.planFinale(),this.finGo){if(this.fade=1-J(0,.5,t),t>.55){let e=this.finGo;this.finGo=null,n.reset(e.x,e.z,e.a,0),this.rig.reset?.(),this.finGo2=1;return}}else this.finGo2&&(this.fade=J(.6,1.5,t),t>1.5&&(this.finGo2=0));let u=q(4.5,this.finD,l),d=this.finSide*q(.5,1,l),f=n.x-Math.sin(s)*u+Math.cos(s)*d,p=n.z+Math.cos(s)*u+Math.sin(s)*d;r.position.set(f,Math.max(c+q(1.4,2.2,l),this.data.height(f,p)+.9),p);let m=q(.03,.155,J(3,14,t)),h=s-Math.atan2(d,60)*.6*(Math.abs(d)>3?1.6:.6);r.lookAt(r.position.x+Math.sin(h)*100,r.position.y+m*100,r.position.z-Math.cos(h)*100),r.fov=q(58,r.aspect<1?74:54,l),r.updateProjectionMatrix(),r.updateMatrixWorld(),this.rig.setFirst(!1),Y.uPulse.value.set(n.x,n.z,Math.max(0,t-12)*46,q(3.2/Y.uExposure.value,1.2,Y.uNight.value)*J(12,12.6,t)*q(1,.22,J(12.8,15,t))*(1-J(20,27,t))),this.fx.flare=J(10.5,12.4,t)*q(1,.3,J(12.6,16,t))*(1-J(26,29,t)),t>13&&!this._said&&(this._said=1,this.ui.say(`群島醒了`,6,`草原還很大`,!0)),(t>29||t>16&&this.input.pressed.size)&&(this.state=`ride`,this.cam.mode=`chase`,this.cam.snap(),this.blend={p:r.position.clone(),q:r.quaternion.clone(),r:new ln,f:r.fov,t:0},this._said=0,this.finSide=null,Y.uPulse.value.w=0,this.fx.flare=0,this.finaleDone=!0),this.input.pressed.clear()}draw(e){let t=this.camera,n=this.P;for(let[e,t]of this.shadowCopies)t.matrix.copy(e.matrixWorld),t.matrixWorld.copy(e.matrixWorld),t.visible=this.rig.root.visible;n.sky.update(this.hour,this.wx,this.time),this.terrain.update(t.position),this.props.push.set(this.phys.x,this.phys.z,this.phys.y+.35,Math.min(1,.25+this.phys.speed/4)),this.props.update(t),this.grass.update(t,n.H),n.render(this.scene,t,{focus:C6(this.phys.x,this.phys.y,this.phys.z),fade:this.fade,dof:this.shot?.lv?{x:this.shot.x,y:this.shot.y,k:[0,.004,.009,.018][this.shot.lv]}:null,pre:(e,t)=>(this.islands.shadow(e.r,e.q.rays===0),this.props.reflect(e,this.scene,t,[this.terrain.group,this.islands.group],this.islands.small)),rig:this.rig.root.visible?this.rig.root.matrixWorld:null})}stepBy(e){this.manual=!0;let t=Math.max(1,Math.round(e*60));for(let n=0;n<t;n++)this.update(e/t);this.draw(e);let n=this.phys;return{t:+this.time.toFixed(2),state:this.state,stage:this.stage,x:+n.x.toFixed(1),z:+n.z.toFixed(1),kmh:+(n.speed*3.6).toFixed(1),hour:+this.hour.toFixed(2)}}},tb=document.getElementById(`boot`),nb=new eb;try{await nb.init(),nb.manual?tb.remove():(tb.classList.add(`off`),setTimeout(()=>tb.remove(),1600))}catch(e){tb.classList.add(`bad`),tb.lastChild.textContent=`這個瀏覽器開不起來，需要支援 WebGL 2 的版本`,console.error(e)}