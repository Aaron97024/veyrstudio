function e(e,t=!1){let n=e.getContext(`webgl2`,{alpha:!0,antialias:!0,premultipliedAlpha:!0,powerPreference:`low-power`});if(!n)return;if(t){let e=n.getExtension(`WEBGL_debug_renderer_info`);if(e&&/swiftshader|llvmpipe|software/i.test(n.getParameter(e.UNMASKED_RENDERER_WEBGL)))return}let r=n.createProgram();for(let[e,t]of[[n.VERTEX_SHADER,`#version 300 es
precision highp float;
layout(location=0) in vec2 uv;
uniform vec3 pose;
uniform float fold;
uniform int piece;
uniform float time;
out vec3 normalV;
out vec3 pos;
out vec2 st;
out float cavity;
mat2 turn(float a){float c=cos(a), s=sin(a);return mat2(c,s,-s,c);}
vec3 curve(float a){
  if(piece==0){
    float r=0.595+.082*cos(3.*a+.25);
    return vec3(r*cos(a),r*sin(a),.265*sin(3.*a+.25));
  }
  if(piece==1){
    return .225*vec3(sin(a)+2.*sin(2.*a),cos(a)-2.*cos(2.*a),-1.11*sin(3.*a));
  }
  float r=.61+.04*sin(4.*a);
  return vec3(r*cos(a),.345*sin(2.*a),.32*sin(a));
}
vec3 surface(float a,float b){
  vec3 center=curve(a);
  vec3 t=normalize(curve(a+.001)-curve(a-.001));
  vec3 x=normalize(cross(t,vec3(0.,0.,1.)));
  vec3 y=cross(t,x);
  float q=piece==0?1.5*a+.8+.22*sin(3.*a+time):piece==1?a*3.:a*1.5;
  float rib=piece==0?1.+.013*cos(32.*b):piece==1?1.:1.+.034*cos(22.*b);
  vec2 section=vec2(cos(b),sin(b));
  if(piece==0){
    section*=vec2(.34,.192)*rib;
    section*=1.+.07*cos(2.*a+time);
  }else if(piece==1){
    section*=.183*(1.+.07*sin(5.*b+3.*a)+.15*cos(3.*a+time));
  }else{
    section*=vec2(.258,.17)*rib;
  }
  section=turn(q)*section;
  vec3 p=center+x*section.x+y*section.y;
  if(piece==0){p.yz=turn(.39)*p.yz;p.xy=turn(-.38)*p.xy;}
  if(piece==1){p.yz=turn(.12)*p.yz;p.xy=turn(.41)*p.xy;}
  if(piece==2){p.xy=turn(.7)*p.xy;}
  p.xz=turn(pose.x)*p.xz;
  p.yz=turn(pose.y)*p.yz;
  p.xy=turn(pose.z)*p.xy;
  return p;
}
void main(){
 float a=uv.x,b=uv.y;
 vec3 p=surface(a,b);
 vec3 u=surface(a+.002,b)-surface(a-.002,b);
 vec3 v=surface(a,b+.002)-surface(a,b-.002);
 normalV=normalize(cross(v,u));
 pos=p;st=uv;
 cavity=smoothstep(.04,.77,length(p))*.67+.33;
 float w=1.-p.z*.135;
 float zoom=piece==0?.922:piece==1?1.055:1.01;
 // Roll each successive cross section into the center during the change of piece.
 float wave=sin(5.*a+time*2.);
 p.xy=turn(fold*(2.5+.18*wave))*p.xy;
 p.xy*=1.-.91*fold*fold;
 gl_Position=vec4(p.xy*zoom,-.7*p.z,w);
}`],[n.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp int;
in vec3 normalV;
in vec3 pos;
in highp vec2 st;
in highp float cavity;
uniform int piece;
uniform float time;
uniform float fold;
out vec4 outColor;
float band(float x,float b,float blur){
 return 1.-smoothstep(b,b+blur,abs(x));
}
float glow(float x,float b){return exp(-abs(x)*b);}
// Reflets du studio sur l'émail : deux boîtes à lumière, une fenêtre et un filet.
float studio(vec3 d){
 float sky=d.y+.25*d.x+.15*d.z;
 float l=.95*band(sky-.56,.1,.07);
 l+=.5*band(d.x-.45*d.z-.14,.05,.05)*smoothstep(-.5,.5,d.y);
 l+=.42*band(d.x+.4,.06,.06)*smoothstep(.1,.7,d.y);
 l+=.2*band(sky+.62,.03,.05);
 l+=.12*glow(sky-.5,4.);
 return l;
}
vec3 glaze(int p){
 if(p==0)return vec3(.81,.97,.40);
 if(p==1)return vec3(.27,.28,.30);
 return vec3(.95,.945,.91);
}
void main(){
 vec3 n=normalize(normalV);
 vec3 e=normalize(vec3(0,0,7.4)-pos);
 if(dot(e,n)<0.)n=-n;
 vec3 r=reflect(-e,n);
 float a=.22*sin(time)+fold*1.1;
 r.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*r.xz;
 float facing=clamp(dot(e,n),0.,1.);
 float edge=pow(1.-facing,3.);
 vec3 base=glaze(piece);
 vec3 deep=piece==2?vec3(.40,.41,.38):piece==1?vec3(.03,.032,.036):vec3(.27,.40,.07);
 float light=clamp(dot(n,normalize(vec3(-.42,.74,.58)))*.58+.46,0.,1.);
 float occlusion=pow(cavity,1.2)*smoothstep(-1.25,.5,pos.z);
 float groove=piece==1?1.:.93+.07*cos(st.y*(piece==0?32.:22.));
 vec3 col=mix(deep,base,smoothstep(.05,.82,light*(.45+.75*occlusion))*groove);
 // Le vert citron du studio se reflète sous les pièces neutres.
 col=mix(col,piece==0?vec3(.10,.16,.03):vec3(.70,.88,.30),(piece==0?.34:.5)*edge*smoothstep(.25,-.6,n.y));
 col+=vec3(1.,.985,.95)*studio(r)*(.34+.66*edge)*(.35+.65*occlusion);
 // Un reflet qui parcourt lentement la pièce.
 float lamp=pow(max(0.,cos(st.x-time*1.45)),26.);
 col+=lamp*.16*(.3+edge+.5*max(0.,r.y));
 if(fold>0.){
   float panel=fract(24.*st.x/6.2831853);
   if(panel<fold*.65)discard;
   col=mix(col,base,pow(fold,2.)*.7);
 }
 outColor=vec4(clamp(col,0.,1.),1.);
}`]]){let i=n.createShader(e);if(n.shaderSource(i,t),n.compileShader(i),!n.getShaderParameter(i,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(i)||`WebGL`);n.attachShader(r,i),n.deleteShader(i)}if(n.linkProgram(r),!n.getProgramParameter(r,n.LINK_STATUS))throw Error(n.getProgramInfoLog(r)||`WebGL`);n.useProgram(r);let i=innerWidth<740?162:228,a=innerWidth<740?160:228,o=new Float32Array((i+1)*(a+1)*2),s=new Uint16Array(i*a*6),c=0;for(let e=0;e<=i;e++)for(let t=0;t<=a;t++){let n=e*(a+1)+t;o[2*n]=Math.PI*2*e/i,o[2*n+1]=Math.PI*2*t/a,e<i&&t<a&&(s.set([n,n+1,n+a+1,n+1,n+a+2,n+a+1],c),c+=6)}let l=n.createBuffer(),u=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,l),n.bufferData(n.ARRAY_BUFFER,o,n.STATIC_DRAW),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,0,0),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,u),n.bufferData(n.ELEMENT_ARRAY_BUFFER,s,n.STATIC_DRAW),n.enable(n.DEPTH_TEST),n.clearColor(0,0,0,0);let d=n.getUniformLocation(r,`fold`),f=n.getUniformLocation(r,`pose`),p=n.getUniformLocation(r,`piece`),m=n.getUniformLocation(r,`time`);return(t,r,i,a,o,c=0)=>{let l=Math.round(Math.min(innerWidth<741?780:1240,e.clientWidth*Math.min(devicePixelRatio,1.6)));l&&!n.isContextLost()&&(e.width!==l&&(e.width=l,e.height=l,n.viewport(0,0,l,l)),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT),n.uniform1i(p,t),n.uniform1f(d,c),n.uniform1f(m,r),n.uniform3f(f,i,a,o),n.drawElements(n.TRIANGLES,s.length,n.UNSIGNED_SHORT,0))}}export{e as createMetal};