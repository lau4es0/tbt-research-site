// Share a single context between the opening camera and interactive inspection.
export function mount() {
  const canvas = document.createElement("canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-describedby", "rotation-instructions");
  const controller = new AbortController();
  const opts = { signal: controller.signal };
  const models = [...document.querySelectorAll("[data-model]")];
  const uniforms = {};
  const gpu = {},
    loaded = {};
  let gl,
    program,
    vao,
    count,
    extent,
    active,
    live = false,
    stage,
    frame = 0,
    token = 0;
  let angle = 0,
    tilt = 0,
    zoom = 1,
    drag = null;
  const visible = new Set();
  const io =
    "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
          }
          if (live && visible.has(active)) schedule();
        })
      : null;
  function schedule() {
    if (live && (!io || visible.has(active)) && !frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        render();
      });
  }
  function reset() {
    angle = tilt = 0;
    zoom = 1;
    schedule();
  }
  function markView(host, mode) {
    host.querySelectorAll("[data-view]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.view === mode));
    });
  }
  function leave() {
    ++token;
    cancelAnimationFrame(frame);
    frame = 0;
    drag = null;
    live = false;
    if (active) {
      active.classList.remove("is-loading", "is-live");
      active.querySelector(".zoom").hidden = true;
      markView(active, "contact");
      active.querySelector(".toggle3d").setAttribute("aria-pressed", "false");
      active.querySelector(".toggle3d").removeAttribute("aria-busy");
      canvas.remove();
    }
    active = null;
  }
  async function readGeometry(id) {
    const url = window.TBTAssets?.[id] || "/art/" + id + ".buf";
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error("Missing mesh");
    const encoded = new Uint8Array(await res.arrayBuffer());
    if (encoded[0] === 31 && encoded[1] === 139) {
      const stream = new Blob([encoded])
        .stream()
        .pipeThrough(new DecompressionStream("gzip"));
      return new Response(stream).arrayBuffer();
    }
    return encoded.buffer;
  }
  function init() {
    if (gl && program) return;
    gl = canvas.getContext("webgl2", {
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) throw Error("WebGL 2");
    function shader(k, s) {
      let sh = gl.createShader(k);
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(sh));
      return sh;
    }
    const vs = shader(
      gl.VERTEX_SHADER,
      `#version 300 es
 layout(location=0)in vec3 point;
 layout(location=1)in vec3 normal;
 layout(location=2)in float paint;
 layout(location=3)in float ambient;
 uniform vec4 rotation;uniform vec2 scale;
 out vec3 N;out float m;out float a;
 vec3 rot(vec3 p){
  float x=rotation.x*p.x+rotation.y*p.z;
  float z=-rotation.y*p.x+rotation.x*p.z;
  return vec3(x,rotation.z*p.y-rotation.w*z,rotation.w*p.y+rotation.z*z);
 }
 void main(){N=rot(normal);m=paint;a=ambient;vec3 pos=rot(point/900.);
 gl_Position=vec4(pos.xy*scale,-pos.z/65.,1.);}
 `,
    );
    const fs = shader(
      gl.FRAGMENT_SHADER,
      `#version 300 es
 precision highp float;
 in vec3 N;in float m;in float a;
 uniform float surface;
 uniform float highlight;
 out vec4 pixel;
 float spec(vec3 n,vec3 dir,float k){return pow(max(0.,dot(n,normalize(dir+vec3(0,0,1)))),k);}
 void main(){
 vec3 n=normalize(N);
 if(n.z<0.) n=-n;
 vec3 key=normalize(vec3(-.8,1.1,1.05)), edge=normalize(vec3(1.1,.6,-.7)), fill=normalize(vec3(-.75,-.6,-.35));
 float diff=max(dot(n,key),0.);
 float rim=max(dot(n,edge),0.);
 float amb=mix(.44,1.,sqrt(a));
 vec3 ground=mix(vec3(.072,.135,.192),vec3(.71,.659,.565),surface);
 vec3 albedo=mix(ground,vec3(.62,.086,.017),highlight*smoothstep(.22,.76,m));
 vec3 result=albedo*(.175+.94*diff+rim*.48+.14*n.y+.22*max(0.,dot(n,fill)))*amb*amb;
 vec3 gloss=vec3(.82,.91,1.)*(spec(n,key,55.)*.68+spec(n,fill,32.)*.37)+vec3(1.,.89,.67)*spec(n,edge,72.)*.99;
 float f=pow(1.-n.z,3.);
 result+=gloss*(1.-surface*.67)*amb+.19*vec3(.89,.90,1.)*f*amb;
 result+=vec3(.3,.22,.17)*pow(rim,6.)*amb;
 result=result/(.93+result*.36);pixel=vec4(pow(result,vec3(1./2.2)),1.);
 }`,
    );
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(prog));
    program = prog;
    gl.useProgram(program);
    for (const name of ["surface", "highlight", "rotation", "scale"])
      uniforms[name] = gl.getUniformLocation(program, name);
    gl.enable(gl.DEPTH_TEST);
  }

  function install(id) {
    const buf = loaded[id],
      n = new Uint32Array(buf, 0, 1)[0];
    count = new Uint32Array(buf, 4, 1)[0];
    extent = new Float32Array(buf, 8, 3);
    if (!gpu[id]) {
      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      function attr(i, k, data, format, norm) {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, k, format, norm, 0, 0);
      }
      attr(0, 3, new Int16Array(buf, 20, n * 3), gl.SHORT, false);
      attr(1, 3, new Int8Array(buf, 20 + n * 6, n * 3), gl.BYTE, true);
      attr(2, 1, new Uint8Array(buf, 20 + n * 9, n), gl.UNSIGNED_BYTE, true);
      attr(3, 1, new Uint8Array(buf, 20 + n * 10, n), gl.UNSIGNED_BYTE, true);
      const indices = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
      gl.bufferData(
        gl.ELEMENT_ARRAY_BUFFER,
        new Uint8Array(buf, 20 + n * 11, count * 4),
        gl.STATIC_DRAW,
      );
      gpu[id] = vao;
    }
    vao = gpu[id];
    gl.bindVertexArray(vao);
  }
  function failed(host) {
    leave();
    host.querySelector(".notice").hidden = false;
    host.querySelector(".toggle3d").hidden = true;
    host.querySelector(".plate").classList.remove("tangible");
  }
  async function enter(host, focus) {
    if (active === host) {
      leave();
      return;
    }
    release(false);
    leave();
    active = host;
    stage = host.querySelector(".canvas-holder");
    const req = ++token,
      id = host.dataset.model;
    const toggle = host.querySelector(".toggle3d");
    host.classList.add("is-loading");
    toggle.setAttribute("aria-busy", "true");
    try {
      init();
      if (!loaded[id]) loaded[id] = await readGeometry(id);
      if (token !== req) return;
      install(id);
      stage.append(canvas);
      live = true;
      host.classList.remove("is-loading");
      host.classList.add("is-live");
      toggle.setAttribute("aria-pressed", "true");
      toggle.removeAttribute("aria-busy");
      host.querySelector(".zoom").hidden = false;
      const view = host.querySelector(".image-space .sr");
      canvas.setAttribute(
        "aria-label",
        view.querySelector('[lang="' + document.documentElement.lang + '"]')
          ?.textContent || "3D",
      );
      reset();
      if (focus) canvas.focus({ preventScroll: true });
    } catch (e) {
      if (token === req) failed(host);
    }
  }
  function render(ambient = false) {
    if ((!ambient && !live) || !gl) return;
    const w = ambient ? width : Math.max(1, stage.clientWidth),
      h = ambient ? height : Math.max(1, stage.clientHeight);
    const px = ambient ? quality * Math.min(fine.matches ? 1.65 : 1.45, 1250 / w)
      : Math.min(2, window.devicePixelRatio || 1, 1900 / w);
    if (
      canvas.width !== Math.round(w * px) ||
      canvas.height !== Math.round(h * px)
    ) {
      canvas.width = Math.round(w * px);
      canvas.height = Math.round(h * px);
    }
    const dark = !ambient && active.dataset.model === "contact";
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (dark) gl.clearColor(19 / 255, 25 / 255, 29 / 255, 1);
    else gl.clearColor(241 / 255, 240 / 255, 239 / 255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const at = (s) => uniforms[s];
    gl.uniform1f(at("surface"), +dark);
    const contacts = dark && active.querySelector('[data-view="contact"][aria-pressed="true"]');
    gl.uniform1f(at("highlight"), !dark || contacts ? 1 : 0);
    gl.uniform4f(
      at("rotation"),
      Math.cos(angle),
      Math.sin(angle),
      Math.cos(tilt),
      Math.sin(tilt),
    );
    const unit = (1.71 * zoom) / Math.max(extent[0] / w, extent[1] / h);
    gl.uniform2f(at("scale"), unit / w, unit / h);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
  }

  function scale(s) {
    zoom = Math.max(0.58, Math.min(2.6, zoom * s));
    schedule();
  }
  // The atlas borrows the same GL context as inspection. A paused view stays still.
  const atlas = document.querySelector(".atlas");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let owner, raf = 0, epoch = 0, elapsed = 0, previous = 0;
  let dx = 0, dy = 0, yaw = 0, pitch = 0, quality = 1, slow = 0;
  let width = 1, height = 1;
  function measure() {
    if (!owner) return;
    width = Math.max(1, owner.clientWidth);
    height = Math.max(1, owner.clientHeight);
  }
  const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
  function hold() {
    epoch++;
    cancelAnimationFrame(raf);
    previous = raf = 0;
  }
  function release(copy) {
    hold();
    if (!owner) return;
    resize?.disconnect();
    if (copy && gl && !gl.isContextLost()) {
      const still = document.createElement("canvas");
      still.width = canvas.width;
      still.height = canvas.height;
      still.className = "last-pose";
      still.getContext("2d")?.drawImage(canvas, 0, 0);
      owner.append(still);
      setTimeout(() => still.remove(), 2200);
    }
    canvas.remove();
    canvas.removeAttribute("aria-hidden");
    canvas.tabIndex = 0;
    owner = null;
  }
  function orbit(now) {
    if (!owner || active || document.hidden || !atlas.classList.contains("in-motion")) {
      hold();
      return;
    }
    const delta = previous ? Math.min(50, now - previous) : 0;
    previous = now;
    if (delta > 24) slow++;
    else slow = Math.max(0, slow - 1);
    if (slow >= 20 && quality > .68) {
      quality *= .8;
      slow = 0;
    }
    elapsed += delta * .001;
    const ease = 1 - Math.exp(-delta / 340);
    yaw += (dx - yaw) * ease;
    pitch += (dy - pitch) * ease;
    angle = .60 * Math.sin(elapsed * .175 - .56) + yaw;
    tilt = .16 * Math.sin(elapsed * .24 + .4) + pitch;
    zoom = 1 + .035 * Math.sin(elapsed * .28);
    render(true);
    raf = requestAnimationFrame(orbit);
  }
  async function follow() {
    hold();
    if (!atlas?.classList.contains("in-motion") || active || document.hidden) return;
    const host = atlas.querySelector(".sheet-model:not([inert]):not([hidden]) .protein");
    if (!host) return;
    const target = host.querySelector(".image-space");
    const id = host.dataset.model;
    if (owner && owner !== target) release(true);
    const job = epoch;
    try {
      init();
      if (!loaded[id]) loaded[id] = await readGeometry(id);
      if (job !== epoch || active) return;
      if (!owner) {
        install(id);
        owner = target;
        owner.querySelector(".last-pose")?.remove();
        canvas.tabIndex = -1;
        canvas.setAttribute("aria-hidden", "true");
        owner.append(canvas);
        measure();
        resize?.observe(owner);
      }
      atlas.setAttribute("data-orbit", "ready");
      atlas.querySelectorAll("video").forEach(video => video.pause());
      raf = requestAnimationFrame(orbit);
    } catch {
      if (job === epoch) fallback();
    }
  }
  function fallback() {
    release(false);
    atlas.setAttribute("data-orbit", "fallback");
    atlas.dispatchEvent(new Event("orbitfallback"));
  }
  if (atlas) {
    atlas.dataset.orbit = "available";
    atlas.addEventListener("orbit", follow, opts);
    atlas.addEventListener("pointermove", e => {
      if (!owner || !fine.matches || e.pointerType !== "mouse") return;
      const box = atlas.getBoundingClientRect();
      dx = Math.max(-.16, Math.min(.16, ((e.clientX - box.left) / box.width - .5) * .32));
      dy = Math.max(-.11, Math.min(.11, ((e.clientY - box.top) / box.height - .5) * .22));
    }, opts);
    atlas.addEventListener("pointerleave", () => { dx = dy = 0; }, opts);
    window.addEventListener("resize", measure, opts);
    follow();
  }
  for (const model of models) {
    io?.observe(model);
    const toggle = model.querySelector(".toggle3d");
    toggle.hidden = false;
    toggle.addEventListener("click", (e) => enter(model, e.detail === 0), opts);
    model.querySelectorAll("[data-view]").forEach(button => {
      button.addEventListener("click", async () => {
        if (!live || active !== model) return;
        const mode = button.dataset.view;
        const id = mode === "fold" ? "fold" : "contact";
        const request = ++token;
        try {
          if (!loaded[id]) loaded[id] = await readGeometry(id);
          if (request !== token || active !== model) return;
          install(id);
          markView(model, mode);
          canvas.setAttribute("aria-label",
            button.querySelector('.sr [lang="' + document.documentElement.lang + '"]').textContent);
          schedule();
        } catch {
          if (request === token) failed(model);
        }
      }, opts);
    });
    const plate = model.querySelector(".plate");
    plate.classList.add("tangible");
    const poster = model.querySelector(".image-space");
    poster.addEventListener("dragstart", (e) => e.preventDefault(), opts);
    poster.addEventListener(
      "click",
      () => {
        if (active !== model && !toggle.hidden) enter(model, false);
      },
      opts,
    );
    model
      .querySelector("[data-action=origin]")
      .addEventListener("click", reset, opts);
    model
      .querySelector("[data-action=in]")
      .addEventListener("click", () => scale(1.18), opts);
    model
      .querySelector("[data-action=out]")
      .addEventListener("click", () => scale(1 / 1.18), opts);
  }
  canvas.onpointerdown = (e) => {
    if (!live) return;
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, angle, tilt];
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    angle = drag[2] + (e.clientX - drag[0]) * 0.009;
    tilt = drag[3] + (e.clientY - drag[1]) * 0.009;
    schedule();
  };
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      () => (drag = null);
  canvas.onkeydown = (e) => {
    if (
      ![
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "+",
        "-",
        "=",
      ].includes(e.key)
    )
      return;
    e.preventDefault();
    if (e.key === "ArrowLeft") angle -= 0.16;
    if (e.key === "ArrowRight") angle += 0.16;
    if (e.key === "ArrowUp") tilt -= 0.16;
    if (e.key === "ArrowDown") tilt += 0.16;
    if (e.key === "Home") reset();
    if (e.key === "+" || e.key === "=") scale(1.18);
    if (e.key === "-") scale(1 / 1.18);
    schedule();
  };
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        e.key === "Escape" &&
        active &&
        !document.querySelector("dialog[open]")
      ) {
        const el = active.querySelector(".toggle3d");
        leave();
        el.focus({ preventScroll: true });
      }
    },
    opts,
  );
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      if (owner) fallback();
      if (active) failed(active);
      gl = null;
      program = null;
      for (const k of Object.keys(gpu)) delete gpu[k];
    },
    opts,
  );
  window.addEventListener("resize", schedule, opts);
  return () => {
    release(false);
    leave();
    controller.abort();
    io?.disconnect();
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
