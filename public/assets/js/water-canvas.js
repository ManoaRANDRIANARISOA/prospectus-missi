/* ==========================================================================
   MISSI INNOVATION — WEBGL WATER RIPPLE CANVAS (CRISTALLIN & CAUSTIQUES 3D)
   - Plan d'eau translucide réaliste : rides capillaires multiples, normales 3D marquées
   - Reflet spéculaire blanc pur + caustiques de réfraction type fond de piscine sur Lin
   - Dissipation organique nette (aucun halo flou en fin de course)
   - Désactivé sur mobile/tactile & prefers-reduced-motion: reduce
   - Auto-pause après 6.0s d'inactivité et quand l'onglet est caché
   ========================================================================== */
(function initPureWaterCanvas() {
  'use strict';

  const mobileOrCoarse = window.matchMedia('(max-width: 768px), (pointer: coarse)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mobileOrCoarse.matches || reducedMotion.matches) return;

  const canvas = document.getElementById('ambient-canvas');
  if (!(canvas instanceof HTMLCanvasElement)) return;

  const gl =
    canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }) ||
    canvas.getContext('experimental-webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return;

  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), false);

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const quadBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const vsSource = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = (a_pos + 1.0) * 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const fsSource = `
    precision highp float;
    varying vec2 v_uv;
    uniform vec2 u_resolution;
    uniform float u_time;

    #define MAX_DROPS 6
    uniform vec4 u_drops[MAX_DROPS];

    #define MAX_WAKE 24
    uniform vec4 u_wake[MAX_WAKE];

    void main() {
      vec2 screenPos = v_uv * u_resolution;
      float totalH = 0.0;
      vec2 grad = vec2(0.0);

      // 1. Sillage fluide du curseur : crête + ride capillaire nette (3.4s)
      for (int i = 0; i < MAX_WAKE; i++) {
        vec4 w = u_wake[i];
        float age = u_time - w.z;
        if (age > 0.0 && age < 3.4) {
          vec2 diff = screenPos - w.xy;
          float dist = length(diff);
          if (dist > 0.5) {
            vec2 dir = diff / dist;
            float waveR = age * 114.0;
            float dR = dist - waveR;
            float sigma = 14.0 + age * 8.5;
            float env = exp(-(dR * dR) / (2.0 * sigma * sigma));
            float damping = exp(-age * 0.92);
            float dispersion = 1.0 / sqrt(1.0 + waveR * 0.0052);
            float fadeOut = smoothstep(3.4, 2.1, age);

            float k1 = 0.165;
            float k2 = 0.34;
            float amp = 0.36 * env * damping * dispersion * fadeOut * min(1.15, w.w * 0.85);

            float wave = cos(k1 * dR) + 0.32 * cos(k2 * dR + 0.65);
            float dWave = -k1 * sin(k1 * dR) - 0.32 * k2 * sin(k2 * dR + 0.65);

            totalH += amp * wave;
            grad += dir * amp * (dWave - (dR / (sigma * sigma)) * wave);
          }
        }
      }

      // 2. Impact de goutte / clic : train d'ondes capillaires nettes jusqu'aux bords (5.4s)
      for (int j = 0; j < MAX_DROPS; j++) {
        vec4 d = u_drops[j];
        float age = u_time - d.z;
        if (age > 0.0 && age < 5.4) {
          vec2 diff = screenPos - d.xy;
          float dist = length(diff);
          if (dist > 0.5) {
            vec2 dir = diff / dist;
            float waveR = age * 172.0;
            float dR = dist - waveR;
            float sigma = 21.0 + age * 10.5;
            float env = exp(-(dR * dR) / (2.0 * sigma * sigma));
            float damping = exp(-age * 0.52);
            float dispersion = 1.0 / sqrt(1.0 + waveR * 0.0038);
            float fadeOut = smoothstep(5.4, 3.6, age);

            float k1 = 0.135;
            float k2 = 0.275;
            float amp = 0.58 * env * damping * dispersion * fadeOut * d.w;

            float wave = cos(k1 * dR) + 0.36 * cos(k2 * dR + 0.55);
            float dWave = -k1 * sin(k1 * dR) - 0.36 * k2 * sin(k2 * dR + 0.55);

            totalH += amp * wave;
            grad += dir * amp * (dWave - (dR / (sigma * sigma)) * wave);
          }
        }
      }

      float slope = length(grad);
      if (slope < 0.0004 && abs(totalH) < 0.0004) {
        gl_FragColor = vec4(0.0);
        return;
      }

      // Normale physique 3D marquée pour un vrai relief d'eau translucide
      vec3 normal = normalize(vec3(-grad * 21.5, 1.0));
      vec3 light = normalize(vec3(-0.38, 0.48, 0.79));
      vec3 eye = vec3(0.0, 0.0, 1.0);
      vec3 halfVec = normalize(light + eye);

      // Reflet spéculaire cristallin net sur les crêtes + brillance soyeuse
      float specSharp = pow(max(0.0, dot(normal, halfVec)), 38.0);
      float specSoft = pow(max(0.0, dot(normal, halfVec)), 9.0);
      float crest = max(0.0, totalH);
      float trough = max(0.0, -totalH);
      float backSlope = max(0.0, dot(normal, -light));

      // Caustique de focalisation lumineuse type fond de piscine translucide
      float caustic = pow(crest, 1.2) * slope * 2.35;

      vec3 crystalWhite = vec3(1.0, 1.0, 1.0);
      vec3 ivoryMist = vec3(0.99, 0.975, 0.955);
      vec3 refractShadow = vec3(0.24, 0.18, 0.15);

      vec3 litColor =
        crystalWhite * (specSharp * 2.1 + caustic * 1.05) +
        ivoryMist * (specSoft * 0.32 + slope * 0.12);

      // Opacité calibrée pour préserver la lisibilité tout en gardant des rides nettes jusqu'au bout
      float litAlpha = clamp(specSharp * 1.15 + caustic * 0.78 + specSoft * 0.22, 0.0, 0.62);

      // Ombre de réfraction optique dans les creux (donne l'illusion de profondeur 3D sur le Lin)
      float shadeAlpha = clamp((trough * 0.42 + backSlope * 0.24) * min(slope * 3.0, 1.0), 0.0, 0.095);

      float totalAlpha = clamp(litAlpha + shadeAlpha, 0.0, 0.66);
      vec3 premult = litColor * litAlpha + refractShadow * shadeAlpha * (1.0 - min(litAlpha, 1.0));
      gl_FragColor = vec4(clamp(premult, 0.0, 1.0), totalAlpha);
    }
  `;

  function createShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  const program = gl.createProgram();
  gl.attachShader(program, createShader(gl.VERTEX_SHADER, vsSource));
  gl.attachShader(program, createShader(gl.FRAGMENT_SHADER, fsSource));
  gl.linkProgram(program);
  gl.useProgram(program);

  const uResolution = gl.getUniformLocation(program, 'u_resolution');
  const uTime = gl.getUniformLocation(program, 'u_time');
  const uDropsLoc = gl.getUniformLocation(program, 'u_drops[0]');
  const uWakeLoc = gl.getUniformLocation(program, 'u_wake[0]');

  const aPos = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const MAX_DROPS = 6;
  const dropsData = new Float32Array(MAX_DROPS * 4);
  let dropIndex = 0;

  const MAX_WAKE = 24;
  const wakeData = new Float32Array(MAX_WAKE * 4);
  let wakeIndex = 0;
  let lastWakeX = 0;
  let lastWakeY = 0;
  let lastWakeTime = 0;

  let lastActivityTime = -10000;
  let rafId = null;

  function ensureAnimating() {
    if (document.hidden || reducedMotion.matches || mobileOrCoarse.matches) return;
    lastActivityTime = performance.now();
    if (rafId === null) {
      rafId = requestAnimationFrame(render);
    }
  }

  function addDrop(x, y, strength) {
    const idx = dropIndex % MAX_DROPS;
    dropsData[idx * 4 + 0] = x * dpr;
    dropsData[idx * 4 + 1] = (height - y) * dpr;
    dropsData[idx * 4 + 2] = performance.now() / 1000.0;
    dropsData[idx * 4 + 3] = strength !== undefined ? strength : 1.0;
    dropIndex++;
    ensureAnimating();
  }

  function addWakePoint(x, y, speed) {
    const idx = wakeIndex % MAX_WAKE;
    wakeData[idx * 4 + 0] = x * dpr;
    wakeData[idx * 4 + 1] = (height - y) * dpr;
    wakeData[idx * 4 + 2] = performance.now() / 1000.0;
    wakeData[idx * 4 + 3] = speed;
    wakeIndex++;
    ensureAnimating();
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      const now = performance.now();
      if (now - lastWakeTime > 260) {
        lastWakeX = e.clientX;
        lastWakeY = e.clientY;
        lastWakeTime = now;
        return;
      }
      const dt = Math.max(8, Math.min(60, now - lastWakeTime));
      const dist = Math.hypot(e.clientX - lastWakeX, e.clientY - lastWakeY);
      if (dist > 15) {
        const speed = Math.min(dist / dt, 2.2);
        addWakePoint(e.clientX, e.clientY, speed);
        lastWakeX = e.clientX;
        lastWakeY = e.clientY;
        lastWakeTime = now;
      }
    },
    { capture: true, passive: true }
  );

  window.addEventListener(
    'pointerdown',
    (e) => {
      addDrop(e.clientX, e.clientY, 1.05);
      lastWakeX = e.clientX;
      lastWakeY = e.clientY;
      lastWakeTime = performance.now();
    },
    { capture: true, passive: true }
  );

  // Onde douce déclenchée au point d'impact de la goutte sous la pilule Découvrir
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.discover-cascade-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const rect = pill.getBoundingClientRect();
        addDrop(rect.left + rect.width / 2, rect.bottom + 34, 0.95);
      });
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  function render(now) {
    if (document.hidden || reducedMotion.matches || mobileOrCoarse.matches) {
      rafId = null;
      return;
    }

    // Pause automatique après 6.0s d'inactivité (laisse les ondes de 5.4s se dissiper intégralement)
    if (now - lastActivityTime > 6000) {
      gl.clearColor(0.0, 0.0, 0.0, 0.0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      rafId = null;
      return;
    }

    gl.clearColor(0.0, 0.0, 0.0, 0.0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniform2f(uResolution, canvas.width, canvas.height);
    gl.uniform1f(uTime, now / 1000.0);
    if (uDropsLoc) gl.uniform4fv(uDropsLoc, dropsData);
    if (uWakeLoc) gl.uniform4fv(uWakeLoc, wakeData);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    rafId = requestAnimationFrame(render);
  }

  function scheduleZenDrop() {
    const delay = 14000 + Math.random() * 4000;
    setTimeout(() => {
      if (!document.hidden && !reducedMotion.matches && !mobileOrCoarse.matches) {
        addDrop(width * (0.28 + Math.random() * 0.44), height * (0.25 + Math.random() * 0.45), 0.78);
      }
      scheduleZenDrop();
    }, delay);
  }

  setTimeout(() => {
    if (!document.hidden && !reducedMotion.matches && !mobileOrCoarse.matches) {
      addDrop(width * 0.52, height * 0.34, 0.88);
    }
    scheduleZenDrop();
  }, 240);
})();
