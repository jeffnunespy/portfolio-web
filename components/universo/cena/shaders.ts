import { Color } from "three";

/** Cor hexadecimal como literal GLSL, já convertida para o espaço linear. */
export function glsl(hex: string): string {
  const { r, g, b } = new Color(hex);
  return `vec3(${r.toFixed(5)},${g.toFixed(5)},${b.toFixed(5)})`;
}

export const RUIDO = /* glsl */ `
vec3 h3(vec3 p){
  p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));
  return -1.+2.*fract(sin(p)*43758.5453123);
}
float gn(vec3 p){
  vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),
    mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
    mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),
    mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);
}
float fbm(vec3 p,int n){
  float s=0.,a=.5;
  for(int i=0;i<9;i++){if(i>=n)break;s+=a*gn(p);p=p*2.03+vec3(7.1,3.7,5.3);a*=.5;}
  return s;
}
float crista(vec3 p,int n){
  float s=0.,a=.5,w=1.;
  for(int i=0;i<9;i++){if(i>=n)break;float r=1.-abs(gn(p))*2.;r*=r*w;w=clamp(r*1.6,0.,1.);s+=a*r;p=p*2.05+4.3;a*=.5;}
  return s;
}`;

/** Passe de tela cheia usado para gravar texturas esféricas uma única vez. */
export const VS_FORNO = /* glsl */ `
varying vec2 vU;
void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`;

const DIRECAO = /* glsl */ `
varying vec2 vU;
${RUIDO}
vec3 direcao(){
  float f=vU.x*6.2831853,t=(1.-vU.y)*3.14159265;
  return vec3(-cos(f)*sin(t),cos(t),sin(f)*sin(t));
}`;

/** Céu: faixa de poeira com veios escuros. Discreto, para o trabalho aparecer. */
export const FS_CEU = /* glsl */ `
${DIRECAO}
void main(){
  vec3 d=direcao();
  vec3 eixo=normalize(vec3(.34,.86,-.38));
  float lat=dot(d,eixo);
  float w=fbm(d*1.8+3.,5);
  float faixa=exp(-pow((lat+w*.35)*3.1,2.));
  float n=fbm(d*2.6+w*1.9,8)*.5+.5;
  float m=fbm(d*3.7+vec3(9.,2.,5.)+w*2.2,8)*.5+.5;
  float veio=smoothstep(.42,.72,fbm(d*4.6+w*2.8+1.7,8)*.5+.5);
  vec3 c=${glsl("#060908")}*(1.1+.8*n);
  c+=${glsl("#2c5a55")}*faixa*pow(smoothstep(.34,.82,n),1.6)*.95;
  c+=${glsl("#8a4a35")}*faixa*pow(smoothstep(.46,.84,m),1.8)*.80;
  c+=${glsl("#c9b79a")}*pow(faixa,3.)*pow(smoothstep(.45,.9,n*.55+m*.5),2.)*.62;
  c+=${glsl("#2a3350")}*pow(smoothstep(.45,.9,m),2.)*.22;
  c*=1.-.72*veio*faixa;
  gl_FragColor=vec4(c,1.);
}`;

/** Plataforma: mundo oceânico. rgb = albedo, a = relevo. */
export const FS_OCEANO = /* glsl */ `
${DIRECAO}
void main(){
  vec3 p=direcao();
  float w=fbm(p*1.5+4.,5);
  float h=fbm(p*1.9+w*1.1+1.3,9)*1.25+.02;
  float serra=crista(p*3.4+w*1.6,8);
  float terra=smoothstep(-.004,.012,h);
  float alt=max(h,0.)*(1.+serra*1.3);
  vec3 mar=mix(${glsl("#03171c")},${glsl("#0d4a50")},smoothstep(-.34,-.04,h));
  mar=mix(mar,${glsl("#4d9d90")},smoothstep(-.055,-.002,h)*.85);
  float seco=fbm(p*3.1+8.,6)*.5+.5;
  vec3 chao=mix(${glsl("#5d6a4b")},${glsl("#b08a5e")},smoothstep(.38,.62,seco));
  chao=mix(chao,${glsl("#6b4a38")},smoothstep(.10,.30,alt));
  chao=mix(chao,${glsl("#d9cdb8")},smoothstep(.30,.48,alt));
  chao*=.8+.4*serra;
  float polo=smoothstep(.80,.90,abs(p.y)+h*.22+w*.12);
  vec3 c=mix(mix(mar,chao,terra),${glsl("#e6ebe6")},polo);
  gl_FragColor=vec4(c,mix(0.,alt*.9+serra*.06*terra,max(terra,polo)));
}`;

