/**
 * Missi Innovation — Genuine GPU Heightfield WebGL Water Simulation
 * Inspired by Evan Wallace's WebGL Water (ping-pong float/half-float FBO wave PDE,
 * continuous segment wakes, smooth gradient normals, Snell refraction & optical caustics).
 * Engineered over #F6F1E9 Lin with auto-sleep & reduced-motion accessibility.
 */
(function () {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer =
    window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  if (prefersReduced || isCoarsePointer) {
    canvas.style.display = 'none';
    return;
  }

  const ctxAttrs = {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: 'default'
  };

  let gl = canvas.getContext('webgl2', ctxAttrs);
  let isWebGL2 = Boolean(gl);
  if (!gl) {
    gl = canvas.getContext('webgl', ctxAttrs) || canvas.getContext('experimental-webgl', ctxAttrs);
  }
  if (!gl) {
    canvas.style.display = 'none';
    return;
  }

  // Probe renderable float / half-float FBO formats with linear interpolation support
  function probeRenderTargetFormat() {
    const candidates = [];
    if (isWebGL2) {
      const extFloat = gl.getExtension('EXT_color_buffer_float');
      const extHalf = gl.getExtension('EXT_color_buffer_half_float');
      const extLin = gl.getExtension('OES_texture_float_linear');
      if (extHalf || extFloat) {
        candidates.push({
          internalFormat: gl.RGBA16F,
          format: gl.RGBA,
          type: gl.HALF_FLOAT,
          linear: true
        });
      }
      if (extFloat) {
        candidates.push({
          internalFormat: gl.RGBA32F,
          format: gl.RGBA,
          type: gl.FLOAT,
          linear: Boolean(extLin)
        });
      }
    } else {
      const extHalf = gl.getExtension('OES_texture_half_float');
      const extHalfLin = gl.getExtension('OES_texture_half_float_linear');
      const extCBHalf = gl.getExtension('EXT_color_buffer_half_float');
      const extFloat = gl.getExtension('OES_texture_float');
      const extFloatLin = gl.getExtension('OES_texture_float_linear');
      const extCBFloat = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('WEBGL_color_buffer_float');
      if (extHalf && (extCBHalf || extCBFloat)) {
        candidates.push({
          internalFormat: gl.RGBA,
          format: gl.RGBA,
          type: extHalf.HALF_FLOAT_OES,
          linear: Boolean(extHalfLin)
        });
      }
      if (extFloat) {
        candidates.push({
          internalFormat: gl.RGBA,
          format: gl.RGBA,
          type: gl.FLOAT,
          linear: Boolean(extFloatLin)
        });
      }
    }

    const fb = gl.createFramebuffer();
    for (const c of candidates) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, c.linear ? gl.LINEAR : gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, c.linear ? gl.LINEAR : gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, c.internalFormat, 8, 8, 0, c.format, c.type, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      gl.deleteTexture(tex);
      if (status === gl.FRAMEBUFFER_COMPLETE) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.deleteFramebuffer(fb);
        return c;
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fb);
    return null;
  }

  const targetFmt = probeRenderTargetFormat();
  if (!targetFmt) {
    canvas.style.display = 'none';
    return;
  }

  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  function createProgram(vsSrc, fsSrc) {
    const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      gl.deleteProgram(p);
      return null;
    }
    return p;
  }

  const QUAD_VS = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  // Manual bilinear texture helper in case float linear filtering is unavailable
  const SAMPLE_HELPER = targetFmt.linear
    ? `
      vec4 sampleWater(sampler2D tex, vec2 uv, vec2 texSize, vec2 invSize) {
        return texture2D(tex, uv);
      }
    `
    : `
      vec4 sampleWater(sampler2D tex, vec2 uv, vec2 texSize, vec2 invSize) {
        vec2 f = uv * texSize - 0.5;
        vec2 base = (floor(f) + 0.5) * invSize;
        vec2 frac = fract(f);
        vec4 t00 = texture2D(tex, base);
        vec4 t10 = texture2D(tex, base + vec2(invSize.x, 0.0));
        vec4 t01 = texture2D(tex, base + vec2(0.0, invSize.y));
        vec4 t11 = texture2D(tex, base + invSize);
        return mix(mix(t00, t10, frac.x), mix(t01, t11, frac.x), frac.y);
      }
    `;

  const DROP_FS = `
    precision highp float;
    uniform sampler2D u_tex;
    uniform vec2 u_center;
    uniform float u_radius;
    uniform float u_strength;
    uniform float u_aspect;
    varying vec2 v_uv;
    const float PI = 3.14159265;
    void main() {
      vec4 info = texture2D(u_tex, v_uv);
      float d = length((u_center - v_uv) * vec2(u_aspect, 1.0));
      float drop = max(0.0, 1.0 - d / max(u_radius, 0.001));
      drop = 0.5 - cos(drop * PI) * 0.5;
      info.r = clamp(info.r + drop * u_strength, -0.45, 0.45);
      gl_FragColor = info;
    }
  `;

  // Continuous smooth hydrodynamic displacement along cursor path (crisp agile water ripples)
  const WAKE_FS = `
    precision highp float;
    uniform sampler2D u_tex;
    uniform vec2 u_prev;
    uniform vec2 u_curr;
    uniform float u_radius;
    uniform float u_strength;
    uniform float u_aspect;
    varying vec2 v_uv;
    const float PI = 3.14159265;
    void main() {
      vec4 info = texture2D(u_tex, v_uv);
      vec2 scale = vec2(u_aspect, 1.0);
      vec2 p = v_uv * scale;
      vec2 a = u_prev * scale;
      vec2 b = u_curr * scale;
      vec2 ab = b - a;
      float ab2 = dot(ab, ab);
      float t = ab2 > 1e-8 ? clamp(dot(p - a, ab) / ab2, 0.0, 1.0) : 1.0;
      vec2 proj = a + ab * t;
      float d = length(p - proj);
      if (d < u_radius) {
        float w = 0.5 - cos((1.0 - d / u_radius) * PI) * 0.5;
        info.r = clamp(info.r - w * u_strength, -0.34, 0.34);
      }
      gl_FragColor = info;
    }
  `;

  // Isotropic 2D wave PDE with square cells, brisk fluid propagation & sponge boundary absorption
  const UPDATE_FS = `
    precision highp float;
    uniform sampler2D u_tex;
    uniform vec2 u_delta;
    varying vec2 v_uv;
    void main() {
      vec4 info = texture2D(u_tex, v_uv);
      vec2 dx = vec2(u_delta.x, 0.0);
      vec2 dy = vec2(0.0, u_delta.y);
      float avg = (
        texture2D(u_tex, v_uv - dx).r +
        texture2D(u_tex, v_uv + dx).r +
        texture2D(u_tex, v_uv - dy).r +
        texture2D(u_tex, v_uv + dy).r
      ) * 0.25;
      info.g += (avg - info.r) * 1.94;
      info.g *= 0.990;
      info.r += info.g;

      float edgeDist = min(min(v_uv.x, 1.0 - v_uv.x), min(v_uv.y, 1.0 - v_uv.y));
      float sponge = smoothstep(0.0, 0.055, edgeDist);
      info.r *= mix(0.84, 0.9985, sponge);
      info.g *= mix(0.72, 1.0, sponge);
      info.rg = clamp(info.rg, -0.5, 0.5);
      gl_FragColor = info;
    }
  `;

  // Smooth central + diagonal gradient normals in (info.b, info.a)
  const NORMAL_FS = `
    precision highp float;
    uniform sampler2D u_tex;
    uniform vec2 u_delta;
    uniform float u_normalScale;
    varying vec2 v_uv;
    void main() {
      vec4 info = texture2D(u_tex, v_uv);
      vec2 dx = vec2(u_delta.x, 0.0);
      vec2 dy = vec2(0.0, u_delta.y);
      float hL = texture2D(u_tex, v_uv - dx).r;
      float hR = texture2D(u_tex, v_uv + dx).r;
      float hD = texture2D(u_tex, v_uv - dy).r;
      float hU = texture2D(u_tex, v_uv + dy).r;
      float hTL = texture2D(u_tex, v_uv - dx + dy).r;
      float hTR = texture2D(u_tex, v_uv + dx + dy).r;
      float hBL = texture2D(u_tex, v_uv - dx - dy).r;
      float hBR = texture2D(u_tex, v_uv + dx - dy).r;
      float gx = ((hR - hL) * 2.0 + (hTR - hTL) + (hBR - hBL)) * 0.25;
      float gy = ((hU - hD) * 2.0 + (hTL - hBL) + (hTR - hBR)) * 0.25;
      info.b = clamp(gx * u_normalScale, -1.5, 1.5);
      info.a = clamp(gy * u_normalScale, -1.5, 1.5);
      gl_FragColor = info;
    }
  `;

  // Crystal refraction, caustics converging across curved crests & Fresnel specular on transparent Lin layer
  const RENDER_FS = `
    precision highp float;
    uniform sampler2D u_tex;
    uniform vec2 u_texSize;
    uniform vec2 u_invTexSize;
    uniform vec2 u_delta;
    varying vec2 v_uv;
    ${SAMPLE_HELPER}

    void main() {
      vec4 info = sampleWater(u_tex, v_uv, u_texSize, u_invTexSize);
      vec2 ddx = vec2(u_delta.x * 1.35, 0.0);
      vec2 ddy = vec2(0.0, u_delta.y * 1.35);

      vec2 nR = sampleWater(u_tex, v_uv + ddx, u_texSize, u_invTexSize).ba;
      vec2 nL = sampleWater(u_tex, v_uv - ddx, u_texSize, u_invTexSize).ba;
      vec2 nU = sampleWater(u_tex, v_uv + ddy, u_texSize, u_invTexSize).ba;
      vec2 nD = sampleWater(u_tex, v_uv - ddy, u_texSize, u_invTexSize).ba;

      vec3 N = normalize(vec3(-info.b * 1.35, -info.a * 1.35, 1.0));

      // Surface ray convergence -> luminous white sunlight caustics across fluid ripples
      float divN = (nR.x - nL.x) + (nU.y - nD.y);
      float caustic = clamp(divN * 0.95 + max(0.0, info.r) * 2.1, 0.0, 1.0);
      caustic = pow(caustic, 1.45);

      // Pure white milk-silk crests & delicate warm linen-taupe trough contrast over #F6F1E9 (zero blue)
      vec3 lightDir = normalize(vec3(-0.46, 0.62, 0.64));
      vec3 viewDir = vec3(0.0, 0.0, 1.0);
      vec3 halfVec = normalize(lightDir + viewDir);

      float specBroad = pow(max(dot(N, halfVec), 0.0), 12.0);
      float specCrisp = pow(max(dot(N, halfVec), 0.0), 48.0);
      float fresnel = pow(clamp(1.0 - max(N.z, 0.0), 0.0, 1.0), 1.65);
      float litSide = clamp(dot(N.xy, vec2(-0.46, 0.62)) * 1.95, 0.0, 1.0);
      float shadowSide = clamp(dot(N.xy, vec2(0.46, -0.62)) * 1.80, 0.0, 1.0);

      vec3 crestWhite = vec3(1.00, 1.00, 1.00);   // Radiant pure white silk highlight & caustic
      vec3 creamSheen = vec3(0.995, 0.985, 0.97); // Luminous ivory veil
      vec3 latteShade = vec3(0.58, 0.47, 0.39);   // Delicate warm linen-latte trough shadow for crisp wave separation

      float highlight = clamp(litSide * 0.78 + caustic * 0.95 + specBroad * 0.65 + specCrisp, 0.0, 1.0);
      float shadeMask = clamp(shadowSide * 1.15, 0.0, 1.0) * (1.0 - highlight);

      vec3 color = mix(creamSheen, latteShade, shadeMask);
      color = mix(color, crestWhite, highlight);

      float alpha = clamp(
        shadowSide * 0.34 + litSide * 0.56 + fresnel * 0.42 + caustic * 0.48 + specCrisp * 0.78,
        0.0,
        0.78
      );
      float edgeVignette = smoothstep(0.0, 0.06, v_uv.x) * smoothstep(1.0, 0.94, v_uv.x)
                         * smoothstep(0.0, 0.08, v_uv.y) * smoothstep(1.0, 0.95, v_uv.y);
      alpha *= edgeVignette;

      gl_FragColor = vec4(color * alpha, alpha);
    }
  `;

  const dropProg = createProgram(QUAD_VS, DROP_FS);
  const wakeProg = createProgram(QUAD_VS, WAKE_FS);
  const updateProg = createProgram(QUAD_VS, UPDATE_FS);
  const normalProg = createProgram(QUAD_VS, NORMAL_FS);
  const renderProg = createProgram(QUAD_VS, RENDER_FS);

  if (!dropProg || !wakeProg || !updateProg || !normalProg || !renderProg) {
    canvas.style.display = 'none';
    return;
  }

  // Fullscreen quad vertex buffer
  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  function bindQuad(prog) {
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  }

  // Ping-pong render targets sized to viewport aspect ratio (square simulation cells)
  let simW = 256;
  let simH = 160;
  let rtA = null;
  let rtB = null;
  let lastGridAspect = 0;

  function makeRenderTarget(w, h) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, targetFmt.linear ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, targetFmt.linear ? gl.LINEAR : gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, targetFmt.internalFormat, w, h, 0, targetFmt.format, targetFmt.type, null);

    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fb, w, h };
  }

  function destroyRenderTarget(rt) {
    if (!rt) return;
    gl.deleteTexture(rt.tex);
    gl.deleteFramebuffer(rt.fb);
  }

  function rebuildRenderTargets(viewW, viewH) {
    const aspect = Math.max(0.4, viewW / Math.max(1, viewH));
    const major = 256;
    if (aspect >= 1) {
      simW = major;
      simH = Math.max(110, Math.round(major / aspect));
    } else {
      simH = major;
      simW = Math.max(110, Math.round(major * aspect));
    }
    destroyRenderTarget(rtA);
    destroyRenderTarget(rtB);
    rtA = makeRenderTarget(simW, simH);
    rtB = makeRenderTarget(simW, simH);
    lastGridAspect = aspect;
  }

  function swapRT() {
    const tmp = rtA;
    rtA = rtB;
    rtB = tmp;
  }

  function drawToTarget(prog, setupUniforms) {
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    bindQuad(prog);
    gl.bindFramebuffer(gl.FRAMEBUFFER, rtB.fb);
    gl.viewport(0, 0, simW, simH);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, rtA.tex);
    gl.uniform1i(gl.getUniformLocation(prog, 'u_tex'), 0);
    if (setupUniforms) setupUniforms(prog);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    swapRT();
  }

  let cssW = 1;
  let cssH = 1;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    cssW = Math.max(1, rect.width || window.innerWidth);
    cssH = Math.max(1, rect.height || window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    const aspect = cssW / cssH;
    if (!rtA || Math.abs(aspect - lastGridAspect) > 0.14) {
      rebuildRenderTargets(cssW, cssH);
    }
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Simulation actions & state (declared before initial addDrop call to avoid TDZ)
  let activeFramesLeft = 240;
  let rafId = 0;
  let running = false;
  let pausedByVisibility = false;
  let lastTs = 0;
  let stepAccumulator = 0;
  let lastClientX = -1;
  let lastClientY = -1;
  let hasLastPointer = false;
  let queuedSegments = [];

  function wakeUp(frames) {
    activeFramesLeft = Math.max(activeFramesLeft, frames || 260);
    if (!running && !pausedByVisibility && !document.hidden) {
      running = true;
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function addDrop(normX, normY, radius, strength) {
    if (!rtA || !rtB) return;
    const aspect = cssW / Math.max(1, cssH);
    drawToTarget(dropProg, (p) => {
      gl.uniform2f(gl.getUniformLocation(p, 'u_center'), normX, normY);
      gl.uniform1f(gl.getUniformLocation(p, 'u_radius'), radius);
      gl.uniform1f(gl.getUniformLocation(p, 'u_strength'), strength);
      gl.uniform1f(gl.getUniformLocation(p, 'u_aspect'), aspect);
    });
    wakeUp(300);
  }

  function addWake(x0, y0, x1, y1, radius, strength) {
    if (!rtA || !rtB) return;
    const aspect = cssW / Math.max(1, cssH);
    drawToTarget(wakeProg, (p) => {
      gl.uniform2f(gl.getUniformLocation(p, 'u_prev'), x0, y0);
      gl.uniform2f(gl.getUniformLocation(p, 'u_curr'), x1, y1);
      gl.uniform1f(gl.getUniformLocation(p, 'u_radius'), radius);
      gl.uniform1f(gl.getUniformLocation(p, 'u_strength'), strength);
      gl.uniform1f(gl.getUniformLocation(p, 'u_aspect'), aspect);
    });
    wakeUp(300);
  }

  // Expose public drop hook for pill droplet impact or interactive triggers
  window.missiWaterDrop = function (normX, normY, radius, strength) {
    if (pausedByVisibility || document.hidden) return;
    addDrop(normX, normY, radius || 0.032, strength || 0.055);
  };

  function stepSimulation() {
    const dx = 1.0 / simW;
    const dy = 1.0 / simH;
    drawToTarget(updateProg, (p) => {
      gl.uniform2f(gl.getUniformLocation(p, 'u_delta'), dx, dy);
    });
  }

  function updateNormals() {
    const dx = 1.0 / simW;
    const dy = 1.0 / simH;
    drawToTarget(normalProg, (p) => {
      gl.uniform2f(gl.getUniformLocation(p, 'u_delta'), dx, dy);
      gl.uniform1f(gl.getUniformLocation(p, 'u_normalScale'), Math.max(simW, simH) * 0.095);
    });
  }

  function renderWater() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(renderProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    bindQuad(renderProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, rtA.tex);
    gl.uniform1i(gl.getUniformLocation(renderProg, 'u_tex'), 0);
    gl.uniform2f(gl.getUniformLocation(renderProg, 'u_texSize'), simW, simH);
    gl.uniform2f(gl.getUniformLocation(renderProg, 'u_invTexSize'), 1.0 / simW, 1.0 / simH);
    gl.uniform2f(gl.getUniformLocation(renderProg, 'u_delta'), 1.0 / simW, 1.0 / simH);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  // Initial ambient droplets for lively water sensation at landing
  addDrop(0.28, 0.62, 0.032, 0.078);
  addDrop(0.74, 0.42, 0.028, -0.068);

  // Pointer interaction: smooth continuous trail queued cleanly per animation frame
  function clientToNorm(cx, cy) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    if (cx < rect.left || cx > rect.right || cy < rect.top || cy > rect.bottom) return null;
    return {
      x: (cx - rect.left) / rect.width,
      y: 1.0 - (cy - rect.top) / rect.height
    };
  }

  window.addEventListener('pointermove', (e) => {
    const pt = clientToNorm(e.clientX, e.clientY);
    if (!pt) {
      hasLastPointer = false;
      return;
    }
    if (!hasLastPointer) {
      lastClientX = pt.x;
      lastClientY = pt.y;
      hasLastPointer = true;
      return;
    }
    const dx = pt.x - lastClientX;
    const dy = pt.y - lastClientY;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.002) return;

    queuedSegments.push({
      x0: lastClientX,
      y0: lastClientY,
      x1: pt.x,
      y1: pt.y,
      speed: Math.min(dist * 45.0, 1.0)
    });
    if (queuedSegments.length > 6) queuedSegments.shift();

    lastClientX = pt.x;
    lastClientY = pt.y;
    wakeUp(280);
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    const pt = clientToNorm(e.clientX, e.clientY);
    if (!pt) return;
    addDrop(pt.x, pt.y, 0.030, -0.095);
  }, { passive: true });

  // Gentle idle water droplets so the surface breathes lightly without noise
  let ambientTimer = setInterval(() => {
    if (!pausedByVisibility && !document.hidden && activeFramesLeft < 60) {
      addDrop(0.15 + Math.random() * 0.7, 0.22 + Math.random() * 0.56, 0.026, -0.055);
    }
  }, 4800);

  function tick(ts) {
    if (pausedByVisibility || document.hidden) {
      running = false;
      return;
    }

    if (!lastTs) lastTs = ts;
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;

    if (queuedSegments.length > 0) {
      for (let i = 0; i < queuedSegments.length; i++) {
        const seg = queuedSegments[i];
        const strength = 0.022 + seg.speed * 0.028;
        const radius = 0.017 + seg.speed * 0.007;
        addWake(seg.x0, seg.y0, seg.x1, seg.y1, radius, strength);
      }
      queuedSegments.length = 0;
    }

    // Two wave steps per 60fps tick -> light, lively water speed rather than viscous oil
    stepAccumulator += dt * 120.0;
    let substeps = 0;
    while (stepAccumulator >= 0.85 && substeps < 3) {
      stepSimulation();
      stepAccumulator -= 1.0;
      substeps++;
    }
    if (substeps === 0 && activeFramesLeft > 0) {
      stepSimulation();
    }
    updateNormals();

    renderWater();

    activeFramesLeft--;
    if (activeFramesLeft > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }

  // Auto-pause when hero container is scrolled off-screen or browser tab is hidden
  const heroContainer = canvas.closest('.hero-water-zone') || canvas.parentElement;
  if (heroContainer && 'oncontentvisibilityautostatechange' in heroContainer) {
    heroContainer.addEventListener('contentvisibilityautostatechange', (e) => {
      pausedByVisibility = Boolean(e.skipped);
      if (!pausedByVisibility && !document.hidden) {
        wakeUp(200);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        running = false;
      }
    });
  }

  if ('IntersectionObserver' in window && heroContainer) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        pausedByVisibility = !entry.isIntersecting;
        if (!pausedByVisibility && !document.hidden) {
          wakeUp(180);
        } else if (pausedByVisibility && rafId) {
          cancelAnimationFrame(rafId);
          running = false;
        }
      }
    }, { threshold: 0.01 });
    io.observe(heroContainer);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) cancelAnimationFrame(rafId);
      running = false;
    } else if (!pausedByVisibility) {
      wakeUp(180);
    }
  });

  window.addEventListener('pagehide', () => {
    clearInterval(ambientTimer);
    if (rafId) cancelAnimationFrame(rafId);
    destroyRenderTarget(rtA);
    destroyRenderTarget(rtB);
  });

  // Sync falling hero pill droplet splash with physical surface ripples
  const dropEl = document.querySelector('.discover-droplet-crystal');
  const stageEl = document.querySelector('.discover-drop-stage');
  if (dropEl && stageEl) {
    let impactTimer = null;
    const scheduleImpact = () => {
      if (impactTimer) clearTimeout(impactTimer);
      impactTimer = setTimeout(() => {
        if (pausedByVisibility || document.hidden) return;
        const cRect = canvas.getBoundingClientRect();
        const sRect = stageEl.getBoundingClientRect();
        if (!cRect.width || !cRect.height) return;
        const nx = (sRect.left + sRect.width * 0.5 - cRect.left) / cRect.width;
        const ny = 1.0 - (sRect.bottom - cRect.top) / cRect.height;
        if (nx > 0.05 && nx < 0.95 && ny > 0.05 && ny < 0.95) {
          addDrop(nx, ny, 0.028, -0.072);
        }
      }, 2888);
    };
    scheduleImpact();
    dropEl.addEventListener('animationiteration', scheduleImpact, { passive: true });
    window.addEventListener('pagehide', () => {
      if (impactTimer) clearTimeout(impactTimer);
    });
  }

  wakeUp(280);
})();
