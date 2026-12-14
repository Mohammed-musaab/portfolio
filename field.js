/* Network field. One seed per particle, one draw call per frame.
   Interpolate each particle in 3D first, then project it onto the page. */
function networkField(canvas) {
  const vertex = `
    precision highp float;
    attribute vec4 seed, crest, glyph;
    uniform float signature, nameWidth;
    uniform float travel, flow, gather, halo, shieldSize;
    uniform vec2 shieldCenter, contactCenter, radii;
    uniform vec2 screen, orb, track, mouse;
    uniform float radius, spacing, tick, progress, dpi, selectedStage;
    varying vec4 ink;
    mat2 spin(float angle) { float c=cos(angle),s=sin(angle); return mat2(c,s,-s,c); }
    void main(){
      float a=seed.x*6.283185, b=seed.y*2.-1., v=sqrt(max(0.,1.-b*b));
      float selected=floor(seed.w*4.);
      float shift=progress*(1.-progress)*4.;
      float phase=tick*.28+seed.z*6.28318;
      // Distant points remain in view while the main cloud changes shape.
      float depth=fract(seed.z*17.);
      if(fract(seed.w*97.)<.076){
        vec2 xy=fract(seed.xy+vec2(.006*tick*depth,.003*tick-travel*(.000033+.00012*depth))
          +.018*vec2(sin(.29*tick+phase),cos(.27*tick+a))+mouse*.041*depth);
        gl_Position=vec4(xy.x*2.-1.,1.-xy.y*2.,0.,1.);
        gl_PointSize=dpi*(1.05+depth*depth*2.4);
        ink=vec4(mix(vec3(.16,.44,1.),vec3(.77,.9,1.),step(.86,seed.z)),
                 (.32+.46*depth)*(.68+.32*sin(phase*3.)));
        return;
      }
      vec2 world=vec2(0.);
      float visible=0.;
      float bright=fract(seed.z*37.);
      float spark=step(.986,bright);
      vec3 color=mix(vec3(.08,.37,1.),vec3(.77,.93,1.),step(.72,seed.y));
      float size=0.;
      if(flow<1.){
        vec3 point=vec3(v*cos(a),b,v*sin(a));
        point.xz=spin(tick*.105+.6*mouse.x)*point.xz;
        point.zy=spin(.55*mouse.y+.22*sin(phase))*point.zy;
        float shell=seed.z>.08 ? .91+.06*sin(10.*b+phase):1.2+3.4*fract(seed.x*46.);
        point*=radius*shell;
        vec2 origin=orb+mouse*radius*.012;
        // A rotating box per stage. Packets between boxes share the same buffer.
        float u=fract(seed.w*16.);
        vec3 end=vec3(seed.x-.5,step(.5,seed.y)-.5,step(.5,seed.z)-.5);
        if(u<.32)end=end.zxy;else if(u<.64)end=end.yzx;
        if(fract(seed.x*61.3)<.31)end.y=fract(seed.y*7.7)-.5;
        end+=.016*vec3(sin(24.*phase),cos(56.*a),sin(54.*b));
        end.xz=spin(tick*.27+.6+selected*.28+mouse.x*.3)*end.xz;
        end.yz=spin(.54+mouse.y*.29)*end.yz;
        end*=spacing*.43;
        vec2 target=track+vec2((selected-1.5)*spacing,0.);
        float hot=1.-step(.48,abs(selected-selectedStage));
        float packet=step(.68,u);
        float stream=fract(seed.x+tick*.14);
        if(packet>.5){
          target=track+vec2((stream-.5)*spacing*3.,0.);
          end=vec3(0.,cos(phase*3.)*spacing*.034*b,sin(phase*3.)*spacing*.029);
          hot=pow(.5+.5*cos(stream*36.-tick*5.),12.);
        }
        float offset=(seed.x-.5)*screen.x;
        vec3 drift=vec3(offset,sin(seed.x*8.+4.*progress)*.13*screen.y+cos(phase)*screen.y*.058,sin(phase)*screen.y*.22);
        vec3 pos=mix(mix(point,end,progress),drift,shift);
        float lens=max(360.,screen.x*.78);
        float perspective=lens/max(60.,lens-pos.z);
        world=mix(origin,target,progress)+pos.xy*perspective;
        size=perspective*(1.12+1.02*bright+2.55*spark+progress*.61);
        visible=mix(.083+.38*spark,.57+.55*hot,progress)+.28*shift;
        if(seed.z<.08)visible+=.22;
        // Follow each dot from the sphere into the letters and out to the pipeline.
        if(signature>-.14 && signature<1.1){
          float tide=smoothstep(-.14,.18,signature)*(1.-smoothstep(.79,1.1,signature));
          float start=.015+glyph.w*.224;
          float endAt=.62+glyph.w*.098;
          float bind=smoothstep(start,start+.164,signature)*(1.-smoothstep(endAt,endAt+.224,signature));
          float bend=4.*bind*(1.-bind);
          float phi=phase*3.+signature*7.;
          vec2 wave=screen*vec2(seed.x,.53+.081*sin(7.*seed.x+tick*.52+seed.z)+.098*b);
          world=mix(world,wave,tide);
          vec2 letter=screen*vec2(.5,.526)+glyph.xy*nameWidth;
          letter+=vec2(cos(phi),sin(phi))*(.3+smoothstep(.958,1.,seed.z)*2.3);
          world=mix(world,letter,bind)+bend*vec2(cos(phi),sin(phi))*screen.y*.075;
          float diameter=clamp(nameWidth/1160.,.62,1.55);
          size=mix(size,(1.48+bright*1.47)*diameter,bind);
          vec3 tone=mix(vec3(.73,.87,1.),vec3(.13,.49,1.),glyph.z);
          color=mix(color,mix(tone,vec3(.75,.92,1.),step(.92,seed.y)),bind);
          visible=mix(visible,1.46+.45*sin(phase*4.+glyph.w*12.),bind);
        }
      }
      if(flow>0.){
        // Two bands of optic fibres. A moving crest of light runs down each band.
        float side=step(.5,seed.w);
        float lane=floor(seed.y*23.)/22.-.5;
        float x=fract(seed.x+tick*.026+lane*.006*tick);
        float ph=x*6.28318+tick*.45+lane*1.6+side*2.1+travel*.0014;
        float scatter=(seed.z-.5)*(.011+step(.87,depth)*.15);
        float y=mix(.208,.879,side)+.083*sin(ph)+.059*sin(ph*1.56+lane*1.5)+lane*.12+scatter;
        vec2 dest=screen*vec2(x,y)+mouse*vec2(22.,28.)*(1.+lane);
        float pulse=pow(.5+.5*cos(x*13.-tick*1.4+lane*1.1),8.);
        float dim=mix(.11,.43,smoothstep(.10,.9,abs(x*2.-1.)));
        float intensity=(dim+.32*pulse)*mix(.39,1.,smoothstep(.05,.45,abs(x-.23)));
        float width=1.45+bright*.93+pulse*.72;
        // Most strands fold into a curved shield. A few keep drifting behind it.
        if(gather>0.){
          float g=gather*step(.22,seed.w);
          vec3 body=crest.xyz;
          body.xz=spin(.42*sin(tick*.53)+mouse.x*.5)*body.xz;
          body.yz=spin(-.08+.12*sin(tick*.65)+mouse.y*.2)*body.yz;
          float k=3.9/(3.9-body.z);
          vec2 goal=shieldCenter+body.xy*shieldSize*k;
          goal.y+=sin(.87*tick)*shieldSize*.033;
          dest=mix(dest,goal,g);
          float scan=pow(.5+.5*cos(5.*body.y-2.*tick),9.);
          intensity=mix(intensity*(1.-.68*gather),crest.w*(.68+.39*scan),g);
          width=mix(width,(1.06+bright+.42*scan)*k,g);
          color=mix(color,vec3(.62,.84,1.),g*step(1.45,crest.w));
        }
        // The same strands circle the contact details in a shallow tilted ellipse.
        if(halo>0.){
          float ang=6.28318*(x+.018*tick);
          float rad=1.+lane*.165+scatter+.056*sin(ang*4.+lane*3.+tick*.65);
          vec2 ring=contactCenter+radii*vec2(cos(ang),sin(ang)+.19*cos(ang+mouse.y))*rad;
          float link=pow(.5+.5*cos(3.*ang-tick*1.95),14.);
          dest=mix(dest,ring,halo);
          width=mix(width,1.35+bright+.66*link,halo);
          intensity=mix(intensity,.29+.5*link+.08*cos(ang*6.+tick),halo);
        }
        world=mix(world,dest,flow);
        size=mix(size,width,flow);
        visible=mix(visible,intensity,flow);
      }
      vec2 coord=world/screen*2.-1.;
      gl_Position=vec4(coord.x,-coord.y,0.,1.);
      gl_PointSize=clamp(dpi*size,1.,dpi*8.);
      float light=(.3+.7*bright)*(.78+.22*sin(phase*6.));
      ink=vec4(color,light*visible);
    }`;
  const fragment=`
    precision mediump float;
    varying vec4 ink;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;
      float weight=max(0.,1.-dot(q,q));
      gl_FragColor=vec4(ink.rgb,ink.a*weight*weight);
    }`;
  let gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false});
  let s=532005;
  const random=()=> (s=Math.imul(1664525,s)+1013904223>>>0)/4294967296;
  const seeds=Float32Array.from({length:40000*4},random);
  // Store shield coordinates once. Both renderers use the same contour and check mark.
  const crests=new Float32Array(seeds.length);
  for(let i=0;i<seeds.length;i+=4){
    let u=seeds[i], v=seeds[i+1], z=seeds[i+2], x, y, light;
    const side=v>.5 ? 1 : -1;
    const ridge=Math.abs(2*v-1);
    if(z<.17){
      // A double stroke across the front of the shield.
      if(u<.385){x=-.393+u*.765;y=-.007+u*.734}
      else {x=-.099+(u-.385)*.852;y=.275-(u-.385)*.919}
      crests.set([x+(ridge-.5)*.068,y+(random()-.5)*.076,.329+z*.119,1.67],i);
      continue;
    }
    if(u<.31){
      let p=u/.31;
      x=.84*p;y=-1+.34*p*(2-p);
    }else if(u<.53){
      let p=(u-.31)/.22;
      x=.84-.02*p*p;y=-.66+.65*p;
    }else{
      let p=(u-.53)/.47,q=1-p;
      x=.82*q*q*q+2.4*p*q*q+1.02*q*p*p;
      y=-.01*q*q*q+1.38*p*q*q+2.55*q*p*p+p*p*p;
    }
    let scale,depth;
    if(z<.42){
      scale=(z<.32?1:.94)+.012*(ridge-.5);depth=.03;light=z<.32?1.35:.94;
    }else if(z<.54){
      scale=1;depth=-.2*ridge;light=.47;
    }else{
      scale=.12+Math.round(ridge*39)/48;
      depth=.03+.23*(1-scale*scale);light=.41;
    }
    const grain=(random()-.5)*.008;
    crests.set([side*x*scale+grain,y*scale+grain,depth+grain,light],i);
  }
  // Rasterize only when the typefaces load or the layout switches between one and two lines.
  // Each seed receives a fixed destination, ink choice and writing order.
  const glyphs=new Float32Array(seeds.length);
  const narrow=matchMedia('(max-width:759px)');
  let syncGlyph=()=>{};
  function shapeName(){
    const sheet=document.createElement('canvas');
    sheet.width=2200;sheet.height=570;
    const pen=sheet.getContext('2d',{willReadFrequently:true});
    const words=['Mohammed','Musaib'];
    function style(n){
      pen.font=n?'italic 216px Display, Georgia, serif':'700 186px Inter, Arial, sans-serif';
      pen.letterSpacing=n?'-8px':'-9px';
    }
    const widths=words.map((word,n)=>{style(n);return pen.measureText(word).width});
    const stacked=narrow.matches;
    let split=50+widths[0]+32;
    for(let n=0;n<2;n++){
      style(n);
      const px=stacked ? 1100-widths[n]/2 : n?split+32:50;
      const py=stacked&&n?462:240;
      pen.fillStyle=pen.strokeStyle=n?'#00f':'#f00';
      if(n){pen.lineWidth=3.6;pen.strokeText(words[n],px,py)}
      pen.fillText(words[n],px,py);
    }
    const pixels=pen.getImageData(0,0,sheet.width,sheet.height).data;
    const cloud=[];
    let left=sheet.width,right=0,top=sheet.height,bottom=0;
    const lo=[left,left],hi=[0,0];
    for(let y=0;y<sheet.height;y++)for(let x=0;x<sheet.width;x++){
      const index=4*(y*sheet.width+x);
      if(pixels[index+3]<96)continue;
      cloud.push(index);
      const n=pixels[index+2]?1:0;
      lo[n]=Math.min(lo[n],x);hi[n]=Math.max(hi[n],x);
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    if(!cloud.length)return;
    const width=right-left,mid=(right+left)/2,baseline=(top+bottom)/2;
    for(let i=0;i<glyphs.length/4;i++){
      const idx=cloud[Math.floor(((i*.61803398875)%1)*cloud.length)];
      const x=(idx/4)%sheet.width,y=Math.floor(idx/(4*sheet.width)),n=pixels[idx+2]?1:0;
      const part=(x-lo[n])/(hi[n]-lo[n]);
      glyphs[4*i]=(x-mid)/width;glyphs[4*i+1]=(y-baseline)/width;
      glyphs[4*i+2]=n;
      glyphs[4*i+3]=(n?.615+.385*part:.585*part);
    }
    syncGlyph();
    window.dispatchEvent(new Event('resize'));
  }
  Promise.allSettled([document.fonts.load('700 186px Inter'),document.fonts.load('italic 216px Display')]).then(shapeName);
  narrow.addEventListener('change',shapeName);
  function init(){
    const p=gl.createProgram();
    for (let [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      let shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(p,shader);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    for(const [name,points] of [['seed',seeds],['crest',crests],['glyph',glyphs]]){
      const id=gl.getAttribLocation(p,name);
      const buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      if(name==='glyph')syncGlyph=()=>{
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,glyphs);
      };
      gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
      gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,4,gl.FLOAT,false,0,0);
    }
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE);
    const uni=Object.fromEntries('screen orb track mouse radius spacing tick progress dpi selectedStage travel flow gather halo shieldSize shieldCenter contactCenter radii signature nameWidth'.split(' ').map(k=>[k,gl.getUniformLocation(p,k)]));
    return function draw(d){
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for(const [k,v] of Object.entries(d)){
        if(Array.isArray(v))gl.uniform2f(uni[k],...v);else gl.uniform1f(uni[k],v);
      }
      gl.drawArrays(gl.POINTS,0,d.screen[0]<700?15500:40000);
    };
  }
  if(gl)try{
    let draw=init();
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>{draw=init();window.dispatchEvent(new Event('resize'))});
    return d=>draw(d);
  }catch(e){
    const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;
  }
  // The low-power renderer keeps perspective, network activity and selectable stages.
  const ctx=canvas.getContext('2d');
  const frac=n=>n-Math.floor(n), {sin,cos}=Math;
  function glow(x,y,r,alpha){
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,'#61abff');gradient.addColorStop(.24,'#1256ed');gradient.addColorStop(1,'#1443ed00');
    ctx.globalAlpha=alpha;ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  return ({screen:[w,h],orb:[ox,oy],track:[tx,ty],dpi,radius,spacing,tick,progress:t,selectedStage,signature,nameWidth,
            mouse:[mx,my],flow,travel,gather,halo,shieldCenter:[sx,sy],shieldSize,contactCenter:[cx,cy],radii:[rx,ry]})=>{
    ctx.setTransform(dpi,0,0,dpi,0,0);ctx.clearRect(0,0,w,h);
    const sh=4*t*(1-t);
    const yaw=.42*sin(tick*.53)+mx*.5, pitch=-.08+.12*sin(tick*.65)+my*.2;
    const zoom=3.9, sway=sin(.87*tick)*shieldSize*.033;
    const tide=smooth(-.14,.18,signature)*(1-smooth(.79,1.1,signature));
    const baseCount=w<700?4200:6800;
    const count=baseCount+Math.floor(tide*(w<700?3400:9000));
    const diameter=Math.max(.76,Math.min(1.62,nameWidth/1150));
    ctx.globalCompositeOperation='lighter';
    if(gather>.01)glow(sx,sy,shieldSize*1.19,.22*gather);
    for(let i=0;i<count;i++){
      const a=seeds[i*4],b=seeds[i*4+1],r=seeds[i*4+2],d=seeds[i*4+3],j=i%4;
      let x=0,y=0,size=0,alpha=0,white=r>.7,letterInk=null;
      if(i%7===0){
        const q=r*r;
        x=w*frac(a+tick*.006*q+.018*sin(.29*tick+6*r)+mx*.041*q);
        y=h*frac(b+tick*.003-travel*(.000033+.00012*q)+.018*cos(.27*tick+6*a)+my*.041*q);
        size=.8+q*1.42;
        alpha=(.22+.43*r)*(.69+.31*sin(tick*.8+a*25));
        white=b>.83;
      }else{
        if(flow<1){
          const angle=a*6.283+tick*.22,lat=2*b-1;
          const rad=radius*Math.sqrt(1-lat*lat)*(i%11?1:3);
          const lens=4/(4-sin(angle)*rad/radius);
          x=cos(angle)*rad*lens+ox;y=lat*radius*lens+oy;
          let X=(a-.5),Y=(b>.5?.5:-.5),Z=(r>.5?.5:-.5);
          if(i%3===1)[X,Y]=[Y,X];if(i%3===2)[X,Z]=[Z,X];
          const c=cos(tick*.25+.6+j*.3),sn=sin(tick*.25+.6+j*.3);
          let ex=tx+spacing*(j-1.5+.43*(X*c-Z*sn)),ey=ty+spacing*(.36*Y+.2*(X*sn+Z*c));
          if(i%5===0){ex=tx+((a+tick*.16)%1-.5)*3*spacing;ey=ty+.056*spacing*(r-.5)}
          x+=(ex-x)*t;y+=(ey-y)*t;
          x+=(w*a-x)*sh;y+=sh*(sin(a*7+4*t)+.4*b)*h*.13;
          alpha=(.24+.71*r)*(.19+.47*sh+t*(selectedStage===j?1.14:.61));
          size=1.35+t*(selectedStage===j?.78:.33);
          if(tide>0){
            const idx=i*4,order=glyphs[idx+3];
            const start=.015+order*.224,end=.62+order*.098;
            const bind=smooth(start,start+.164,signature)*(1-smooth(end,end+.224,signature));
            const bend=4*bind*(1-bind),phi=tick*.84+r*18.85+signature*7;
            x+=(w*a-x)*tide;
            y+=(h*(.53+.081*sin(7*a+tick*.52+r)+.098*(2*b-1))-y)*tide;
            const jitter=bend*h*.075+bind*(.3+smooth(.958,1,r)*2.3);
            x+=(w*.5+glyphs[idx]*nameWidth-x)*bind+cos(phi)*jitter;
            y+=(h*.526+glyphs[idx+1]*nameWidth-y)*bind+sin(phi)*jitter;
            size+=((1.16+r*1.07)*diameter-size)*bind;
            alpha+=(.58+.29*sin(phi*1.6+order*12)+.13*b-alpha)*bind;
            if(bind>.55)letterInk=glyphs[idx+2]?(b>.93?'#b2dfff':'#408cff'):(b>.17?'#dfecff':'#72aaff');
          }
        }
        if(flow>0){
          const lane=Math.floor(b*23)/22-.5;
          const side=d>.5?1:0;
          const along=frac(a+tick*(.026+lane*.006));
          const phase=along*6.28318+tick*.45+lane*1.6+side*2.1+travel*.0014;
          const scatter=(r-.5)*(i%9?.011:.16);
          const pulse=(.5+.5*cos(along*13-tick*1.4+lane*1.1))**8;
          let X=w*along+mx*22*(1+lane);
          let Y=h*((side?.879:.208)+.083*sin(phase)+.059*sin(phase*1.56+lane*1.5)+lane*.12+scatter)+my*28*(1+lane);
          let brightness=(.19+.36*Math.abs(along*2-1)+.36*pulse)*(.52+.46*r);
          let width=.96+.72*r+.56*pulse;
          if(gather>0){
            const g=d<.22?0:gather,idx=i*4;
            const px=crests[idx],py=crests[idx+1],pz=crests[idx+2];
            const u=px*cos(yaw)-pz*sin(yaw),v=pz*cos(yaw)+px*sin(yaw);
            const z=py*sin(pitch)+v*cos(pitch),k=zoom/(zoom-z);
            const scan=(.5+.5*cos(5*py-2*tick))**9;
            X+=(sx+u*shieldSize*k-X)*g;
            Y+=(sy+(py*cos(pitch)-v*sin(pitch))*shieldSize*k+sway-Y)*g;
            brightness*=1-.69*gather;
            brightness+=(crests[idx+3]*(.48+.33*scan)-brightness)*g;
            width+=((1.04+.85*r+.42*scan)*k-width)*g;
            if(g>.6)white=crests[idx+3]>1.5||b>.83;
          }
          if(halo>0){
            const ang=6.28318*(along+.018*tick);
            const rad=1+lane*.165+scatter+.056*sin(ang*4+lane*3+tick*.65);
            const hot=(.5+.5*cos(3*ang-tick*1.95))**14;
            X+=(cx+rx*cos(ang)*rad-X)*halo;
            Y+=(cy+ry*(sin(ang)+.19*cos(ang+my))*rad-Y)*halo;
            brightness+=(.24+.41*hot+.06*cos(ang*6+tick)-brightness)*halo;
            width+=(1+.65*r+.58*hot-width)*halo;
          }
          x+=(X-x)*flow;y+=(Y-y)*flow;
          alpha+=(brightness-alpha)*flow;size+=(width-size)*flow;
        }
      }
      if(x<0||x>w||y<0||y>h)continue;
      ctx.fillStyle=letterInk||(white?'#afdaff':'#287bff');
      if(i>=baseCount)alpha*=tide;
      ctx.globalAlpha=Math.min(1,alpha);
      ctx.fillRect(x,y,size,size);
    }
    if(t>.01&&flow<1){
      const fade=t*t*(1-flow);
      glow(tx+(selectedStage-1.5)*spacing,ty,spacing*.44,.38*fade);
      for(let i=0;i<5;i++){
        const dx=tx+(((tick*.15+i*.2)%1)-.5)*spacing*3;
        glow(dx,ty,Math.max(8,spacing*.059),.86*fade);
        ctx.globalAlpha=fade;ctx.fillStyle='#d3f6ff';ctx.fillRect(dx-1.45,ty-1.45,2.9,2.9);
      }
    }
  };
}