/** r = nuvens, g = luzes noturnas, b = água exposta. */
export const FS_OCEANO_DADOS = /* glsl */ `
${DIRECAO}
void main(){
  vec3 p=direcao();
  float w=fbm(p*1.5+4.,5);
  float h=fbm(p*1.9+w*1.1+1.3,9)*1.25+.02;
  vec3 q=p*vec3(1.6,2.7,1.6);
  float cw=fbm(q+2.,5);
  float nuvem=fbm(q*1.35+cw*2.6+vec3(3.,0.,8.),9)*.5+.5;
  nuvem=smoothstep(.49,.74,nuvem+.05*sin(p.y*9.+cw*5.));
  float terra=smoothstep(.0,.02,h)*smoothstep(.34,.16,h);
  float cidade=smoothstep(.12,.42,fbm(p*5.2+11.,4)+.12*smoothstep(.09,.0,h));
  vec3 g=abs(fract(p*46.)-.5);
  float malha=smoothstep(.34,.5,max(g.x,max(g.y,g.z)));
  float pontos=smoothstep(.16,.5,gn(p*88.));
  gl_FragColor=vec4(nuvem,terra*cidade*pontos*(1.1+malha*.9),1.-smoothstep(-.004,.012,h),1.);
}`;

/** Nana Silva: gigante de pigmento, osso e tinta em fluxo. rgb = albedo, a = relevo. */
export const FS_TINTA = /* glsl */ `
${DIRECAO}
void main(){
  vec3 p=direcao();
  vec3 q=p*vec3(1.15,2.7,1.15);
  vec3 a=vec3(fbm(q+1.,6),fbm(q+5.2,6),fbm(q+9.1,6));
  vec3 b=vec3(fbm(q+a*3.1+1.7,6),fbm(q+a*3.1+8.3,6),fbm(q+a*3.1+3.9,6));
  float f=fbm(q+b*3.4,8);
  float banda=.5+.5*sin(p.y*8.5+b.x*5.2+a.y*2.4);
  vec3 c=mix(${glsl("#dccbb2")},${glsl("#b9775c")},smoothstep(.30,.88,banda+f*.6));
  c=mix(c,${glsl("#efe5d3")},smoothstep(.08,.38,b.y+f*.3)*.8);
  c=mix(c,${glsl("#7c3f36")},smoothstep(.12,.42,a.z+b.x*.5)*.7);
  float fio=1.-smoothstep(.0,.075,abs(f+b.y*.45));
  float mancha=smoothstep(.04,.20,b.z+f*.55)*smoothstep(1.,.25,abs(p.y));
  float tinta=clamp(fio*.86+mancha,0.,1.);
  c=mix(c,mix(${glsl("#0d1012")},${glsl("#1d3238")},smoothstep(-.2,.4,f)),tinta);
  c*=.88+.24*(fbm(p*17.+b*5.,5)*.5+.5);
  gl_FragColor=vec4(c,(1.-tinta)*.05+f*.05);
}`;

