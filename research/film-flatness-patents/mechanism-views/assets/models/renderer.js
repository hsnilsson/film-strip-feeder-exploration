const vertexSize = 11;
const materials = { base: 1, support: 2, steel: 2, drive: 2, moving: 2, dark: 3, spring: 3,
  film: 4, glass: 5, air: 6, light: 6, paper: 7 };

function faceNormal([a, b, c]) {
  const [x, y, z] = b.map((coordinate, i) => coordinate - a[i]);
  const [u, v, w] = c.map((coordinate, i) => coordinate - a[i]);
  const normal = [y * w - z * v, z * u - x * w, x * v - y * u];
  const length = Math.hypot(...normal);
  return length ? normal.map((coordinate) => coordinate / length) : [0, 0, 1];
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function makeRenderer(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true });
  if (!gl) return;

  const vertex = compile(gl, gl.VERTEX_SHADER, `
    precision mediump float;
    attribute vec3 point;
    attribute vec4 color;
    attribute vec3 normal;
    attribute float material;
    uniform vec3 center;
    uniform vec2 angles;
    uniform vec2 scale;
    uniform float depthScale;
    uniform bool realistic;
    varying vec4 surface;
    varying vec3 objectPoint;
    varying vec3 viewPoint;
    varying vec3 viewNormal;
    varying float finish;
    vec3 rotateToView(vec3 p) {
      float x = p.x*cos(angles.x) + p.y*sin(angles.x);
      float y = -p.x*sin(angles.x) + p.y*cos(angles.x);
      float z = p.z;
      return vec3(x, z*cos(angles.y)-y*sin(angles.y), y*cos(angles.y)+z*sin(angles.y));
    }
    void main() {
      objectPoint = point;
      viewPoint = rotateToView(point - center);
      viewNormal = rotateToView(normal);
      finish = material;
      float depth = viewPoint.z * depthScale;
      float perspective = realistic ? 1.0 - depth * 0.19 : 1.0;
      gl_Position = vec4(viewPoint.xy * scale, -depth * .82, perspective);
      if (!realistic) gl_Position.z = -depth;
      surface = color;
    }
  `);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec4 surface;
    varying vec3 objectPoint;
    varying vec3 viewPoint;
    varying vec3 viewNormal;
    varying float finish;
    uniform bool realistic;
    uniform float depthScale;

    float grain(vec3 p) {
      vec3 cell = floor(p);
      vec3 f = smoothstep(vec3(0.0), vec3(1.0), fract(p));
      vec4 phase = vec4(0.0, 13.31, 37.73, 51.04) + dot(cell, vec3(13.31, 37.73, 11.17));
      vec4 near = fract(sin(phase) * 437.58);
      vec4 far = fract(sin(phase + 11.17) * 437.58);
      vec4 layers = mix(near, far, f.z);
      return mix(mix(layers.x, layers.y, f.x), mix(layers.z, layers.w, f.x), f.y);
    }

    void main() {
      if (!realistic || finish > 5.5 && finish < 6.5) {
        gl_FragColor = surface;
        return;
      }
      vec3 view = normalize(vec3(0.0, 0.0, 4.9) - viewPoint * depthScale);
      vec3 n = normalize(viewNormal);
      if (dot(n, view) < 0.0) n = -n;
      vec3 key = normalize(vec3(-.48, .74, .83));
      vec3 rim = normalize(vec3(.84, .3, -.55));
      float diffuse = max(dot(n, key), 0.0);
      float backlight = max(dot(n, rim), 0.0);
      float fresnel = pow(1.0 - max(dot(n, view), 0.0), 4.0);
      float surfaceGrain = grain(objectPoint * 31.0) - .5;
      vec3 albedo = surface.rgb;
      float gloss = .08;
      float roughness = 18.0;
      if (finish > .5 && finish < 1.5) {
        // Textured enamel, as seen on the Technicolor camera housing.
        albedo = mix(albedo, vec3(.24, .33, .39), .50) * (1.0 + surfaceGrain * .34);
        gloss = .24;
      } else if (finish > 1.5 && finish < 2.5) {
        float brushing = grain(objectPoint * vec3(4.0, 48.0, 48.0)) - .5;
        albedo = mix(albedo, vec3(.59, .64, .69), .42) * (1.0 + brushing * .17);
        gloss = .65;
        roughness = 38.0;
      } else if (finish > 2.5 && finish < 3.5) {
        albedo = mix(albedo, vec3(.16, .17, .18), .48) * (1.0 + surfaceGrain * .18);
        gloss = .07;
      } else if (finish > 3.5 && finish < 4.5) {
        albedo = mix(albedo, vec3(.89, .37, .13), .38) * (1.0 + surfaceGrain * .07);
        gloss = .53;
        roughness = 70.0;
      } else if (finish > 4.5 && finish < 5.5) {
        gloss = .74;
        roughness = 64.0;
      }
      float highlight = pow(max(dot(n, normalize(key + view)), 0.0), roughness) * gloss;
      float fillLight = smoothstep(-.4, .8, n.y) * .17;
      vec3 lighting = vec3(.42 + fillLight + diffuse * .52) + vec3(.09, .12, .17) * backlight;
      vec3 reflection = vec3(1.0, .94, .84) * highlight + vec3(.54, .69, .88) * fresnel * gloss * .34;
      gl_FragColor = vec4(albedo * lighting + reflection, surface.a);
    }
  `);
  if (!vertex || !fragment) return;

  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.polygonOffset(1, 1);
  gl.clearColor(.973, .98, .973, 1);
  const point = gl.getAttribLocation(program, 'point');
  const color = gl.getAttribLocation(program, 'color');
  const normal = gl.getAttribLocation(program, 'normal');
  const material = gl.getAttribLocation(program, 'material');
  const center = gl.getUniformLocation(program, 'center');
  const angles = gl.getUniformLocation(program, 'angles');
  const scale = gl.getUniformLocation(program, 'scale');
  const depthScale = gl.getUniformLocation(program, 'depthScale');
  const realistic = gl.getUniformLocation(program, 'realistic');
  gl.enableVertexAttribArray(point);
  gl.enableVertexAttribArray(color);
  gl.enableVertexAttribArray(normal);
  gl.enableVertexAttribArray(material);
  const buffers = [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()];
  const modes = [gl.TRIANGLES, gl.LINES, gl.TRIANGLES];
  let sizes = [0, 0, 0];
  let radius = 1;
  let transparentOrder = [];
  let transparentData = new Float32Array();
  let orderedData = new Float32Array();

  function mesh(faces, focus) {
    const colors = new Map();
    const rgb = (hex) => {
      if (!colors.has(hex)) colors.set(hex, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
      return colors.get(hex);
    };
    const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
    const data = [[], [], []];
    transparentOrder = [];
    for (const { vertices, fill, edge, shade = 1, opacity = 1, material, normals } of faces) {
      const triangles = data[opacity < 1 ? 2 : 0];
      if (opacity < 1) {
        const center = [0, 0, 0];
        for (const p of vertices) for (let i = 0; i < 3; i++) center[i] += p[i] / vertices.length;
        transparentOrder.push({ center, start: triangles.length, length: (vertices.length - 2) * 3 * vertexSize, depth: 0 });
      }
      const rgba = [...rgb(fill).map((value) => value*shade), opacity];
      const flatNormal = normals ? undefined : faceNormal(vertices);
      const finish = materials[material] ?? 0;
      for (const p of vertices) {
        for (let axis = 0; axis < 3; axis++) {
          low[axis] = Math.min(low[axis], p[axis]);
          high[axis] = Math.max(high[axis], p[axis]);
        }
      }
      for (let i = 1; i < vertices.length - 1; i++) {
        for (const index of [0, i, i + 1]) {
          triangles.push(...vertices[index], ...rgba, ...(normals?.[index] ?? flatNormal), finish);
        }
      }
      if (edge) {
        const line = [...rgb(edge), .82];
        for (let i = 0; i < vertices.length; i++) {
          data[1].push(...vertices[i], ...line, 0, 0, 1, 0,
            ...vertices[(i + 1) % vertices.length], ...line, 0, 0, 1, 0);
        }
      }
    }
    sizes = data.map((vertices, index) => {
      if (index !== 2) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[index]);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW);
      }
      return vertices.length / vertexSize;
    });
    transparentData = new Float32Array(data[2]);
    if (orderedData.length !== transparentData.length) orderedData = new Float32Array(transparentData.length);
    const middle = focus?.slice(0,3) ?? low.map((value, i) => (value + high[i])/2);
    gl.uniform3f(center, ...middle);
    radius = focus?.[3] ?? Math.max(...high.map((value, i) => value - low[i])) / 2;
    const depthRadius = Math.hypot(...middle.map((value, i) => Math.max(high[i]-value,value-low[i])));
    gl.uniform1f(depthScale, .92 / depthRadius);
  }

  function draw(rotation, tilt, zoom, layoutWidth = canvas.clientWidth, layoutHeight = canvas.clientHeight, detailed = false) {
    const pixelRatio = detailed ? Math.min((window.devicePixelRatio || 1) * 2, 3) : Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(layoutWidth * pixelRatio));
    const height = Math.max(1, Math.round(layoutHeight * pixelRatio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    const size = .74 * zoom / radius;
    gl.uniform2f(scale, size*Math.min(1,height/width), size*Math.min(1,width/height));
    const yaw = rotation*Math.PI/180;
    const pitch = tilt*Math.PI/180;
    gl.uniform2f(angles, yaw, pitch);
    gl.uniform1i(realistic, Number(detailed));
    if (detailed) gl.clearColor(.91, .925, .94, 1);
    else gl.clearColor(.973, .98, .973, 1);
    if (transparentOrder.length) {
      const direction = [-Math.sin(yaw) * Math.cos(pitch), Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch)];
      for (const face of transparentOrder) {
        const [x,y,z] = face.center;
        face.depth = x*direction[0] + y*direction[1] + z*direction[2];
      }
      transparentOrder.sort((a,b) => a.depth - b.depth || a.start - b.start);
      let offset = 0;
      for (const { start, length } of transparentOrder) {
        orderedData.set(transparentData.subarray(start, start + length), offset);
        offset += length;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[2]);
      gl.bufferData(gl.ARRAY_BUFFER, orderedData, gl.DYNAMIC_DRAW);
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (let i = 0; i < modes.length; i++) {
      if (detailed && i === 1) continue;
      // Blend distant translucent faces first without letting them hide the layers behind them.
      gl.depthMask(i !== 2);
      if (i === 1) gl.disable(gl.POLYGON_OFFSET_FILL);
      else gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
      gl.vertexAttribPointer(point, 3, gl.FLOAT, false, vertexSize * 4, 0);
      gl.vertexAttribPointer(color, 4, gl.FLOAT, false, vertexSize * 4, 12);
      gl.vertexAttribPointer(normal, 3, gl.FLOAT, false, vertexSize * 4, 28);
      gl.vertexAttribPointer(material, 1, gl.FLOAT, false, vertexSize * 4, 40);
      gl.drawArrays(modes[i], 0, sizes[i]);
    }
    gl.depthMask(true);
  }

  return { mesh, draw };
}
