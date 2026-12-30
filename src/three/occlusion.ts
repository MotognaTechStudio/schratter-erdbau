import * as THREE from "three";

/**
 * Oclusión ambiental en pantalla: oscurece juntas, huecos y el contacto con el suelo.
 * Escena -> oclusión a partir de la profundidad -> suavizado y tono final.
 */
export function createOcclusion(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
  const color = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    samples: 4,
    depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType),
  });
  const shade = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const vertexShader = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

  const occlude = new THREE.ShaderMaterial({
    uniforms: {
      tDepth: { value: color.depthTexture },
      inverse: { value: camera.projectionMatrixInverse },
      scale: { value: 1 },
      texel: { value: new THREE.Vector2() },
    },
    vertexShader,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDepth; uniform mat4 inverse; uniform float scale; uniform vec2 texel;
      varying vec2 vUv;
      const float RADIUS = 0.6;
      vec3 at(vec2 uv) {
        vec4 p = inverse * vec4(vec3(uv, textureLod(tDepth, uv, 0.0).x) * 2.0 - 1.0, 1.0);
        return p.xyz / p.w;
      }
      void main() {
        if (textureLod(tDepth, vUv, 0.0).x >= 1.0) { gl_FragColor = vec4(1.0); return; }
        vec3 p = at(vUv);
        vec3 r = at(vUv + vec2(texel.x, 0.0)) - p, l = p - at(vUv - vec2(texel.x, 0.0));
        vec3 u = at(vUv + vec2(0.0, texel.y)) - p, d = p - at(vUv - vec2(0.0, texel.y));
        vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
        float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
        float reach = scale * RADIUS / -p.z;
        float sum = 0.0;
        for (int i = 0; i < 18; i++) {
          float k = (float(i) + 0.5) / 18.0;
          float a = spin + float(i) * 2.3999632;
          vec3 v = at(vUv + vec2(cos(a), sin(a)) * k * reach * vec2(texel.x / texel.y, 1.0)) - p;
          float q = dot(v, v);
          float fall = max(0.0, 1.0 - q / (RADIUS * RADIUS));
          sum += fall * max(0.0, dot(v, n) - 0.012 + p.z * 0.0004) / (sqrt(q) + 0.001);
        }
        // A lo lejos la profundidad pierde precisión: se desvanece
        float ao = clamp(1.0 - sum / 18.0 * 2.1, 0.0, 1.0);
        gl_FragColor = vec4(vec3(mix(ao, 1.0, smoothstep(45.0, 75.0, -p.z))), 1.0);
      }`,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
  });

  const finish = new THREE.ShaderMaterial({
    uniforms: {
      tColor: { value: color.texture },
      tShade: { value: shade.texture },
      tDepth: { value: color.depthTexture },
      texel: occlude.uniforms.texel,
      range: { value: new THREE.Vector2() },
    },
    vertexShader,
    fragmentShader: /* glsl */ `
      uniform sampler2D tColor, tShade, tDepth; uniform vec2 texel, range;
      varying vec2 vUv;
      float dist(vec2 uv) {
        float z = textureLod(tDepth, uv, 0.0).x;
        return range.x * range.y / (range.y - z * (range.y - range.x));
      }
      void main() {
        vec4 c = texture2D(tColor, vUv);
        float here = dist(vUv), sum = 0.0, total = 0.0;
        for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) {
          vec2 uv = vUv + vec2(float(x), float(y)) * texel;
          float w = exp(-abs(dist(uv) - here) * 9.0);
          sum += textureLod(tShade, uv, 0.0).x * w; total += w;
        }
        float ao = sum / total;
        gl_FragColor = vec4(c.a > 0.0 ? c.rgb / c.a : vec3(0.0), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        // Donde solo hay suelo transparente, la sombra va al canal alfa
        float alpha = 1.0 - (1.0 - c.a) * mix(1.0, ao, 0.55);
        gl_FragColor = vec4(gl_FragColor.rgb * c.a * mix(0.12, 1.0, ao), alpha);
      }`,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), occlude as THREE.ShaderMaterial);
  quad.frustumCulled = false;
  const flat = new THREE.Scene();
  flat.add(quad);
  const eye = new THREE.Camera();

  return {
    resize(width: number, height: number) {
      color.setSize(width, height);
      shade.setSize(width, height);
      occlude.uniforms.texel.value.set(1 / width, 1 / height);
    },
    render() {
      occlude.uniforms.scale.value = 0.5 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      finish.uniforms.range.value.set(camera.near, camera.far);
      renderer.setRenderTarget(color);
      renderer.render(scene, camera);
      quad.material = occlude;
      renderer.setRenderTarget(shade);
      renderer.render(flat, eye);
      quad.material = finish;
      renderer.setRenderTarget(null);
      renderer.render(flat, eye);
    },
    dispose() {
      color.depthTexture?.dispose();
      color.dispose();
      shade.dispose();
      occlude.dispose();
      finish.dispose();
      quad.geometry.dispose();
    },
  };
}