/** Rocha das luas. rgb = tom, a = relevo com crateras. */
export const FS_ROCHA = /* glsl */ `
${DIRECAO}
float crateras(vec3 p,float e){
  vec3 i=floor(p*e),f=fract(p*e);float s=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){
    vec3 o=vec3(x,y,z),r=h3(i+o)*.5+.5;float d=length(o+r-f),t=.18+.24*r.x;
    s+=smoothstep(t,t*.55,d)*-.7+smoothstep(t*.35,.0,abs(d-t))*.4;
  }
  return s;
}
void main(){
  vec3 p=direcao();
  float n=fbm(p*3.,8);
  float h=n*.5+crateras(p,2.6)*.22+crateras(p+3.,6.)*.09;
  gl_FragColor=vec4(vec3(.42+n*.5+h*.22),h*.18);
}`;

/** Vértices comuns: posição local, posição no mundo, normal e uv. */
export const VS_CORPO = /* glsl */ `
varying vec3 vL,vW,vN;varying vec2 vU;
void main(){
  vL=position;vU=uv;
  vec4 w=modelMatrix*vec4(position,1.);
  vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*w;
}`;

/** Placa sempre voltada para a câmera. */
export const VS_PLACA = /* glsl */ `
varying vec2 vU;uniform float tam;
void main(){
  vU=uv*2.-1.;
  vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);
  m.xy+=vU*tam;
  gl_Position=projectionMatrix*m;
}`;

const RELEVO = /* glsl */ `
uniform mat4 modelMatrix;
vec3 relevo(sampler2D mapa,vec2 uv,vec3 l,float forca,vec2 px){
  float a=texture2D(mapa,uv-vec2(px.x,0.)).a,b=texture2D(mapa,uv+vec2(px.x,0.)).a;
  float c=texture2D(mapa,uv-vec2(0.,px.y)).a,d=texture2D(mapa,uv+vec2(0.,px.y)).a;
  vec3 n=normalize(l);
  float s=max(sqrt(max(1.-n.y*n.y,0.)),.12);
  vec3 T=vec3(n.z,0.,-n.x)/s,B=cross(n,T);
  float du=(b-a)/(2.*px.x*6.2831853*s),dv=(d-c)/(2.*px.y*3.14159265);
  return normalize(n-forca*(T*du+B*dv));
}`;

const ANEL = /* glsl */ `
float anel(sampler3D ru,float r){
  float x=texture(ru,vec3(r*2.9,.31,.7)).r*.62+texture(ru,vec3(r*11.,.8,.2)).r*.38;
  float a=smoothstep(1.30,1.36,r)*smoothstep(1.82,1.74,r)*smoothstep(.24,.66,x);
  return a*(1.-.92*smoothstep(.026,.010,abs(r-1.60)));
}`;

