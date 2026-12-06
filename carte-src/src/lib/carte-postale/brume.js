/* La brume des vues rasantes : vers l'horizon, le sol se perd dans le blanc
 * voilé du ciel, comme sur les cartes postales aériennes d'autrefois. MapLibre
 * ne voile le sol que sur un relief, et la carte postale n'en a pas (scene.js) :
 * cette couche le voile elle-même. Dessinée par la carte au-dessus des photos,
 * elle est sur l'écran, dans le reflet et sur le papier à la fois.
 *
 * Pour chaque ligne de l'écran, elle calcule la profondeur du sol qu'on y voit,
 * comptée en distances du centre de la carte, et le voile monte, sur l'échelle
 * de ces profondeurs, jusqu'au bout du sol dessiné, où il prend la couleur de
 * l'horizon du ciel : le sol rejoint le ciel sans trait. Tant que le bout du
 * sol reste hors de l'écran (à plat, ou à peine incliné), rien n'est voilé. */

// Où le voile commence, entre le centre de la carte (0) et le bout du sol (1), sur l'échelle des profondeurs
const DEBUT = 0.08
// La part de la hauteur de l'écran sur laquelle la brume paraît, quand le bout du sol y entre
const ENTREE = 0.1

const SOMMETS = `#version 300 es
in vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }`

const PIXELS = `#version 300 es
precision highp float;
uniform float u_hauteur;
uniform float u_tangente;
uniform float u_pente;
uniform float u_loin;
uniform float u_entree;
uniform vec3 u_couleur;
out vec4 couleur;
void main() {
  // La direction du point dans le champ de vue, puis la profondeur du sol qu'on y voit (1 au centre)
  float y = (2.0 * gl_FragCoord.y / u_hauteur - 1.0) * u_tangente;
  float c = cos(u_pente);
  float d = c - y * sin(u_pente);
  // Au-delà du bout du sol, le ciel de la carte ; en deçà du début, le sol net
  if (d <= 0.0 || c > u_loin * d) discard;
  float etage = log(c / d) / log(u_loin);
  if (etage <= ${DEBUT.toFixed(2)}) discard;
  couleur = vec4(u_couleur, 1.0) * (u_entree * smoothstep(${DEBUT.toFixed(2)}, 1.0, etage));
}`

const UNIFORMES = ['u_hauteur', 'u_tangente', 'u_pente', 'u_loin', 'u_entree', 'u_couleur']

function programme(gl) {
  const p = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, SOMMETS], [gl.FRAGMENT_SHADER, PIXELS]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(p, shader)
  }
  gl.linkProgram(p)
  return p
}

/** La couche de brume d'une carte, à la couleur de l'horizon de son ciel (#rrggbb). */
export function brume(id, couleur) {
  const rgb = [1, 3, 5].map((i) => parseInt(couleur.slice(i, i + 2), 16) / 255)
  let carte, p, lieux, sommets, tampon
  return {
    id,
    type: 'custom',
    onAdd(map, gl) {
      carte = map
      p = programme(gl)
      lieux = Object.fromEntries(UNIFORMES.map((nom) => [nom, gl.getUniformLocation(p, nom)]))
      sommets = gl.createVertexArray()
      tampon = gl.createBuffer()
      gl.bindVertexArray(sommets)
      gl.bindBuffer(gl.ARRAY_BUFFER, tampon)
      // Un seul triangle, qui déborde l'écran pour le couvrir
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      const position = gl.getAttribLocation(p, 'a_position')
      gl.enableVertexAttribArray(position)
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
      gl.bindVertexArray(null)
    },
    render(gl, { fov, farZ }) {
      const pente = (carte.getPitch() * Math.PI) / 180
      const tangente = Math.tan(fov / 2)
      // Le bout du sol dessiné (farZ), en distances du centre, puis sa hauteur à l'écran (1 tout en haut)
      const loin = farZ / (carte.getContainer().clientHeight / 2 / tangente)
      const bout = pente > 0 ? (Math.cos(pente) * (1 - 1 / loin)) / Math.sin(pente) / tangente : Infinity
      const t = Math.min(1, Math.max(0, (1 - bout) / (2 * ENTREE)))
      const entree = t * t * (3 - 2 * t)
      if (!entree) return
      gl.useProgram(p)
      gl.bindVertexArray(sommets)
      gl.uniform1f(lieux.u_hauteur, gl.drawingBufferHeight)
      gl.uniform1f(lieux.u_tangente, tangente)
      gl.uniform1f(lieux.u_pente, pente)
      gl.uniform1f(lieux.u_loin, loin)
      gl.uniform1f(lieux.u_entree, entree)
      gl.uniform3fv(lieux.u_couleur, rgb)
      gl.disable(gl.DEPTH_TEST)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.bindVertexArray(null)
    },
    onRemove(map, gl) {
      gl.deleteProgram(p)
      gl.deleteBuffer(tampon)
      gl.deleteVertexArray(sommets)
    },
  }
}
