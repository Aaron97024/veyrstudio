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
vec3 lightBox(vec3 d){
 vec3 metal=vec3(.039,.042,.049);
 vec3 w=vec3(.96,.982,1.);
 vec3 silver=vec3(.64,.71,.83);
 vec3 lime=vec3(.58,.98,.12);
 float sky=d.y+.25*d.x+.15*d.z;
 metal+=silver*.25*smoothstep(-.4,.74,sky);
 metal+=w*(.78*band(sky-.52,.075,.16)+.28*glow(sky-.62,7.));
 metal+=silver*.22*glow(sky-.1,6.);
 metal+=silver*.43*band(sky-.02,.008,.02);
 metal+=w*.86*band(sky+.665,.024,.042);
 metal+=w*.42*glow(sky+.64,7.);
 metal+=w*1.12*band(d.x-.45*d.z-.12,.04,.084)*smoothstep(-.6,.55,d.y);
 metal+=silver*.61*glow(d.x+.55*d.z+.41,8.)*smoothstep(.2,.8,d.z);
 metal+=w*.63*band(d.x+.36,.08,.2)*smoothstep(.4,.8,-d.z);
 metal+=lime*(.92*band(d.y+.28*d.z+.425,.035,.075)+.41*glow(d.y+.28*d.z+.43,9.))*smoothstep(-.32,.56,-d.x);
 metal+=lime*.76*band(d.y-.15*d.z-.22,.013,.024)*smoothstep(.0,.65,d.x);
 return metal;
}
void main(){
 vec3 n=normalize(normalV);
 vec3 e=normalize(vec3(0,0,7.4)-pos);
 if(dot(e,n)<0.)n=-n;
 vec3 r=reflect(-e,n);
 float a=.22*sin(time)+fold*1.1;
 r.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*r.xz;
 float edge=pow(1.-clamp(dot(e,n),0.,1.),3.);
 vec3 col=lightBox(r);
 float facing=clamp(dot(e,n),0.,1.);
 float groove=piece==1?1.:.79+.21*cos(st.y*(piece==0?32.:22.));
 float occlusion=pow(cavity,1.5)*smoothstep(-1.3,.54,pos.z);
 col*=groove*(.21+1.12*occlusion);
 col+=vec3(.11,.145,.05)*smoothstep(.72,.93,1.-facing)*smoothstep(0.,.56,-pos.y);
 col+=edge*vec3(.37,.4,.42);
 col+=pow(edge,3.)*vec3(.36,.34,.29);
 // A travelling strip of reflected light, attached to the surface.
 float lamp=pow(max(0.,cos(st.x-time*1.45)),22.);
 col+=lamp*vec3(.29,.49,.035)*(.34+edge+.47*max(0.,r.y));
 if(fold>0.){
   float panel=fract(24.*st.x/6.2831853);
   if(panel<fold*.65)discard;
   col=mix(col,vec3(.76,1.,.28),pow(fold,2.)*.86);
 }
 col=pow(max(vec3(.001),col),vec3(1.045));
 outColor=vec4(col,1.);
}`]]){let i=n.createShader(e);if(n.shaderSource(i,t),n.compileShader(i),!n.getShaderParameter(i,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(i)||`WebGL`);n.attachShader(r,i),n.deleteShader(i)}if(n.linkProgram(r),!n.getProgramParameter(r,n.LINK_STATUS))throw Error(n.getProgramInfoLog(r)||`WebGL`);n.useProgram(r);let i=innerWidth<740?162:228,a=innerWidth<740?160:228,o=new Float32Array((i+1)*(a+1)*2),s=new Uint16Array(i*a*6),c=0;for(let e=0;e<=i;e++)for(let t=0;t<=a;t++){let n=e*(a+1)+t;o[2*n]=Math.PI*2*e/i,o[2*n+1]=Math.PI*2*t/a,e<i&&t<a&&(s.set([n,n+1,n+a+1,n+1,n+a+2,n+a+1],c),c+=6)}let l=n.createBuffer(),u=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,l),n.bufferData(n.ARRAY_BUFFER,o,n.STATIC_DRAW),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,0,0),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,u),n.bufferData(n.ELEMENT_ARRAY_BUFFER,s,n.STATIC_DRAW),n.enable(n.DEPTH_TEST),n.clearColor(0,0,0,0);let d=n.getUniformLocation(r,`fold`),f=n.getUniformLocation(r,`pose`),p=n.getUniformLocation(r,`piece`),m=n.getUniformLocation(r,`time`);return(t,r,i,a,o,c=0)=>{let l=Math.round(Math.min(innerWidth<741?780:1240,e.clientWidth*Math.min(devicePixelRatio,1.6)));l&&!n.isContextLost()&&(e.width!==l&&(e.width=l,e.height=l,n.viewport(0,0,l,l)),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT),n.uniform1i(p,t),n.uniform1f(d,c),n.uniform1f(m,r),n.uniform3f(f,i,a,o),n.drawElements(n.TRIANGLES,s.length,n.UNSIGNED_SHORT,0))}}export{e as createMetal};