/** Crosta: superfície iluminada pela estrela, com o recorte que revela o interior. */
export const FS_CROSTA = /* glsl */ `
precision highp sampler3D;
varying vec3 vL,vW,vN;varying vec2 vU;
uniform sampler2D mapa,dados;uniform sampler3D ruido;
uniform float t,giro,corte,vida,raio,cheia;uniform vec3 centro,ar,eixoAnel;uniform vec2 px;
${RELEVO}
${ANEL}
void main(){
  if(corte>.001&&abs(atan(vL.x,vL.z))<corte)discard;
  vec2 uv=vec2(vU.x+giro,vU.y);
  vec3 d=normalize(vW-centro),l=normalize(-centro),o=normalize(cameraPosition-vW);
  vec4 m=texture2D(mapa,uv);
  vec3 c=m.rgb,luz=vec3(0.);
  float nuvem=0.,agua=0.;
  #ifdef OCEANO
    vec4 e=texture2D(dados,uv);
    vec2 un=vec2(uv.x+t*.0011,uv.y);
    nuvem=texture2D(dados,un).r;
    float sombra=texture2D(dados,un+vec2(.0055,.002)).r;
    agua=e.b*(1.-nuvem);
    c*=1.-.5*sombra*(1.-nuvem);
    luz=${glsl("#ffb46b")}*e.g*(1.-nuvem*.9)*2.1;
    vec3 nl3=normalize(mat3(modelMatrix)*relevo(mapa,uv,vL,.34,px));
    vec3 n=normalize(mix(nl3,d,nuvem*.8));
  #else
    vec3 n=normalize(mat3(modelMatrix)*relevo(mapa,uv,vL,.13,px));
  #endif
  c=mix(c,vec3(.90,.92,.90),nuvem*.94);
  float g=dot(d,l),nl=max(dot(n,l),0.);
  float dia=smoothstep(-.10,.22,g);
  float som=1.;
  #ifdef COM_ANEL
    float k=dot(eixoAnel,centro-vW)/dot(eixoAnel,l);
    if(k>0.)som=1.-.72*anel(ruido,length(vW+l*k-centro)/raio);
  #endif
  vec3 r=c*(nl*dia*1.62*som*vec3(1.,.94,.86)+vec3(.010,.015,.017)
    +cheia*max(dot(n,o),0.)*vec3(.92,.97,1.));
  r+=c*${glsl("#d2603a")}*smoothstep(-.10,.04,g)*smoothstep(.22,.03,g)*.16;
  r+=vec3(1.,.82,.62)*agua*pow(max(dot(normalize(l+o),d),0.),110.)*dia*1.5;
  r+=luz*smoothstep(.06,-.16,g);
  float f=pow(1.-max(dot(d,o),0.),3.4);
  r+=ar*f*(.01+.62*smoothstep(-.18,.55,g));
  gl_FragColor=vec4(r*vida,1.);
}`;

/** Atmosfera pelo parâmetro de impacto do raio: suave na borda, sem halo duro. */
export const FS_ATMOSFERA = /* glsl */ `
varying vec3 vL,vW,vN;
uniform vec3 centro,ar;uniform float raio,vida,topo;
void main(){
  vec3 o=normalize(vW-cameraPosition),q=centro-cameraPosition;
  float a=dot(q,o);vec3 perto=cameraPosition+o*a-centro;
  float b=length(perto)/raio;
  float x=clamp((b-1.)/(topo-1.),0.,1.);
  float dia=smoothstep(-.38,.62,dot(normalize(perto),normalize(-centro)));
  gl_FragColor=vec4(ar*exp(-x*7.5)*(1.-x)*dia*.55*vida*smoothstep(.985,1.,b),1.);
}`;

/** Superfície externa do manto, exposta entre os dois recortes. */
export const FS_MANTO = /* glsl */ `
precision highp sampler3D;
varying vec3 vL,vW,vN;
uniform sampler3D ruido;uniform float t,corte,foco,vida;uniform vec3 frio,quente,centro;
void main(){
  if(abs(atan(vL.x,vL.z))<corte)discard;
  float n=texture(ruido,vL*.55).r,m=texture(ruido,vL*1.7+n*.4).r;
  float veia=smoothstep(.10,.0,abs(n*.6+m*.4-.5));
  float luz=.35+.65*max(dot(normalize(vN),normalize(cameraPosition-vW)),0.);
  vec3 c=frio*(.55+m*1.1)*luz;
  c+=quente*veia*(.55+.18*sin(t*.7+n*14.))*mix(.35,1.5,foco);
  gl_FragColor=vec4(c*vida,1.);
}`;

