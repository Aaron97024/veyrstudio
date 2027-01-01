var{sin:e,cos:t,abs:n,sqrt:r,PI:i}=Math,a=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],o=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],s=e=>{let t=r(e[0]*e[0]+e[1]*e[1]+e[2]*e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},c=(n,r,i)=>[n*t(i)+r*e(i),r*t(i)-n*e(i)];function l(n,r){if(n===0){let n=.66+.05*t(3*r+.25);return[n*t(r),n*e(r),.2*e(3*r+.25)]}return n===1?[.25*(e(r)+2*e(2*r)),.25*(t(r)-2*t(2*r)),-.3*e(3*r)]:[(.72+.03*e(4*r))*t(r),.37*e(2*r),.36*e(r)]}var u=[{w:.285,h:.088,n:3.4,twist:1.5,start:.8},{w:.178,h:.128,n:2.5,twist:3,start:.3},{w:.25,h:.066,n:3.6,twist:1.5,start:.15}];function d(r,i,d){let f=u[r],p=l(r,i),m=s(a(l(r,i+.001),l(r,i-.001))),h=s(o(m,[0,0,1])),g=o(m,h),_=((n(t(d))/f.w)**+f.n+(n(e(d))/f.h)**+f.n)**(-1/f.n),[v,y]=c(_*t(d),_*e(d),f.twist*i+f.start),b=[p[0]+h[0]*v+g[0]*y,p[1]+h[1]*v+g[1]*y,p[2]+h[2]*v+g[2]*y],x=(e,t,n)=>{let r=c(b[e],b[t],n);b=[...b],b[e]=r[0],b[t]=r[1]};return r===0?(x(1,2,.39),x(0,1,-.38)):r===1?(x(1,2,.12),x(0,1,.41)):x(0,1,.62),b}var f=(e,t,n,r)=>s(o(a(d(e,t,n+.002),d(e,t,n-.002)),r)),p=(e,t,n)=>s(a(d(e,t+.002,n),d(e,t-.002,n)));function m(e,t,n,c=!0){let l=c?72:54,u=c?22:18,m=function(e,t,n){let c=[],l=(r,a)=>{let o=r/t*2*i,s=a/n*2*i,c=p(e,o,s);return{p:d(e,o,s),n:f(e,o,s,c)}};for(let l=0;l<t;l++)for(let u=0;u<n;u++){let f=(l+.5)/t*2*i,p=(u+.5)/n*2*i,m=i/t,h=i/n,g=a(d(e,f+m,p),d(e,f-m,p)),_=o(a(d(e,f,p+h),d(e,f,p-h)),g);c.push({p:d(e,f,p),n:s(_),area:r(_[0]**2+_[1]**2+_[2]**2)})}let u=new Float32Array((t+1)*(n+1)*4);for(let e=0;e<=t;e++)for(let t=0;t<=n;t++){let{p:a,n:o}=l(e,t),d=0,f=[o[0],o[1],o[2]];for(let e of c){let t=e.p[0]-a[0],n=e.p[1]-a[1],s=e.p[2]-a[2],c=t*t+n*n+s*s+4e-4,l=r(c),u=(o[0]*t+o[1]*n+o[2]*s)/l;if(u<=.02)continue;let p=-(e.n[0]*t+e.n[1]*n+e.n[2]*s)/l;if(p<=0)continue;let m=u*p*e.area/(i*c+e.area);d+=m,f[0]-=t/l*m*1.9,f[1]-=n/l*m*1.9,f[2]-=s/l*m*1.9}let p=s(f);u.set([p[0],p[1],p[2],Math.max(0,1-d)],(e*(n+1)+t)*4)}return u}(e,l,u),h=new Float32Array((t+1)*(n+1)*13),g=0;for(let r=0;r<=t;r++)for(let a=0;a<=n;a++){let o=r/t*2*i,s=a/n*2*i,c=p(e,o,s);h.set(d(e,o,s),g),h.set(f(e,o,s,c),g+3),h.set(c,g+6);let _=r/t*l,v=a/n*u,y=Math.min(l-1,Math.floor(_)),b=Math.min(u-1,Math.floor(v)),x=_-y,S=v-b;for(let e=0;e<4;e++){let t=(t,n)=>m[(t*(u+1)+n)*4+e];h[g+9+e]=(t(y,b)*(1-x)+t(y+1,b)*x)*(1-S)+(t(y,b+1)*(1-x)+t(y+1,b+1)*x)*S}g+=13}return h}var h=`#version 300 es
precision highp float;
layout(location=0) in vec3 p0;
layout(location=1) in vec3 n0;
layout(location=2) in vec3 t0;
layout(location=3) in vec4 o0;
layout(location=4) in vec3 p1;
layout(location=5) in vec3 n1;
layout(location=6) in vec3 t1;
layout(location=7) in vec4 o1;
layout(location=8) in float ring;
uniform vec3 pose;
uniform float morph;
out vec3 N;
out vec3 P;
out vec3 T;
out vec4 O;
out float M;
mat2 turn(float a){float c=cos(a), s=sin(a);return mat2(c,s,-s,c);}
vec3 place(vec3 p){
  p.xz=turn(pose.x)*p.xz;
  p.yz=turn(pose.y)*p.yz;
  p.xy=turn(pose.z)*p.xy;
  return p;
}
void main(){
  // Le métal coule d'une forme à l'autre en suivant l'anneau.
  float m=clamp(morph*1.7-.7*(.5-.5*cos(ring)),0.,1.);
  m=m*m*(3.-2.*m);
  float swell=sin(3.14159*m);
  vec3 p=mix(p0,p1,m);
  p*=1.+.16*swell;
  P=place(p);
  N=place(mix(n0,n1,m)+1e-4);
  T=place(mix(t0,t1,m)+1e-4);
  vec4 o=mix(o0,o1,m);
  O=vec4(place(o.xyz),o.w);
  M=m;
  float w=1.-P.z*.15;
  gl_Position=vec4(P.xy*.985,-.6*P.z,w);
}`,g=`#version 300 es
precision highp float;
precision highp int;
in vec3 N;
in vec3 P;
in vec3 T;
in vec4 O;
in float M;
uniform int from;
uniform int to;
uniform float night;
uniform vec2 lamp;
out vec4 outColor;
// Un panneau lumineux rectangulaire, vu dans la direction d.
float panel(vec3 d,vec3 c,vec3 up,vec2 size,float soft){
  vec3 u=normalize(cross(up,c)), v=cross(c,u);
  float k=dot(d,c);
  if(k<=.02)return 0.;
  vec2 q=abs(vec2(dot(d,u),dot(d,v))/k)-size;
  vec2 e=1.-smoothstep(-soft,soft,q);
  return e.x*e.y;
}
const vec3 Y=vec3(0.,1.,0.);
vec3 studio(vec3 d,float soft){
  // De jour : un cyclo blanc, un plafond lumineux et des volets noirs.
  float s=soft+.03;
  vec3 day=vec3(mix(.27,.84,smoothstep(-.8,.6,d.y+.18*d.x)));
  day*=1.-.45*smoothstep(-.35,-1.,d.y);
  day=mix(day,vec3(.018),panel(d,normalize(vec3(-.93,.08,.36)),Y,vec2(.42,1.6),s*1.4)*.97);
  day=mix(day,vec3(.02),panel(d,normalize(vec3(.96,-.1,.1)),Y,vec2(.42,1.3),s*1.4)*.96);
  day=mix(day,vec3(.03),panel(d,normalize(vec3(.12,-.72,.68)),Y,vec2(1.5,.16),s*1.6)*.9);
  day=mix(day,vec3(.05),panel(d,normalize(vec3(.2,.2,-1.)),Y,vec2(.5,.5),s*2.)*.8);
  day+=2.4*panel(d,normalize(vec3(-.25+lamp.x,.9,.5+lamp.y)),vec3(0.,0.,1.),vec2(.62,.34),s);
  day+=1.5*panel(d,normalize(vec3(.62+lamp.x,.28,.74)),Y,vec2(.07,.62),s);
  // De nuit : deux boîtes étroites, un contre-jour et le filet vert du studio.
  vec3 dark=vec3(.006)+vec3(.022)*smoothstep(-.2,1.,d.y);
  dark+=3.1*panel(d,normalize(vec3(-.45+lamp.x,.84,.42+lamp.y)),vec3(0.,0.,1.),vec2(.5,.2),s);
  dark+=1.5*panel(d,normalize(vec3(.86+lamp.x,.3,.42)),Y,vec2(.09,.9),s);
  dark+=.8*panel(d,normalize(vec3(-.9,-.1,.3)),Y,vec2(.05,.8),s);
  dark+=vec3(.6)*panel(d,normalize(vec3(.1,.25,-1.)),Y,vec2(1.6,.1),s);
  dark+=vec3(.63,.98,.16)*1.25*panel(d,normalize(vec3(.35,-.86,.4)),vec3(0.,0.,1.),vec2(.7,.05),s);
  return mix(day,dark,night);
}
vec3 fresnel(vec3 f,float c){return f+(1.-f)*pow(1.-c,5.);}
vec3 finish(int kind,vec3 n,vec3 e,vec3 t,vec3 open,float ao){
  vec3 f=kind==0?vec3(.70,.71,.73):kind==1?vec3(mix(.055,.17,night)):vec3(.80,.80,.795);
  float facing=clamp(dot(n,e),0.,1.);
  vec3 sum=vec3(0.);
  int count=kind==2?7:1;
  vec3 across=normalize(cross(n,t));
  for(int i=0;i<count;i++){
    // L'aluminium brossé étale le reflet en travers du fil.
    vec3 m=kind==2?normalize(n+across*(float(i)-3.)*.075):n;
    vec3 r=reflect(-e,m);
    float soft=(kind==2?.13:kind==1?.012:.02)+length(fwidth(r))*.7;
    float cone=dot(r,open)+sqrt(clamp(ao,0.,1.))-.55;
    float free=smoothstep(-.3,.34,cone);
    vec3 direct=studio(r,soft);
    // Là où la pièce se voit elle-même, le décor lui revient par un second reflet.
    vec3 twice=reflect(r,open);
    vec3 inner=studio(twice,soft+.12)*f*.62*(.35+.65*ao);
    sum+=mix(inner,direct,free);
  }
  vec3 col=sum/float(count)*fresnel(f,facing);
  float sky=.5+.5*dot(n,Y);
  float body=kind==1?.010:kind==2?.05:.0;
  col+=body*ao*mix(mix(.8,1.2,sky),.25*sky,night);
  return col;
}
void main(){
  vec3 e=normalize(vec3(0.,0.,6.6)-P);
  vec3 n=normalize(N);
  if(dot(e,n)<0.)n=-n;
  vec3 open=normalize(O.xyz), t=normalize(T);
  vec3 col=finish(from,n,e,t,open,O.w);
  if(M>0.&&from!=to)col=mix(col,finish(to,n,e,t,open,O.w),M);
  col=max(col,0.)*1.06;
  col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
  outColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);
}`;function _(e,t=!1){let n=e.getContext(`webgl2`,{alpha:!0,antialias:!0,premultipliedAlpha:!0,powerPreference:`low-power`});if(!n)return;if(t){let e=n.getExtension(`WEBGL_debug_renderer_info`);if(e&&/swiftshader|llvmpipe|software/i.test(n.getParameter(e.UNMASKED_RENDERER_WEBGL)))return}let r=n.createProgram();for(let[e,t]of[[n.VERTEX_SHADER,h],[n.FRAGMENT_SHADER,g]]){let i=n.createShader(e);if(n.shaderSource(i,t),n.compileShader(i),!n.getShaderParameter(i,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(i)||`WebGL`);n.attachShader(r,i),n.deleteShader(i)}if(n.linkProgram(r),!n.getProgramParameter(r,n.LINK_STATUS))throw Error(n.getProgramInfoLog(r)||`WebGL`);n.useProgram(r);let i=innerWidth<740,a=i?220:320,o=i?96:128,s=new Float32Array((a+1)*(o+1)),c=new Uint16Array(a*o*6),l=0;for(let e=0;e<=a;e++)for(let t=0;t<=o;t++){let n=e*(o+1)+t;s[n]=Math.PI*2*e/a,e<a&&t<o&&(c.set([n,n+1,n+o+1,n+1,n+o+2,n+o+1],l),l+=6)}let u=(e,t)=>{let r=n.createBuffer();return n.bindBuffer(e,r),n.bufferData(e,t,n.STATIC_DRAW),r};u(n.ARRAY_BUFFER,s),n.enableVertexAttribArray(8),n.vertexAttribPointer(8,1,n.FLOAT,!1,0,0);let d=[],f=e=>d[e]??=u(n.ARRAY_BUFFER,m(e,a,o,!i));f(0),u(n.ELEMENT_ARRAY_BUFFER,c);let p=[-1,-1];function _(e,t){if(p[e]===t)return;p[e]=t,n.bindBuffer(n.ARRAY_BUFFER,f(t));let r=0;for(let[t,i]of[3,3,3,4].entries())n.enableVertexAttribArray(e*4+t),n.vertexAttribPointer(e*4+t,i,n.FLOAT,!1,52,r),r+=i*4}n.enable(n.DEPTH_TEST),n.clearColor(0,0,0,0);let v=e=>n.getUniformLocation(r,e),y={from:v(`from`),to:v(`to`),morph:v(`morph`),pose:v(`pose`),night:v(`night`),lamp:v(`lamp`)};return Object.assign(function(t,r,i,[a,o,s],l=0,u=0,d=0){let f=Math.round(Math.min(innerWidth<741?860:1320,e.clientWidth*Math.min(devicePixelRatio,1.75)));f&&!n.isContextLost()&&(e.width!==f&&(e.width=f,e.height=f,n.viewport(0,0,f,f)),_(0,t),_(1,r),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT),n.uniform1i(y.from,t),n.uniform1i(y.to,r),n.uniform1f(y.morph,i),n.uniform3f(y.pose,a,o,s),n.uniform1f(y.night,l),n.uniform2f(y.lamp,u,d),n.drawElements(n.TRIANGLES,c.length,n.UNSIGNED_SHORT,0))},{prepare:f})}export{_ as createMetal};