import{j as x}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DcYLqm_y.js";import{u as H,a as ie,V as te,_ as me,D as Ee,b as Ue,P as he,O as pe,W as fe,c as je,M as Ce,d as Re,C as Te,S as ve,e as We,A as ke,f as Ie,g as ne,h as Le,i as Ae,j as Be,k as Fe}from"./complex.sCOBKHOz.js";import{c as Oe}from"./client.RBBzZXdx.js";import"./cjs-helpers.CqkleIqs.js";import"./index.Bb8JjhAW.js";const Z=new te,oe=new te,Ye=new te,de=new Ue;function Ne(e,r,s){const a=Z.setFromMatrixPosition(e.matrixWorld);a.project(r);const o=s.width/2,l=s.height/2;return[a.x*o+o,-(a.y*l)+l]}function $e(e,r){const s=Z.setFromMatrixPosition(e.matrixWorld),a=oe.setFromMatrixPosition(r.matrixWorld),o=s.sub(a),l=r.getWorldDirection(Ye);return o.angleTo(l)>Math.PI/2}function ze(e,r,s,a){const o=Z.setFromMatrixPosition(e.matrixWorld),l=o.clone();l.project(r),de.set(l.x,l.y),s.setFromCamera(de,r);const h=s.intersectObjects(a,!0);if(h.length){const p=h[0].distance;return o.distanceTo(s.ray.origin)<p}return!0}function He(e,r){if(r instanceof pe)return r.zoom;if(r instanceof he){const s=Z.setFromMatrixPosition(e.matrixWorld),a=oe.setFromMatrixPosition(r.matrixWorld),o=r.fov*Math.PI/180,l=s.distanceTo(a);return 1/(2*Math.tan(o/2)*l)}else return 1}function Ve(e,r,s){if(r instanceof he||r instanceof pe){const a=Z.setFromMatrixPosition(e.matrixWorld),o=oe.setFromMatrixPosition(r.matrixWorld),l=a.distanceTo(o),h=(s[1]-s[0])/(r.far-r.near),p=s[1]-h*r.far;return Math.round(h*l+p)}}const se=e=>Math.abs(e)<1e-10?0:e;function xe(e,r,s=""){let a="matrix3d(";for(let o=0;o!==16;o++)a+=se(r[o]*e.elements[o])+(o!==15?",":")");return s+a}const Ge=(e=>r=>xe(r,e))([1,-1,1,1,1,-1,1,1,1,-1,1,1,1,-1,1,1]),Xe=(e=>(r,s)=>xe(r,e(s),"translate(-50%,-50%)"))(e=>[1/e,1/e,1/e,1,-1/e,-1/e,-1/e,-1,1/e,1/e,1/e,1,1,1,1,1]);function _e(e){return e&&typeof e=="object"&&"current"in e}const Ze=n.forwardRef(({children:e,eps:r=.001,style:s,className:a,prepend:o,center:l,fullscreen:h,portal:p,distanceFactor:g,sprite:j=!1,transform:d=!1,occlude:u,onOcclude:c,castShadow:R,receiveShadow:E,material:C,geometry:P,zIndexRange:w=[16777271,0],calculatePosition:M=Ne,as:k="div",wrapperClass:D,pointerEvents:i="auto",...t},f)=>{const{gl:I,camera:m,scene:A,size:b,raycaster:K,events:q,viewport:T}=H(),[y]=n.useState(()=>document.createElement(k)),V=n.useRef(null),S=n.useRef(null),O=n.useRef(0),Y=n.useRef([0,0]),B=n.useRef(null),W=n.useRef(null),G=p?.current||q.connected||I.domElement.parentNode,F=n.useRef(null),J=n.useRef(!1),Q=n.useMemo(()=>u&&u!=="blending"||Array.isArray(u)&&u.length&&_e(u[0]),[u]);n.useLayoutEffect(()=>{const U=I.domElement;u&&u==="blending"?(U.style.zIndex=`${Math.floor(w[0]/2)}`,U.style.position="absolute",U.style.pointerEvents="none"):(U.style.zIndex=null,U.style.position=null,U.style.pointerEvents=null)},[u]),n.useLayoutEffect(()=>{if(S.current){const U=V.current=Oe.createRoot(y);if(A.updateMatrixWorld(),d)y.style.cssText="position:absolute;top:0;left:0;pointer-events:none;overflow:hidden;";else{const v=M(S.current,m,b);y.style.cssText=`position:absolute;top:0;left:0;transform:translate3d(${v[0]}px,${v[1]}px,0);transform-origin:0 0;`}return G&&(o?G.prepend(y):G.appendChild(y)),()=>{G&&G.removeChild(y),U.unmount()}}},[G,d]),n.useLayoutEffect(()=>{D&&(y.className=D)},[D]);const ae=n.useMemo(()=>d?{position:"absolute",top:0,left:0,width:b.width,height:b.height,transformStyle:"preserve-3d",pointerEvents:"none"}:{position:"absolute",transform:l?"translate3d(-50%,-50%,0)":"none",...h&&{top:-b.height/2,left:-b.width/2,width:b.width,height:b.height},...s},[s,l,h,b,d]),ge=n.useMemo(()=>({position:"absolute",pointerEvents:i}),[i]);n.useLayoutEffect(()=>{if(J.current=!1,d){var U;(U=V.current)==null||U.render(n.createElement("div",{ref:B,style:ae},n.createElement("div",{ref:W,style:ge},n.createElement("div",{ref:f,className:a,style:s,children:e}))))}else{var v;(v=V.current)==null||v.render(n.createElement("div",{ref:f,style:ae,className:a,children:e}))}});const X=n.useRef(!0);ie(U=>{if(S.current){m.updateMatrixWorld(),S.current.updateWorldMatrix(!0,!1);const v=d?Y.current:M(S.current,m,b);if(d||Math.abs(O.current-m.zoom)>r||Math.abs(Y.current[0]-v[0])>r||Math.abs(Y.current[1]-v[1])>r){const N=$e(S.current,m);let L=!1;Q&&(Array.isArray(u)?L=u.map($=>$.current):u!=="blending"&&(L=[A]));const _=X.current;if(L){const $=ze(S.current,m,K,L);X.current=$&&!N}else X.current=!N;_!==X.current&&(c?c(!X.current):y.style.display=X.current?"block":"none");const ee=Math.floor(w[0]/2),ye=u?Q?[w[0],ee]:[ee-1,0]:w;if(y.style.zIndex=`${Ve(S.current,m,ye)}`,d){const[$,le]=[b.width/2,b.height/2],re=m.projectionMatrix.elements[5]*le,{isOrthographicCamera:ue,top:we,left:Me,bottom:be,right:Pe}=m,De=Ge(m.matrixWorldInverse),Se=ue?`scale(${re})translate(${se(-(Pe+Me)/2)}px,${se((we+be)/2)}px)`:`translateZ(${re}px)`;let z=S.current.matrixWorld;j&&(z=m.matrixWorldInverse.clone().transpose().copyPosition(z).scale(S.current.scale),z.elements[3]=z.elements[7]=z.elements[11]=0,z.elements[15]=1),y.style.width=b.width+"px",y.style.height=b.height+"px",y.style.perspective=ue?"":`${re}px`,B.current&&W.current&&(B.current.style.transform=`${Se}${De}translate(${$}px,${le}px)`,W.current.style.transform=Xe(z,1/((g||10)/400)))}else{const $=g===void 0?1:He(S.current,m)*g;y.style.transform=`translate3d(${v[0]}px,${v[1]}px,0) scale(${$})`}Y.current=v,O.current=m.zoom}}if(!Q&&F.current&&!J.current)if(d){if(B.current){const v=B.current.children[0];if(v!=null&&v.clientWidth&&v!=null&&v.clientHeight){const{isOrthographicCamera:N}=m;if(N||P)t.scale&&(Array.isArray(t.scale)?t.scale instanceof te?F.current.scale.copy(t.scale.clone().divideScalar(1)):F.current.scale.set(1/t.scale[0],1/t.scale[1],1/t.scale[2]):F.current.scale.setScalar(1/t.scale));else{const L=(g||10)/400,_=v.clientWidth*L,ee=v.clientHeight*L;F.current.scale.set(_,ee,1)}J.current=!0}}}else{const v=y.children[0];if(v!=null&&v.clientWidth&&v!=null&&v.clientHeight){const N=1/T.factor,L=v.clientWidth*N,_=v.clientHeight*N;F.current.scale.set(L,_,1),J.current=!0}F.current.lookAt(U.camera.position)}});const ce=n.useMemo(()=>({vertexShader:d?void 0:`
          /*
            This shader is from the THREE's SpriteMaterial.
            We need to turn the backing plane into a Sprite
            (make it always face the camera) if "transfrom"
            is false.
          */
          #include <common>

          void main() {
            vec2 center = vec2(0., 1.);
            float rotation = 0.0;

            // This is somewhat arbitrary, but it seems to work well
            // Need to figure out how to derive this dynamically if it even matters
            float size = 0.03;

            vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
            vec2 scale;
            scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
            scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );

            bool isPerspective = isPerspectiveMatrix( projectionMatrix );
            if ( isPerspective ) scale *= - mvPosition.z;

            vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale * size;
            vec2 rotatedPosition;
            rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
            rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
            mvPosition.xy += rotatedPosition;

            gl_Position = projectionMatrix * mvPosition;
          }
      `,fragmentShader:`
        void main() {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
        }
      `}),[d]);return n.createElement("group",me({},t,{ref:S}),u&&!Q&&n.createElement("mesh",{castShadow:R,receiveShadow:E,ref:F},P||n.createElement("planeGeometry",null),C||n.createElement("shaderMaterial",{side:Ee,vertexShader:ce.vertexShader,fragmentShader:ce.fragmentShader})))}),Ke={uniforms:{tDiffuse:{value:null},h:{value:1/512}},vertexShader:`
      varying vec2 vUv;

      void main() {

        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

      }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float h;

    varying vec2 vUv;

    void main() {

    	vec4 sum = vec4( 0.0 );

    	sum += texture2D( tDiffuse, vec2( vUv.x - 4.0 * h, vUv.y ) ) * 0.051;
    	sum += texture2D( tDiffuse, vec2( vUv.x - 3.0 * h, vUv.y ) ) * 0.0918;
    	sum += texture2D( tDiffuse, vec2( vUv.x - 2.0 * h, vUv.y ) ) * 0.12245;
    	sum += texture2D( tDiffuse, vec2( vUv.x - 1.0 * h, vUv.y ) ) * 0.1531;
    	sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y ) ) * 0.1633;
    	sum += texture2D( tDiffuse, vec2( vUv.x + 1.0 * h, vUv.y ) ) * 0.1531;
    	sum += texture2D( tDiffuse, vec2( vUv.x + 2.0 * h, vUv.y ) ) * 0.12245;
    	sum += texture2D( tDiffuse, vec2( vUv.x + 3.0 * h, vUv.y ) ) * 0.0918;
    	sum += texture2D( tDiffuse, vec2( vUv.x + 4.0 * h, vUv.y ) ) * 0.051;

    	gl_FragColor = sum;

    }
  `},qe={uniforms:{tDiffuse:{value:null},v:{value:1/512}},vertexShader:`
    varying vec2 vUv;

    void main() {

      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

    }
  `,fragmentShader:`

  uniform sampler2D tDiffuse;
  uniform float v;

  varying vec2 vUv;

  void main() {

    vec4 sum = vec4( 0.0 );

    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 4.0 * v ) ) * 0.051;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 3.0 * v ) ) * 0.0918;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 2.0 * v ) ) * 0.12245;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 1.0 * v ) ) * 0.1531;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y ) ) * 0.1633;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 1.0 * v ) ) * 0.1531;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 2.0 * v ) ) * 0.12245;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 3.0 * v ) ) * 0.0918;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 4.0 * v ) ) * 0.051;

    gl_FragColor = sum;

  }
  `},Je=n.forwardRef(({scale:e=10,frames:r=1/0,opacity:s=1,width:a=1,height:o=1,blur:l=1,near:h=0,far:p=10,resolution:g=512,smooth:j=!0,color:d="#000000",depthWrite:u=!1,renderOrder:c,...R},E)=>{const C=n.useRef(null),P=H(T=>T.scene),w=H(T=>T.gl),M=n.useRef(null);a=a*(Array.isArray(e)?e[0]:e||1),o=o*(Array.isArray(e)?e[1]:e||1);const[k,D,i,t,f,I,m]=n.useMemo(()=>{const T=new fe(g,g),y=new fe(g,g);y.texture.generateMipmaps=T.texture.generateMipmaps=!1;const V=new je(a,o).rotateX(Math.PI/2),S=new Ce(V),O=new Re;O.depthTest=O.depthWrite=!1,O.onBeforeCompile=W=>{W.uniforms={...W.uniforms,ucolor:{value:new Te(d)}},W.fragmentShader=W.fragmentShader.replace("void main() {",`uniform vec3 ucolor;
           void main() {
          `),W.fragmentShader=W.fragmentShader.replace("vec4( vec3( 1.0 - fragCoordZ ), opacity );","vec4( ucolor * fragCoordZ * 2.0, ( 1.0 - fragCoordZ ) * 1.0 );")};const Y=new ve(Ke),B=new ve(qe);return B.depthTest=Y.depthTest=!1,[T,V,O,S,Y,B,y]},[g,a,o,e,d]),A=T=>{t.visible=!0,t.material=f,f.uniforms.tDiffuse.value=k.texture,f.uniforms.h.value=T*1/256,w.setRenderTarget(m),w.render(t,M.current),t.material=I,I.uniforms.tDiffuse.value=m.texture,I.uniforms.v.value=T*1/256,w.setRenderTarget(k),w.render(t,M.current),t.visible=!1};let b=0,K,q;return ie(()=>{M.current&&(r===1/0||b<r)&&(b++,K=P.background,q=P.overrideMaterial,C.current.visible=!1,P.background=null,P.overrideMaterial=i,w.setRenderTarget(k),w.render(P,M.current),A(l),j&&A(l*.4),w.setRenderTarget(null),C.current.visible=!0,P.overrideMaterial=q,P.background=K)}),n.useImperativeHandle(E,()=>C.current,[]),n.createElement("group",me({"rotation-x":Math.PI/2},R,{ref:C}),n.createElement("mesh",{renderOrder:c,geometry:D,scale:[1,-1,1],rotation:[-Math.PI/2,0,0]},n.createElement("meshBasicMaterial",{transparent:!0,map:k.texture,opacity:s,depthWrite:u})),n.createElement("orthographicCamera",{ref:M,args:[-a/2,a/2,o/2,-o/2,h,p]}))}),Qe="#F5F3EE";function et(){const e=document.createElement("canvas");e.width=1024,e.height=384;const r=e.getContext("2d");r.fillStyle=Qe,r.fillRect(0,0,e.width,e.height);const s=(o,l,h,p,g)=>{const j=o*e.width,d=l*e.height,u=r.createRadialGradient(j,d,0,j,d,h*e.width);u.addColorStop(0,`rgba(${p},${g})`),u.addColorStop(1,`rgba(${p},0)`),r.fillStyle=u,r.fillRect(0,0,e.width,e.height)};s(.69,.3,.22,"46,127,122",.14),s(.83,.72,.19,"210,166,83",.14),s(.75,.55,.1,"166,75,44",.12),s(.2,.22,.22,"107,76,138",.08),s(.32,.85,.2,"86,116,58",.08);const a=new Be(e);return a.colorSpace=Fe,a}function tt(){const e=n.useMemo(et,[]);return n.useEffect(()=>()=>e.dispose(),[e]),x.jsx("primitive",{object:e,attach:"background"})}function rt(){return n.useRef({yaw:0,pitch:0,vYaw:0,vPitch:0,dragging:!1,lastX:0,lastY:0,lastInput:0,px:0,py:0,tx:0,ty:0})}function nt({url:e,spin:r,reduced:s,onReady:a}){const o=Le(e,!1,!1),l=n.useRef(null),h=H(d=>d.invalidate),{object:p,shell:g,peptide:j}=n.useMemo(()=>Ae(o.scene),[o]);return n.useLayoutEffect(()=>{a(),h()},[p,a,h]),ie((d,u)=>{const c=r.current,R=l.current;if(!c||!R)return;const E=Math.min(u,1/20),C=performance.now()-c.lastInput>2600;if(!c.dragging){const D=Math.exp(-E*3.2);c.vYaw*=D,c.vPitch*=D,C&&!s&&(c.vYaw+=.11*(1-D)),c.yaw+=c.vYaw*E,c.pitch+=c.vPitch*E,C&&!s&&(c.pitch+=(0-c.pitch)*(1-Math.exp(-E*1.2)))}c.pitch=ne.clamp(c.pitch,-.7,.7);const P=1-Math.exp(-E*3);c.tx+=(c.px-c.tx)*P,c.ty+=(c.py-c.ty)*P;const w=typeof window<"u"?Math.min(Math.max(window.scrollY/Math.max(window.innerHeight,1),0),1.2):0,M=s||window.innerWidth<960?0:w;if(R.rotation.set(c.pitch+c.ty*.14+M*.35,c.yaw+c.tx*.22+M*1.1,0,"YXZ"),R.position.set(0,M*.55,-M*1.4),!s){const D=performance.now()/1e3;g.opacity=.34+.18*(.5+.5*Math.sin(D*.9)),j.emissiveIntensity=.28+.16*(.5+.5*Math.sin(D*1.7))}(Math.abs(c.vYaw)>5e-4||Math.abs(c.vPitch)>5e-4||c.dragging)&&(!C||c.dragging)&&h()}),x.jsx("group",{ref:l,children:x.jsx("primitive",{object:p})})}function st({host:e}){return x.jsx(Ze,{portal:{current:e},zIndexRange:[4,0],wrapperClass:"pin-wrap",style:{pointerEvents:"none"},children:x.jsxs("div",{className:"protein-pins",children:[x.jsx("span",{className:"pin pin-left",children:"KEAP1 β-propeller"}),x.jsx("span",{className:"pin",children:"NRF2 DLGex motif"})]})})}function it({framing:e}){const r=H(o=>o.camera),s=H(o=>o.size),a=H(o=>o.invalidate);return n.useLayoutEffect(()=>{if(e.offset){const o=s.width*.755;r.setViewOffset(s.width,s.height,-(o-s.width/2),0,s.width,s.height),r.position.z=Math.max(6,9.2*s.height/s.width)}else r.clearViewOffset(),r.position.z=5.55;r.updateProjectionMatrix(),a()},[r,s.width,s.height,e.offset,a]),null}function ot(){try{const r=document.createElement("canvas").getContext("webgl2");return r?.getExtension("WEBGL_lose_context")?.loseContext(),!!r}catch{return!1}}function dt({modelUrl:e="/models/hero.glb"}){const r=n.useRef(null),s=rt(),[a,o]=n.useState(null),[l,h]=n.useState(!0),[p,g]=n.useState(!1),[j,d]=n.useState(!1),[u,c]=n.useState(!0),R=n.useRef(null);n.useEffect(()=>{o(ot());const i=matchMedia("(prefers-reduced-motion: reduce)"),t=matchMedia("(min-width: 960px)"),f=()=>{d(i.matches),c(t.matches)};return f(),i.addEventListener("change",f),t.addEventListener("change",f),()=>{i.removeEventListener("change",f),t.removeEventListener("change",f)}},[]),n.useEffect(()=>{const i=r.current;if(!i)return;const t=new IntersectionObserver(([f])=>h(f.isIntersecting),{rootMargin:"80px"});return t.observe(i),()=>t.disconnect()},[]),n.useEffect(()=>{const i=t=>{const f=s.current;f.px=t.clientX/window.innerWidth*2-1,f.py=t.clientY/window.innerHeight*2-1};return window.addEventListener("pointermove",i,{passive:!0}),()=>window.removeEventListener("pointermove",i)},[s]),n.useEffect(()=>{if(!l||j||!p)return;const i=()=>{document.hidden||R.current?.()},t=window.setInterval(i,1e3/24);return window.addEventListener("scroll",i,{passive:!0}),()=>{clearInterval(t),window.removeEventListener("scroll",i)}},[l,j,p]);const E=()=>R.current?.(),C=n.useCallback(()=>g(!0),[]),P=i=>{if(i.button!==0)return;const t=s.current;t.dragging=!0,t.lastX=i.clientX,t.lastY=i.clientY,t.vYaw=0,t.vPitch=0,t.lastInput=performance.now(),i.currentTarget.setPointerCapture(i.pointerId)},w=i=>{const t=s.current;if(!t.dragging)return;const f=performance.now(),I=Math.max((f-t.lastInput)/1e3,1/240),m=(i.clientX-t.lastX)*.0075,A=(i.clientY-t.lastY)*.0075;t.yaw+=m,t.pitch+=A,t.vYaw=ne.lerp(t.vYaw,m/I,.5),t.vPitch=ne.lerp(t.vPitch,A/I,.5),t.lastX=i.clientX,t.lastY=i.clientY,t.lastInput=f,E()},M=i=>{const t=s.current;t.dragging=!1,t.lastInput=performance.now(),i.currentTarget.hasPointerCapture(i.pointerId)&&i.currentTarget.releasePointerCapture(i.pointerId),E()},k=i=>{const t=s.current,f=1.6;if(i.key==="ArrowLeft")t.vYaw-=f;else if(i.key==="ArrowRight")t.vYaw+=f;else if(i.key==="ArrowUp")t.vPitch-=f;else if(i.key==="ArrowDown")t.vPitch+=f;else return;i.preventDefault(),t.lastInput=performance.now(),E()};if(a===!1)return x.jsx("div",{ref:r,className:"hero-fallback",children:x.jsxs("p",{className:"kicker",children:["The 3D view needs WebGL. Open the KEAP1–NRF2 structure on"," ",x.jsx("a",{className:"text-link",href:"https://www.rcsb.org/structure/3WN7",target:"_blank",rel:"noopener",children:"RCSB PDB 3WN7"}),"."]})});const D=l?"demand":"never";return x.jsx("div",{ref:r,className:"hero-canvas","data-ready":p?"true":"false",role:"img",tabIndex:0,"aria-label":"Rotatable 3D model of the mouse Keap1 Kelch domain bound to the Nrf2 DLGex peptide, PDB 3WN7. Drag, or use the arrow keys, to turn it.",onPointerDown:P,onPointerMove:w,onPointerUp:M,onPointerCancel:M,onKeyDown:k,children:a&&x.jsxs(We,{frameloop:D,dpr:[1,1.25],camera:{fov:30,position:[0,0,6],near:.1,far:50},gl:{antialias:!0,powerPreference:"high-performance",toneMapping:ke,toneMappingExposure:1},onCreated:({invalidate:i})=>{R.current=i},children:[x.jsx(tt,{}),x.jsx(it,{framing:{offset:u}}),x.jsx(Ie,{}),u&&p&&r.current&&x.jsx(st,{host:r.current}),x.jsxs(n.Suspense,{fallback:null,children:[x.jsx(nt,{url:e,spin:s,reduced:j,onReady:C}),x.jsx(Je,{ref:i=>{const t=i?.children[0];t&&!t.material.alphaTest&&(t.material.alphaTest=.002,t.material.needsUpdate=!0)},position:[0,-1.3,0],opacity:.28,scale:4,blur:2.6,far:3.2,resolution:256,color:"#3b342c",frames:1})]})]})})}export{dt as default};