/** Faces do corte. Cada estrato do manto corresponde a uma decisão registrada. */
export const FS_FACE = /* glsl */ `
precision highp sampler3D;
varying vec3 vL,vW,vN;
uniform sampler3D ruido;uniform float t,vida,foco,estratos,ativo,crosta;
uniform vec3 frio,quente,solo;
void main(){
  float r=length(vL.xy);
  vec3 q=vec3(vL.xy,0.);
  float n=texture(ruido,q*.9+.13).r,m=texture(ruido,q*3.1+.4).r;
  if(crosta>.5){
    float k=(r-.885)/.115;
    vec3 c=mix(solo*.20,solo*.62,smoothstep(.0,1.,k+(m-.5)*.7));
    c*=.82+.36*smoothstep(.35,.65,abs(fract(k*2.6+(n-.5)*1.6)-.5)*2.);
    c+=quente*exp(-k*5.)*.10;
    gl_FragColor=vec4(c*vida,1.);return;
  }
  float x=clamp((r-.36)/.525,0.,.9999),y=clamp(x+(n-.5)*.075,0.,.9999);
  float e=y*estratos,i=floor(e),b=fract(e);
  float junta=smoothstep(.055,.0,min(b,1.-b))*step(.02,y)*step(y,.98);
  float tom=mix(.72,1.18,fract(i*.618+.2));
  vec3 c=mix(quente*.42,frio*1.25,smoothstep(.0,.62,y))*tom*(.62+m*.8);
  c+=quente*junta*(.55+.25*sin(t*.8+n*16.));
  c+=quente*exp(-x*8.)*.62;
  float meu=1.-step(.5,abs(i-ativo));
  float algum=step(-.5,ativo)*foco;
  c*=mix(1.,mix(.34,1.75,meu),algum);
  c+=quente*meu*algum*(.16+.22*smoothstep(.45,.0,min(b,1.-b)));
  gl_FragColor=vec4(c*vida,1.);
}`;

export const FS_NUCLEO = /* glsl */ `
precision highp sampler3D;
varying vec3 vL,vW,vN;
uniform sampler3D ruido;uniform float t,vida,foco;uniform vec3 quente;
void main(){
  float n=texture(ruido,vL*.7+vec3(0.,t*.012,0.)).r,m=texture(ruido,vL*2.1-vec3(t*.02,0.,0.)+n*.5).r;
  float f=max(dot(normalize(vN),normalize(cameraPosition-vW)),0.);
  vec3 c=mix(quente*vec3(.62,.36,.26),vec3(1.,.74,.42),smoothstep(.34,.86,m*.85+f*.28));
  c*=.8+.5*n;
  gl_FragColor=vec4(c*mix(.62,1.12,foco)*vida,1.);
}`;

export const FS_ANEL = /* glsl */ `
precision highp sampler3D;
varying vec3 vL,vW,vN;
uniform sampler3D ruido;uniform vec3 centro;uniform float raio,vida;
${ANEL}
void main(){
  float r=length(vL.xy),a=anel(ruido,r);
  vec3 l=normalize(-centro),q=vW-centro;
  float s=dot(q,l),fora=length(q-l*s);
  float luz=s<0.?smoothstep(raio*.96,raio*1.05,fora):1.;
  float tom=texture(ruido,vec3(r*6.3,.1,.5)).r;
  vec3 c=mix(${glsl("#6d4a3d")},${glsl("#ead9c0")},smoothstep(.3,.7,tom));
  float contra=pow(max(dot(normalize(vW-cameraPosition),l),0.),6.);
  gl_FragColor=vec4(c*(.82+contra*2.)*mix(.03,1.,luz)*vida,a*.9*vida);
}`;

export const FS_LUA = /* glsl */ `
varying vec3 vL,vW,vN;varying vec2 vU;
uniform sampler2D mapa;uniform vec3 centro,tom;uniform float vida,realce;uniform vec2 px;
${RELEVO}
void main(){
  vec4 m=texture2D(mapa,vU);
  vec3 n=normalize(mat3(modelMatrix)*relevo(mapa,vU,vL,.9,px)),l=normalize(-vW);
  vec3 c=m.rgb*tom*(max(dot(n,l),0.)*2.4+.035);
  float f=pow(1.-max(dot(normalize(vN),normalize(cameraPosition-vW)),0.),2.5);
  c+=tom*f*realce*.9;
  gl_FragColor=vec4(c*vida,1.);
}`;

