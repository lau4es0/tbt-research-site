import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DcYLqm_y.js";import{u as H,a as ae,V as ne,_ as pe,D as Ce,b as Fe,P as xe,O as ge,W as de,c as Ue,M as Te,d as ke,C as Ie,S as me,e as We,A as Ae,f as ie,E as Le,L as _,g as Be,h as Ne,i as Oe,N as Ye,j as ze,k as $e,B as He,l as Ve,m as Ge,n as Xe}from"./complex.Dodu7g3Y.js";import{c as _e}from"./client.RBBzZXdx.js";import"./cjs-helpers.CqkleIqs.js";import"./index.Bb8JjhAW.js";const K=new ne,ce=new ne,Ze=new ne,he=new Fe;function Ke(e,r,s){const l=K.setFromMatrixPosition(e.matrixWorld);l.project(r);const o=s.width/2,u=s.height/2;return[l.x*o+o,-(l.y*u)+u]}function qe(e,r){const s=K.setFromMatrixPosition(e.matrixWorld),l=ce.setFromMatrixPosition(r.matrixWorld),o=s.sub(l),u=r.getWorldDirection(Ze);return o.angleTo(u)>Math.PI/2}function Je(e,r,s,l){const o=K.setFromMatrixPosition(e.matrixWorld),u=o.clone();u.project(r),he.set(u.x,u.y),s.setFromCamera(he,r);const h=s.intersectObjects(l,!0);if(h.length){const y=h[0].distance;return o.distanceTo(s.ray.origin)<y}return!0}function Qe(e,r){if(r instanceof ge)return r.zoom;if(r instanceof xe){const s=K.setFromMatrixPosition(e.matrixWorld),l=ce.setFromMatrixPosition(r.matrixWorld),o=r.fov*Math.PI/180,u=s.distanceTo(l);return 1/(2*Math.tan(o/2)*u)}else return 1}function et(e,r,s){if(r instanceof xe||r instanceof ge){const l=K.setFromMatrixPosition(e.matrixWorld),o=ce.setFromMatrixPosition(r.matrixWorld),u=l.distanceTo(o),h=(s[1]-s[0])/(r.far-r.near),y=s[1]-h*r.far;return Math.round(h*u+y)}}const oe=e=>Math.abs(e)<1e-10?0:e;function ye(e,r,s=""){let l="matrix3d(";for(let o=0;o!==16;o++)l+=oe(r[o]*e.elements[o])+(o!==15?",":")");return s+l}const tt=(e=>r=>ye(r,e))([1,-1,1,1,1,-1,1,1,1,-1,1,1,1,-1,1,1]),nt=(e=>(r,s)=>ye(r,e(s),"translate(-50%,-50%)"))(e=>[1/e,1/e,1/e,1,-1/e,-1/e,-1/e,-1,1/e,1/e,1/e,1,1,1,1,1]);function rt(e){return e&&typeof e=="object"&&"current"in e}const se=n.forwardRef(({children:e,eps:r=.001,style:s,className:l,prepend:o,center:u,fullscreen:h,portal:y,distanceFactor:p,sprite:j=!1,transform:d=!1,occlude:i,onOcclude:F,castShadow:D,receiveShadow:U,material:R,geometry:M,zIndexRange:x=[16777271,0],calculatePosition:E=Ke,as:b="div",wrapperClass:B,pointerEvents:c="auto",...t},f)=>{const{gl:k,camera:m,scene:W,size:w,raycaster:q,events:J,viewport:C}=H(),[g]=n.useState(()=>document.createElement(b)),V=n.useRef(null),P=n.useRef(null),N=n.useRef(0),O=n.useRef([0,0]),A=n.useRef(null),T=n.useRef(null),G=y?.current||J.connected||k.domElement.parentNode,L=n.useRef(null),Q=n.useRef(!1),ee=n.useMemo(()=>i&&i!=="blending"||Array.isArray(i)&&i.length&&rt(i[0]),[i]);n.useLayoutEffect(()=>{const S=k.domElement;i&&i==="blending"?(S.style.zIndex=`${Math.floor(x[0]/2)}`,S.style.position="absolute",S.style.pointerEvents="none"):(S.style.zIndex=null,S.style.position=null,S.style.pointerEvents=null)},[i]),n.useLayoutEffect(()=>{if(P.current){const S=V.current=_e.createRoot(g);if(W.updateMatrixWorld(),d)g.style.cssText="position:absolute;top:0;left:0;pointer-events:none;overflow:hidden;";else{const v=E(P.current,m,w);g.style.cssText=`position:absolute;top:0;left:0;transform:translate3d(${v[0]}px,${v[1]}px,0);transform-origin:0 0;`}return G&&(o?G.prepend(g):G.appendChild(g)),()=>{G&&G.removeChild(g),S.unmount()}}},[G,d]),n.useLayoutEffect(()=>{B&&(g.className=B)},[B]);const le=n.useMemo(()=>d?{position:"absolute",top:0,left:0,width:w.width,height:w.height,transformStyle:"preserve-3d",pointerEvents:"none"}:{position:"absolute",transform:u?"translate3d(-50%,-50%,0)":"none",...h&&{top:-w.height/2,left:-w.width/2,width:w.width,height:w.height},...s},[s,u,h,w,d]),Me=n.useMemo(()=>({position:"absolute",pointerEvents:c}),[c]);n.useLayoutEffect(()=>{if(Q.current=!1,d){var S;(S=V.current)==null||S.render(n.createElement("div",{ref:A,style:le},n.createElement("div",{ref:T,style:Me},n.createElement("div",{ref:f,className:l,style:s,children:e}))))}else{var v;(v=V.current)==null||v.render(n.createElement("div",{ref:f,style:le,className:l,children:e}))}});const X=n.useRef(!0);ae(S=>{if(P.current){m.updateMatrixWorld(),P.current.updateWorldMatrix(!0,!1);const v=d?O.current:E(P.current,m,w);if(d||Math.abs(N.current-m.zoom)>r||Math.abs(O.current[0]-v[0])>r||Math.abs(O.current[1]-v[1])>r){const Y=qe(P.current,m);let I=!1;ee&&(Array.isArray(i)?I=i.map(z=>z.current):i!=="blending"&&(I=[W]));const Z=X.current;if(I){const z=Je(P.current,m,q,I);X.current=z&&!Y}else X.current=!Y;Z!==X.current&&(F?F(!X.current):g.style.display=X.current?"block":"none");const te=Math.floor(x[0]/2),be=i?ee?[x[0],te]:[te-1,0]:x;if(g.style.zIndex=`${et(P.current,m,be)}`,d){const[z,fe]=[w.width/2,w.height/2],re=m.projectionMatrix.elements[5]*fe,{isOrthographicCamera:ve,top:Pe,left:je,bottom:De,right:Ee}=m,Se=tt(m.matrixWorldInverse),Re=ve?`scale(${re})translate(${oe(-(Ee+je)/2)}px,${oe((Pe+De)/2)}px)`:`translateZ(${re}px)`;let $=P.current.matrixWorld;j&&($=m.matrixWorldInverse.clone().transpose().copyPosition($).scale(P.current.scale),$.elements[3]=$.elements[7]=$.elements[11]=0,$.elements[15]=1),g.style.width=w.width+"px",g.style.height=w.height+"px",g.style.perspective=ve?"":`${re}px`,A.current&&T.current&&(A.current.style.transform=`${Re}${Se}translate(${z}px,${fe}px)`,T.current.style.transform=nt($,1/((p||10)/400)))}else{const z=p===void 0?1:Qe(P.current,m)*p;g.style.transform=`translate3d(${v[0]}px,${v[1]}px,0) scale(${z})`}O.current=v,N.current=m.zoom}}if(!ee&&L.current&&!Q.current)if(d){if(A.current){const v=A.current.children[0];if(v!=null&&v.clientWidth&&v!=null&&v.clientHeight){const{isOrthographicCamera:Y}=m;if(Y||M)t.scale&&(Array.isArray(t.scale)?t.scale instanceof ne?L.current.scale.copy(t.scale.clone().divideScalar(1)):L.current.scale.set(1/t.scale[0],1/t.scale[1],1/t.scale[2]):L.current.scale.setScalar(1/t.scale));else{const I=(p||10)/400,Z=v.clientWidth*I,te=v.clientHeight*I;L.current.scale.set(Z,te,1)}Q.current=!0}}}else{const v=g.children[0];if(v!=null&&v.clientWidth&&v!=null&&v.clientHeight){const Y=1/C.factor,I=v.clientWidth*Y,Z=v.clientHeight*Y;L.current.scale.set(I,Z,1),Q.current=!0}L.current.lookAt(S.camera.position)}});const ue=n.useMemo(()=>({vertexShader:d?void 0:`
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
      `}),[d]);return n.createElement("group",pe({},t,{ref:P}),i&&!ee&&n.createElement("mesh",{castShadow:D,receiveShadow:U,ref:L},M||n.createElement("planeGeometry",null),R||n.createElement("shaderMaterial",{side:Ce,vertexShader:ue.vertexShader,fragmentShader:ue.fragmentShader})))}),st={uniforms:{tDiffuse:{value:null},h:{value:1/512}},vertexShader:`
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
  `},it={uniforms:{tDiffuse:{value:null},v:{value:1/512}},vertexShader:`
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
  `},ot=n.forwardRef(({scale:e=10,frames:r=1/0,opacity:s=1,width:l=1,height:o=1,blur:u=1,near:h=0,far:y=10,resolution:p=512,smooth:j=!0,color:d="#000000",depthWrite:i=!1,renderOrder:F,...D},U)=>{const R=n.useRef(null),M=H(C=>C.scene),x=H(C=>C.gl),E=n.useRef(null);l=l*(Array.isArray(e)?e[0]:e||1),o=o*(Array.isArray(e)?e[1]:e||1);const[b,B,c,t,f,k,m]=n.useMemo(()=>{const C=new de(p,p),g=new de(p,p);g.texture.generateMipmaps=C.texture.generateMipmaps=!1;const V=new Ue(l,o).rotateX(Math.PI/2),P=new Te(V),N=new ke;N.depthTest=N.depthWrite=!1,N.onBeforeCompile=T=>{T.uniforms={...T.uniforms,ucolor:{value:new Ie(d)}},T.fragmentShader=T.fragmentShader.replace("void main() {",`uniform vec3 ucolor;
           void main() {
          `),T.fragmentShader=T.fragmentShader.replace("vec4( vec3( 1.0 - fragCoordZ ), opacity );","vec4( ucolor * fragCoordZ * 2.0, ( 1.0 - fragCoordZ ) * 1.0 );")};const O=new me(st),A=new me(it);return A.depthTest=O.depthTest=!1,[C,V,N,P,O,A,g]},[p,l,o,e,d]),W=C=>{t.visible=!0,t.material=f,f.uniforms.tDiffuse.value=b.texture,f.uniforms.h.value=C*1/256,x.setRenderTarget(m),x.render(t,E.current),t.material=k,k.uniforms.tDiffuse.value=m.texture,k.uniforms.v.value=C*1/256,x.setRenderTarget(b),x.render(t,E.current),t.visible=!1};let w=0,q,J;return ae(()=>{E.current&&(r===1/0||w<r)&&(w++,q=M.background,J=M.overrideMaterial,R.current.visible=!1,M.background=null,M.overrideMaterial=c,x.setRenderTarget(b),x.render(M,E.current),W(u),j&&W(u*.4),x.setRenderTarget(null),R.current.visible=!0,M.overrideMaterial=J,M.background=q)}),n.useImperativeHandle(U,()=>R.current,[]),n.createElement("group",pe({"rotation-x":Math.PI/2},D,{ref:R}),n.createElement("mesh",{renderOrder:F,geometry:B,scale:[1,-1,1],rotation:[-Math.PI/2,0,0]},n.createElement("meshBasicMaterial",{transparent:!0,map:b.texture,opacity:s,depthWrite:i})),n.createElement("orthographicCamera",{ref:E,args:[-l/2,l/2,o/2,-o/2,h,y]}))}),we="#F5F3EE";function at(){const e=document.createElement("canvas");e.width=1024,e.height=384;const r=e.getContext("2d");r.fillStyle=we,r.fillRect(0,0,e.width,e.height);const s=(o,u,h,y,p)=>{const j=o*e.width,d=u*e.height,i=r.createRadialGradient(j,d,0,j,d,h*e.width);i.addColorStop(0,`rgba(${y},${p})`),i.addColorStop(1,`rgba(${y},0)`),r.fillStyle=i,r.fillRect(0,0,e.width,e.height)};s(.47,.3,.2,"46,127,122",.24),s(.6,.72,.18,"210,166,83",.26),s(.53,.55,.1,"166,75,44",.12),s(.2,.22,.22,"107,76,138",.08),s(.32,.85,.2,"86,116,58",.08);const l=new Ge(e);return l.colorSpace=Xe,l}function ct(){const e=n.useMemo(at,[]);return n.useEffect(()=>()=>e.dispose(),[e]),a.jsxs("mesh",{position:[0,0,-6],renderOrder:-1,children:[a.jsx("planeGeometry",{args:[32,12]}),a.jsx("meshBasicMaterial",{map:e,toneMapped:!1,depthWrite:!1})]})}function lt(){return n.useRef({yaw:0,pitch:0,vYaw:0,vPitch:0,dragging:!1,lastX:0,lastY:0,lastInput:0,px:0,py:0,tx:0,ty:0})}function ut({url:e,spin:r,reduced:s,onReady:l}){const o=Be(e,!1,!1),u=n.useRef(null),h=H(j=>j.invalidate),{object:y,anchors:p}=n.useMemo(()=>Ne(o.scene),[o]);return n.useLayoutEffect(()=>{l(),h()},[y,l,h]),ae((j,d)=>{const i=r.current,F=u.current;if(!i||!F)return;const D=Math.min(d,1/20),U=performance.now()-i.lastInput>2600;if(!i.dragging){const b=Math.exp(-D*3.2);i.vYaw*=b,i.vPitch*=b,U&&!s&&(i.vYaw+=(.11-i.vYaw)*(1-Math.exp(-D*.8))),i.yaw+=i.vYaw*D,i.pitch+=i.vPitch*D,U&&(i.pitch+=(0-i.pitch)*(1-Math.exp(-D*1.2)))}i.pitch=ie.clamp(i.pitch,-.7,.7);const R=1-Math.exp(-D*3);i.tx+=(i.px-i.tx)*R,i.ty+=(i.py-i.ty)*R;const M=typeof window<"u"?Math.min(Math.max(window.scrollY/Math.max(window.innerHeight,1),0),1.2):0,x=s?0:M;if(F.rotation.set(i.pitch+i.ty*.14+x*.35,i.yaw+i.tx*.22+x*1.1,0,"YXZ"),F.position.set(0,x*.55,-x*1.4),!s){const b=performance.now()/1e3;Oe.opacity=.34+.18*(.5+.5*Math.sin(b*.9)),Ye.emissiveIntensity=.28+.16*(.5+.5*Math.sin(b*1.7))}const E=Math.abs(i.vYaw)>5e-4||Math.abs(i.vPitch)>5e-4||i.dragging;s&&E&&h()}),a.jsxs("group",{ref:u,children:[a.jsx("primitive",{object:y}),a.jsx(se,{position:p.keap,zIndexRange:[20,0],wrapperClass:"pin-wrap",style:{pointerEvents:"none"},children:a.jsxs("span",{className:"pin pin-left",children:[a.jsx("span",{className:"pin-line"}),"KEAP1 β-PROPELLER"]})}),a.jsx(se,{position:p.nrf,zIndexRange:[20,0],wrapperClass:"pin-wrap",style:{pointerEvents:"none"},children:a.jsxs("span",{className:"pin",children:[a.jsx("span",{className:"pin-line"}),"NRF2 DLGex MOTIF"]})}),a.jsx(se,{position:p.iface,zIndexRange:[20,0],wrapperClass:"pin-wrap",style:{pointerEvents:"none"},children:a.jsxs("span",{className:"pin",children:[a.jsx("span",{className:"pin-line"}),"1.57 Å"]})})]})}function ft({framing:e}){const r=H(o=>o.camera),s=H(o=>o.size),l=H(o=>o.invalidate);return n.useLayoutEffect(()=>{if(e.offset){const o=s.width*.75;r.setViewOffset(s.width,s.height,-(o-s.width/2),0,s.width,s.height),r.position.z=6.1}else r.clearViewOffset(),r.position.z=5.4;r.updateProjectionMatrix(),l()},[r,s.width,s.height,e.offset,l]),null}function vt(){return a.jsxs(Le,{resolution:256,frames:1,background:!1,children:[a.jsx("color",{attach:"background",args:["#E9E6DF"]}),a.jsx(_,{form:"rect",intensity:3.2,color:"#FFFFFF",position:[-4,4.5,3],scale:[6,4,1],target:[0,0,0]}),a.jsx(_,{form:"rect",intensity:2.4,color:"#FFF6EC",position:[4.5,1,-3.5],scale:[1.2,7,1],target:[0,0,0]}),a.jsx(_,{form:"rect",intensity:.9,color:"#FFFFFF",position:[0,-2.5,5],scale:[8,1.5,1],target:[0,0,0]}),a.jsx(_,{form:"ring",intensity:1.6,color:"#FFFFFF",position:[0,6,0],scale:3,target:[0,0,0]}),a.jsx(_,{form:"rect",intensity:1,color:"#181818",position:[5,-1,2],scale:[3,6,1],target:[0,0,0]}),a.jsx(_,{form:"rect",intensity:1,color:"#181818",position:[-5.5,-1.5,-1],scale:[3,5,1],target:[0,0,0]})]})}function dt(){return a.jsxs(ze,{multisampling:4,enableNormalPass:!1,children:[a.jsx($e,{aoRadius:.6,intensity:1.8,distanceFalloff:1,quality:"medium",color:"#2a2622"}),a.jsx(He,{luminanceThreshold:.92,luminanceSmoothing:.08,intensity:.12,mipmapBlur:!0}),a.jsx(Ve,{})]})}function mt(){try{const e=document.createElement("canvas");return!!(e.getContext("webgl2")||e.getContext("webgl"))}catch{return!1}}function Mt({modelUrl:e="/models/hero.glb"}){const r=n.useRef(null),s=lt(),[l,o]=n.useState(null),[u,h]=n.useState(!0),[y,p]=n.useState(!1),[j,d]=n.useState(!1),[i,F]=n.useState(!0),D=n.useRef(null);n.useEffect(()=>{o(mt());const c=matchMedia("(prefers-reduced-motion: reduce)"),t=matchMedia("(min-width: 960px)"),f=()=>{d(c.matches),F(t.matches)};return f(),c.addEventListener("change",f),t.addEventListener("change",f),()=>{c.removeEventListener("change",f),t.removeEventListener("change",f)}},[]),n.useEffect(()=>{const c=r.current;if(!c)return;const t=new IntersectionObserver(([f])=>h(f.isIntersecting),{rootMargin:"80px"});return t.observe(c),()=>t.disconnect()},[]),n.useEffect(()=>{const c=t=>{const f=s.current;f.px=t.clientX/window.innerWidth*2-1,f.py=t.clientY/window.innerHeight*2-1};return window.addEventListener("pointermove",c,{passive:!0}),()=>window.removeEventListener("pointermove",c)},[s]);const U=()=>D.current?.(),R=n.useCallback(()=>p(!0),[]),M=c=>{if(c.button!==0)return;const t=s.current;t.dragging=!0,t.lastX=c.clientX,t.lastY=c.clientY,t.vYaw=0,t.vPitch=0,t.lastInput=performance.now(),c.currentTarget.setPointerCapture(c.pointerId)},x=c=>{const t=s.current;if(!t.dragging)return;const f=performance.now(),k=Math.max((f-t.lastInput)/1e3,1/240),m=(c.clientX-t.lastX)*.0075,W=(c.clientY-t.lastY)*.0075;t.yaw+=m,t.pitch+=W,t.vYaw=ie.lerp(t.vYaw,m/k,.5),t.vPitch=ie.lerp(t.vPitch,W/k,.5),t.lastX=c.clientX,t.lastY=c.clientY,t.lastInput=f,U()},E=c=>{const t=s.current;t.dragging=!1,t.lastInput=performance.now(),c.currentTarget.hasPointerCapture(c.pointerId)&&c.currentTarget.releasePointerCapture(c.pointerId),U()},b=c=>{const t=s.current,f=1.6;if(c.key==="ArrowLeft")t.vYaw-=f;else if(c.key==="ArrowRight")t.vYaw+=f;else if(c.key==="ArrowUp")t.vPitch-=f;else if(c.key==="ArrowDown")t.vPitch+=f;else return;c.preventDefault(),t.lastInput=performance.now(),U()};if(l===!1)return a.jsx("div",{ref:r,className:"hero-fallback",children:a.jsxs("p",{className:"kicker",children:["The 3D view needs WebGL. Open the KEAP1–NRF2 structure on"," ",a.jsx("a",{className:"text-link",href:"https://www.rcsb.org/structure/3WN7",target:"_blank",rel:"noopener",children:"RCSB PDB 3WN7"}),"."]})});const B=u?j?"demand":"always":"never";return a.jsx("div",{ref:r,className:"hero-canvas","data-ready":y?"true":"false",role:"img",tabIndex:0,"aria-label":"Rotatable 3D model of the mouse Keap1 Kelch domain bound to the Nrf2 DLGex peptide, PDB 3WN7. Drag, or use the arrow keys, to turn it.",onPointerDown:M,onPointerMove:x,onPointerUp:E,onPointerCancel:E,onKeyDown:b,children:l&&a.jsxs(We,{frameloop:B,dpr:[1,1.75],camera:{fov:30,position:[0,0,6],near:.1,far:50},gl:{antialias:!1,powerPreference:"high-performance",toneMapping:Ae,toneMappingExposure:1},onCreated:({invalidate:c})=>{D.current=c},children:[a.jsx("color",{attach:"background",args:[we]}),a.jsx(ct,{}),a.jsx(ft,{framing:{offset:i}}),a.jsx(vt,{}),a.jsxs(n.Suspense,{fallback:null,children:[a.jsx(ut,{url:e,spin:s,reduced:j,onReady:R}),a.jsx(ot,{position:[0,-1.75,0],opacity:.28,scale:7,blur:2.6,far:3.2,resolution:512,color:"#3b342c",frames:j?1:1/0})]}),a.jsx(dt,{})]})})}export{Mt as default};