/** Estrela: granulação em duas escalas, escurecimento de borda e filamentos. */
export const FS_ESTRELA = /* glsl */ `
precision highp sampler3D;
varying vec3 vL,vW,vN;
uniform sampler3D ruido;uniform float t,vida;
void main(){
  vec3 d=normalize(vL);
  float w=texture(ruido,d*.42+vec3(0.,t*.004,0.)).r;
  float n=texture(ruido,d*1.15+w*.55-vec3(t*.007,0.,0.)).r;
  float g=texture(ruido,d*4.2+n*.35+vec3(0.,0.,t*.013)).r;
  float f=max(dot(normalize(vN),normalize(cameraPosition-vW)),0.);
  float q=smoothstep(.26,.74,n*.62+g*.42);
  vec3 c=mix(${glsl("#c23c12")},${glsl("#ff9a4d")},q);
  c=mix(c,${glsl("#ffe3b8")},smoothstep(.62,1.,q)*.85);
  c*=1.-.72*smoothstep(.40,.24,n);
  c*=.42+.86*pow(f,.55);
  c+=${glsl("#ff6a2b")}*pow(1.-f,3.)*.9;
  gl_FragColor=vec4(c*1.62*vida,1.);
}`;

export const FS_COROA = /* glsl */ `
precision highp sampler3D;
varying vec2 vU;uniform sampler3D ruido;uniform float t,vida,borda;
void main(){
  float d=length(vU);if(d>1.)discard;
  vec2 a=vU/max(d,.001);
  float n=texture(ruido,vec3(a*.55,t*.006+d*.22)).r,m=texture(ruido,vec3(a*1.5,t*.01-d*.35)).r;
  float x=max(d-borda,0.)/(1.-borda);
  float raios=.45+.95*smoothstep(.32,.78,n*.6+m*.45);
  float s=exp(-x*10.)*.95*raios+exp(-x*3.6)*.085;
  s*=smoothstep(1.,.55,d);
  gl_FragColor=vec4(mix(${glsl("#ff5a1f")},${glsl("#ffc58a")},exp(-x*11.))*s*vida,1.);
}`;

/** Nebulosa volumétrica: marcha de raios dentro de uma esfera unitária. */
export const FS_NEBULOSA = /* glsl */ `
precision highp sampler3D;
varying vec3 vL,vW;
uniform sampler3D ruido;uniform vec3 camLocal,corA,corB,corC,forma;
uniform float t,semente,abre,passos;
float dens(vec3 p,out float veu,out float fio){
  float r=length(p);
  vec3 q=p*forma+semente*3.;
  vec3 g=q*.21+vec3(0.,t*.0009,0.);
  vec3 w=vec3(texture(ruido,g).r,texture(ruido,g+vec3(.37,.11,.71)).r,texture(ruido,g+vec3(.73,.59,.23)).r)-.5;
  q+=w*1.9;
  veu=texture(ruido,q*.31).r;
  fio=1.-abs(texture(ruido,q*.83-vec3(t*.0015,0.,0.)).r*2.-1.)*2.4;
  float env=smoothstep(.98,.10,r+(veu-.5)*1.5+w.y*1.5);
  float b=veu*.95+fio*.30+env*.36;
  float oco=mix(.45,1.,smoothstep(.0,.34+abre*.14,r));
  return pow(smoothstep(.66,1.22,b),1.35)*env*oco*smoothstep(1.,.84,r);
}
void main(){
  vec3 o=camLocal,d=normalize(vL-camLocal);
  float b=dot(o,d),c=dot(o,o)-1.,h=b*b-c;if(h<0.)discard;
  h=sqrt(h);float t0=max(-b-h,0.),t1=-b+h;
  float passo=(t1-t0)/passos;
  // Início do raio em padrão ordenado: vizinhos se completam quando FS_GAS os soma.
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 soma=vec3(0.);float tr=1.,x=t0+passo*j;
  for(int i=0;i<PASSOS;i++){
    if(float(i)>=passos)break;
    vec3 p=o+d*x;float v,f,r=length(p);
    float e=dens(p,v,f);
    if(e>.003){
      float luz=.20+.85*exp(-r*3.4);
      vec3 cor=mix(corA,corB,smoothstep(.40,.60,v+f*.06-r*.22+.05));
      cor=mix(cor,corC,exp(-r*7.)*.55);
      cor*=.22+1.25*clamp(f,0.,1.);
      float a=1.-exp(-e*passo*6.);
      soma+=tr*a*cor*luz*2.7;
      tr*=1.-a*.86;
      if(tr<.02)break;
    }
    soma+=tr*corC*exp(-r*20.)*passo*2.6;
    x+=passo;
  }
  gl_FragColor=vec4(soma,1.-tr);
}`;

/** Exibe a última captura do volume no lugar dele, vista da câmera atual. */
export const VS_GAS = /* glsl */ `
uniform mat4 captura;varying vec4 vC;
void main(){vC=captura*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

export const FS_GAS = /* glsl */ `
varying vec4 vC;uniform sampler2D mapa;uniform vec2 recorte;uniform float vida,cinza;
void main(){
  if(vC.w<=0.)discard;
  vec2 u=clamp(vC.xy/vC.w*.5+.5,0.,1.)*recorte,p=.6/vec2(textureSize(mapa,0));
  vec2 lim=recorte-p;
  gl_FragColor=(texture2D(mapa,min(u+p,lim))+texture2D(mapa,min(u-p,lim))
    +texture2D(mapa,min(u+vec2(p.x,-p.y),lim))+texture2D(mapa,min(u+vec2(-p.x,p.y),lim)))*.25*vida;
  gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722))),cinza);
}`;

export const VS_PONTOS = /* glsl */ `
attribute vec3 cor;attribute vec2 dado;
uniform float t,px,escala,perto;varying vec3 vC;varying float vA;
void main(){
  vC=cor;
  vec4 m=modelViewMatrix*vec4(position,1.);
  float s=dado.x*px;
  if(perto>0.)s*=clamp(perto/max(-m.z,.1),.35,3.);
  gl_PointSize=max(s*escala,1.);
  vA=(.72+.28*sin(t*(.35+dado.y*.9)+dado.y*60.))*min(s*escala,1.);
  if(perto>0.)vA*=smoothstep(1.,5.,-m.z);
  gl_Position=projectionMatrix*m;
}`;

export const FS_PONTOS = /* glsl */ `
varying vec3 vC;varying float vA;uniform float vida;
void main(){
  float d=length(gl_PointCoord-.5)*2.;
  float a=exp(-d*d*4.2)*smoothstep(1.,.7,d);
  gl_FragColor=vec4(vC*a*vA*vida,1.);
}`;

/** Órbita com rastro: mais viva logo atrás do astro. */
export const FS_ORBITA = /* glsl */ `
varying vec3 vL;uniform float angulo,vida;uniform vec3 cor;
void main(){
  float a=mod(angulo-atan(vL.z,vL.x),6.2831853)/6.2831853;
  gl_FragColor=vec4(cor*(.10+.62*pow(1.-a,5.))*vida,1.);
}`;

export const FS_LINHA = /* glsl */ `
varying vec2 vU;uniform float t,forca,tracejada,compr,avanco;uniform vec3 cor;
void main(){
  if(vU.y>avanco)discard;
  float x=vU.y*compr;
  if(tracejada>.5&&fract(x*.62)>.52)discard;
  float p=exp(-pow((fract(vU.y-t*.11)-.5)*16.,2.));
  float ponta=smoothstep(0.,.08,vU.y)*smoothstep(1.,.92,vU.y);
  gl_FragColor=vec4(cor*(forca+p*forca*1.5)*ponta,1.);
}`;
