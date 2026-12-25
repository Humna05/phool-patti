// All artwork is drawn here as SVG. The panel is painted once, as a right half, then mirrored.
const PAINT = { ink: '#1c0f1a', red: '#d3172e', deep: '#8c0d2b', pink: '#f0468c', yellow: '#ffc21a', orange: '#f47b16', green: '#0f8a4b', lime: '#8fce2f', blue: '#1546b8', sky: '#27a9dd', cream: '#fff3d6' }
const LINE = `stroke="${PAINT.ink}" stroke-width="3" stroke-linejoin="round"`
const r1 = (n) => Math.round(n * 10) / 10

function flower(x, y, r, petals, outer, inner, heart, turn = 0) {
  let s = ''
  for (let i = 0; i < petals; i++) {
    const a = turn + (360 / petals) * i
    const w = r1(r * Math.min(0.42, 1.75 / petals))
    s += `<g transform="rotate(${r1(a)} ${x} ${y})"><ellipse cx="${x}" cy="${r1(y - r * 0.62)}" rx="${w}" ry="${r1(r * 0.4)}" fill="${outer}" ${LINE}/><path d="M${x} ${r1(y - r * 0.9)}V${r1(y - r * 0.5)}" stroke="${PAINT.cream}" stroke-width="3" stroke-linecap="round"/></g>`
  }
  s += `<circle cx="${x}" cy="${y}" r="${r1(r * 0.42)}" fill="${inner}" ${LINE}/>`
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i
    s += `<circle cx="${r1(x + Math.cos(a) * r * 0.27)}" cy="${r1(y + Math.sin(a) * r * 0.27)}" r="${r1(r * 0.07)}" fill="${PAINT.cream}"/>`
  }
  return s + `<circle cx="${x}" cy="${y}" r="${r1(r * 0.15)}" fill="${heart}"/>`
}
const leaf = (x, y, len, angle, fill = PAINT.green) =>
  `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M0 0C${r1(len * 0.25)} ${r1(-len * 0.38)} ${r1(len * 0.75)} ${r1(-len * 0.3)} ${len} 0C${r1(len * 0.75)} ${r1(len * 0.3)} ${r1(len * 0.25)} ${r1(len * 0.38)} 0 0Z" fill="${fill}" ${LINE}/><path d="M${r1(len * 0.12)} 0H${r1(len * 0.82)}" stroke="${PAINT.cream}" stroke-width="2.5" stroke-linecap="round"/></g>`
const feather = (x, y, size, cx, cy) => {
  const angle = r1((Math.atan2(y - 350, x - 160) * 180) / Math.PI + 90)
  return `<path d="M160 350Q${cx} ${cy} ${x} ${y}" fill="none" stroke="${PAINT.ink}" stroke-width="10"/><path d="M160 350Q${cx} ${cy} ${x} ${y}" fill="none" stroke="${PAINT.lime}" stroke-width="5"/><g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})"><path d="M0 -36C24 -30 30 4 0 34C-30 4 -24 -30 0 -36Z" fill="${PAINT.green}" ${LINE}/><ellipse cy="-8" rx="15" ry="18" fill="${PAINT.yellow}"/><ellipse cy="-8" rx="10" ry="13" fill="${PAINT.red}"/><circle cy="-6" r="6" fill="${PAINT.ink}"/><circle cx="-2" cy="-9" r="2.2" fill="#fff"/></g>`
}
const dots = (list, fill, r = 4) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('')

function border(band = PAINT.blue, gem = PAINT.yellow, side = PAINT.pink) {
  let s = `<path d="M-2 0H300V600H-2V574H274V26H-2Z" fill="${band}"/>`
  for (let x = 0; x < 274; x += 34.25) {
    s += `<path d="M${x} 13L${x + 17} 3L${x + 34} 13L${x + 17} 23Z" fill="${gem}"/><circle cx="${x + 17}" cy="13" r="4" fill="${PAINT.red}"/>`
    s += `<path d="M${x} 600L${x + 17} 577L${x + 34} 600Z" fill="${PAINT.cream}"/>`
  }
  for (let y = 26; y < 574; y += 34.25) s += `<path d="M287 ${y}L297 ${y + 17}L287 ${y + 34}L277 ${y + 17}Z" fill="${side}"/><circle cx="287" cy="${y + 17}" r="4" fill="${PAINT.cream}"/>`
  return s + `<path d="M0 26H274V574H0" fill="none" ${LINE}/>`
}

function peacocks() {
  const arch = 'M0 48C60 44 92 72 128 66C176 58 206 74 226 108C250 136 246 170 256 206V552H0'
  return `
  <rect width="300" height="600" fill="${PAINT.deep}"/>
  ${flower(243, 62, 27, 8, PAINT.orange, PAINT.yellow, PAINT.red)}${leaf(212, 48, 42, 188, PAINT.lime)}${leaf(256, 90, 46, 78, PAINT.lime)}
  <path d="${arch}" fill="${PAINT.yellow}" ${LINE}/>
  <path d="M0 62C58 58 90 86 130 80C172 74 196 88 214 116C236 142 232 174 242 208V538H0" fill="none" stroke="${PAINT.red}" stroke-width="4" stroke-dasharray="1 11" stroke-linecap="round"/>
  ${flower(0, 116, 58, 12, PAINT.red, PAINT.orange, PAINT.deep)}
  ${leaf(48, 90, 50, -14)}${leaf(52, 128, 42, 22, PAINT.lime)}
  <path d="M0 184C16 164 40 176 34 198C30 214 12 222 0 238" fill="${PAINT.pink}" ${LINE}/><path d="M12 188C20 184 26 190 23 198" fill="none" stroke="${PAINT.cream}" stroke-width="3" stroke-linecap="round"/>
  ${feather(146, 122, 0.86, 146, 230)}${feather(196, 150, 0.95, 186, 240)}${feather(226, 212, 1, 214, 270)}${feather(222, 288, 0.94, 206, 310)}${feather(216, 356, 0.84, 190, 350)}
  <path d="M106 396L100 440M126 398L128 440" stroke="${PAINT.ink}" stroke-width="8" stroke-linecap="round"/><path d="M106 396L100 440M126 398L128 440" stroke="${PAINT.orange}" stroke-width="4" stroke-linecap="round"/>
  <path d="M62 172C62 138 106 136 108 170C110 206 104 226 134 256C174 296 190 324 172 364C152 408 98 402 82 356C66 310 88 268 78 230C72 204 62 196 62 172Z" fill="${PAINT.blue}" ${LINE}/>
  <path d="M98 204C98 228 104 244 118 260M88 226C92 252 96 268 92 290" fill="none" stroke="${PAINT.sky}" stroke-width="5" stroke-linecap="round"/>
  <path d="M100 300C130 280 168 300 174 340C158 372 118 372 104 344C98 330 96 314 100 300Z" fill="${PAINT.orange}" ${LINE}/><path d="M112 306C132 300 152 312 158 336C144 354 124 350 116 336C112 326 110 316 112 306Z" fill="${PAINT.red}" ${LINE}/><path d="M122 316C134 316 142 324 144 334" fill="none" stroke="${PAINT.cream}" stroke-width="4" stroke-linecap="round"/>
  <path d="M63 158L38 172L64 180Z" fill="${PAINT.orange}" ${LINE}/><circle cx="84" cy="164" r="9" fill="#fff" ${LINE}/><circle cx="82" cy="165" r="4" fill="${PAINT.ink}"/>
  <path d="M80 144L68 118M88 143L88 112M96 146L108 120" stroke="${PAINT.ink}" stroke-width="4"/>${dots([[67, 115], [88, 109], [109, 117]], PAINT.red, 7)}
  ${flower(0, 322, 64, 10, PAINT.pink, PAINT.red, PAINT.yellow, 18)}
  ${leaf(44, 272, 40, -50, PAINT.lime)}${leaf(52, 374, 38, 40)}
  <path d="M0 462C50 424 96 446 140 442C190 438 214 420 256 434V466C210 452 186 474 140 476C90 478 50 462 0 494" fill="${PAINT.green}" ${LINE}/>${dots([[40, 456], [74, 456], [108, 460], [142, 459], [176, 455], [210, 446], [240, 448]], PAINT.yellow, 5)}
  ${flower(110, 508, 38, 7, PAINT.sky, PAINT.blue, PAINT.yellow)}${leaf(142, 500, 40, -22, PAINT.lime)}${leaf(140, 524, 36, 24)}
  ${flower(208, 508, 34, 5, PAINT.red, PAINT.yellow, PAINT.deep, 20)}
  <path d="M0 482H40C34 500 66 516 54 542C46 560 22 560 0 560" fill="${PAINT.sky}" ${LINE}/><path d="M0 512L14 526L28 512L42 526L56 514" fill="none" stroke="${PAINT.cream}" stroke-width="5"/><path d="M0 482H40" stroke="${PAINT.red}" stroke-width="9"/>
  ${dots([[20, 262], [34, 420], [14, 406], [196, 404], [226, 408], [162, 92], [190, 104]], PAINT.red, 5)}
  ${border()}`
}

function parrots() {
  return `
  <rect width="300" height="600" fill="${PAINT.green}"/>
  ${flower(236, 68, 30, 6, PAINT.pink, PAINT.yellow, PAINT.red)}${flower(236, 532, 30, 6, PAINT.sky, PAINT.yellow, PAINT.red)}
  <path d="M0 52C90 40 190 70 222 150C250 230 250 370 222 450C190 530 90 560 0 548" fill="${PAINT.cream}" ${LINE}/>
  <path d="M0 68C84 58 176 84 206 158C232 234 232 366 206 442C176 516 84 542 0 532" fill="none" stroke="${PAINT.pink}" stroke-width="5" stroke-dasharray="1 13" stroke-linecap="round"/>
  ${leaf(66, 116, 58, -8)}${leaf(60, 160, 50, 28, PAINT.lime)}
  ${flower(0, 140, 82, 10, PAINT.red, PAINT.yellow, PAINT.deep, 18)}
  <path d="M0 250C24 214 66 238 54 280C46 310 16 328 0 350" fill="${PAINT.pink}" ${LINE}/><path d="M22 256C34 250 42 260 38 274" fill="none" stroke="${PAINT.cream}" stroke-width="5" stroke-linecap="round"/>
  <path d="M0 436C60 418 130 428 226 392" fill="none" stroke="${PAINT.ink}" stroke-width="20" stroke-linecap="round"/><path d="M0 436C60 418 130 428 226 392" fill="none" stroke="${PAINT.orange}" stroke-width="13" stroke-linecap="round"/>
  <path d="M92 225C88 170 160 160 174 212C184 254 216 290 208 350C204 388 210 440 226 492C192 476 166 440 154 404C112 382 96 336 104 286C106 262 94 248 92 225Z" fill="${PAINT.lime}" ${LINE}/>
  <path d="M172 396L212 470M184 384L216 446" stroke="${PAINT.green}" stroke-width="6" stroke-linecap="round"/>
  <path d="M130 288C172 270 208 312 198 376C164 384 132 346 130 288Z" fill="${PAINT.green}" ${LINE}/><path d="M146 302C158 326 172 346 190 358M160 296C168 316 180 330 194 340" fill="none" stroke="${PAINT.yellow}" stroke-width="5" stroke-linecap="round"/>
  <path d="M102 266C126 280 158 272 180 240" fill="none" stroke="${PAINT.ink}" stroke-width="15" stroke-linecap="round"/><path d="M102 266C126 280 158 272 180 240" fill="none" stroke="${PAINT.red}" stroke-width="9" stroke-linecap="round"/>
  <path d="M96 206C64 202 58 236 76 252C80 238 90 236 98 236Z" fill="${PAINT.red}" ${LINE}/>
  <circle cx="122" cy="212" r="12" fill="#fff" ${LINE}/><circle cx="119" cy="213" r="5.5" fill="${PAINT.ink}"/>
  <path d="M128 396L122 420M146 402L142 420" stroke="${PAINT.ink}" stroke-width="8" stroke-linecap="round"/>
  ${leaf(52, 470, 56, 14)}${leaf(46, 440, 44, -20, PAINT.lime)}
  ${flower(0, 474, 58, 8, PAINT.sky, PAINT.blue, PAINT.yellow, 22.5)}
  ${dots([[92, 92], [150, 116], [190, 176], [84, 360], [70, 384], [120, 480], [150, 492]], PAINT.red, 6)}
  ${border(PAINT.red, PAINT.yellow, PAINT.sky)}`
}

/** A fish pointing left before it is turned. */
function fish(x, y, turn, size, flip = 1) {
  let scales = ''
  for (let row = -2; row <= 2; row++)
    for (let col = 0; col < 5; col++) {
      const cx = -18 + col * 20 + (row % 2 ? 10 : 0)
      const cy = row * 15
      if (Math.abs(cy) < 46 - Math.max(0, cx - 10) * 0.55) scales += `<path d="M${cx + 8} ${cy - 9}A10 10 0 0 0 ${cx + 8} ${cy + 9}" fill="none" stroke="${(row + col) % 2 ? PAINT.yellow : PAINT.cream}" stroke-width="4" stroke-linecap="round"/>`
    }
  return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size} ${size * flip})">
  <path d="M78 0C100 -14 116 -44 136 -46C128 -18 128 18 136 46C116 44 100 14 78 0Z" fill="${PAINT.yellow}" ${LINE}/><path d="M96 0L124 -26M98 0H122M96 0L124 26" stroke="${PAINT.red}" stroke-width="4" stroke-linecap="round"/>
  <path d="M-24 -40C-6 -76 34 -70 48 -30Z" fill="${PAINT.pink}" ${LINE}/><path d="M-6 -44L4 -60M12 -42L24 -56" stroke="${PAINT.cream}" stroke-width="4" stroke-linecap="round"/>
  <path d="M-88 0C-62 -52 24 -62 86 0C24 62 -62 52 -88 0Z" fill="${PAINT.orange}" ${LINE}/>${scales}
  <path d="M-88 0C-76 -24 -54 -38 -34 -42C-22 -16 -22 16 -34 42C-54 38 -76 24 -88 0Z" fill="${PAINT.red}" ${LINE}/>
  <circle cx="-54" cy="-10" r="10" fill="#fff" ${LINE}/><circle cx="-56" cy="-10" r="4.5" fill="${PAINT.ink}"/><path d="M-84 4C-74 12 -66 12 -58 8" fill="none" stroke="${PAINT.ink}" stroke-width="3" stroke-linecap="round"/></g>`
}
function fishes() {
  let water = ''
  for (let row = 0; row < 4; row++)
    for (let i = -1; i < 6; i++) {
      const x = i * 56 + (row % 2) * 28
      const y = 470 + row * 30
      water += `<path d="M${x} ${y + 34}V${y}A28 26 0 0 1 ${x + 56} ${y}V${y + 34}Z" fill="${row % 2 ? PAINT.sky : PAINT.blue}" ${LINE}/><path d="M${x + 14} ${y + 4}A14 13 0 0 1 ${x + 42} ${y + 4}" fill="none" stroke="${PAINT.cream}" stroke-width="4" stroke-linecap="round"/>`
    }
  const lotus = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0C-50 -4 -70 -30 -74 -52C-44 -50 -20 -34 0 0C20 -34 44 -50 74 -52C70 -30 50 -4 0 0Z" fill="${PAINT.pink}" ${LINE}/><path d="M0 2C-34 -20 -40 -50 -32 -76C-14 -62 -2 -40 0 2C2 -40 14 -62 32 -76C40 -50 34 -20 0 2Z" fill="${PAINT.cream}" ${LINE}/><path d="M0 2C-20 -30 -16 -66 0 -90C16 -66 20 -30 0 2Z" fill="${PAINT.pink}" ${LINE}/></g>`
  return `
  <rect width="300" height="600" fill="#2a1259"/>
  ${dots([[96, 60], [150, 48], [196, 84], [250, 50], [246, 118], [226, 250], [256, 300], [36, 336], [250, 420]], PAINT.yellow, 5)}
  ${dots([[126, 82], [222, 60], [260, 180], [52, 190], [240, 348], [14, 340]], PAINT.sky, 7)}
  ${flower(0, 112, 72, 16, PAINT.yellow, PAINT.orange, PAINT.red, 11.25)}
  ${water}
  ${fish(150, 170, 24, 0.92)}
  ${fish(134, 366, -28, 0.92)}
  ${flower(232, 258, 22, 7, PAINT.pink, PAINT.yellow, PAINT.red)}${leaf(34, 248, 42, -20, PAINT.lime)}${leaf(34, 278, 42, 20)}${flower(0, 262, 46, 8, PAINT.pink, PAINT.yellow, PAINT.red)}
  ${lotus(0, 492, 1)}${lotus(196, 520, 0.72)}
  ${border(PAINT.orange, PAINT.cream, PAINT.green)}`
}

/** Each truck: grid size, which pairs of tiles are loose, paint, and the words on its board. */
export const LEVELS = [
  { name: 'Parrots', level: 'Easy', size: 4, pairs: [2, 6, 7, 10, 11, 14], paint: parrots, body: PAINT.green, trim: PAINT.red, board: PAINT.blue, words: 'پھر ملیں گے', tips: { 1: 'Got it. Now copy what you see on the other side.', 4: 'Two more. The parrots are nearly home.' } },
  { name: 'Peacocks', level: 'Medium', size: 6, pairs: [4, 9, 10, 11, 15, 16, 21, 22, 23, 27, 28, 34], paint: peacocks, body: PAINT.red, trim: PAINT.green, board: PAINT.green, words: 'ماں کی دعا', tips: { 1: 'Got it. The blue glow shows which tile to mirror.', 8: 'Lovely. The peacocks are coming together.' } },
  { name: 'Fish', level: 'Hard', size: 6, pairs: Array.from({ length: 18 }, (_, i) => Math.floor(i / 3) * 6 + 3 + (i % 3)), paint: fishes, body: PAINT.blue, trim: PAINT.pink, board: PAINT.deep, words: 'دیکھ مگر پیار سے', tips: { 1: 'Good start. Every pair has a loose tile here.', 9: 'Halfway there.', 15: 'Only three left.' } },
]

export const panelSvg = (level) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="600" height="600" viewBox="0 0 600 600"><defs><clipPath id="c"><rect x="-1" width="301" height="600"/></clipPath><g id="h" clip-path="url(#c)">${level.paint()}</g></defs><use xlink:href="#h" href="#h" transform="translate(300 0)"/><use xlink:href="#h" href="#h" transform="translate(300 0) scale(-1 1)"/></svg>`

/** The back of the truck. The panel sits in the gap at x 60 to 660, y 170 to 770. */
export function truckSvg({ body, trim, board, words }) {
  const both = (s) => `<g>${s}</g><g transform="translate(720 0) scale(-1 1)">${s}</g>`
  let crown = ''
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 75
    const h = 52 + 40 * Math.sin((Math.PI * i) / 8)
    crown += `<path d="M${x - 37} 122V${r1(122 - h * 0.5)}Q${x} ${r1(122 - h * 1.5)} ${x + 37} ${r1(122 - h * 0.5)}V122Z" fill="${[PAINT.red, PAINT.green, PAINT.orange, PAINT.blue, PAINT.pink][Math.abs(4 - i)]}" ${LINE}/><circle cx="${x}" cy="${r1(122 - h * 0.52)}" r="13" fill="${PAINT.yellow}" ${LINE}/><circle cx="${x}" cy="${r1(122 - h * 0.52)}" r="5" fill="${PAINT.red}"/>`
  }
  let chains = ''
  for (let i = 0; i < 15; i++) {
    const x = 66 + i * 42
    chains += `<g class="chain" style="transform-origin:${x}px 906px;animation-delay:${-i * 0.13}s"><path d="M${x} 904v${34 + (i % 2) * 10}" stroke="#d9dde2" stroke-width="4" stroke-dasharray="5 3"/><path d="M${x} ${936 + (i % 2) * 10}l8 14l-8 8l-8 -8z" fill="${i % 2 ? PAINT.yellow : PAINT.red}"/></g>`
  }
  let stripes = ''
  for (let x = 30; x < 690; x += 60) stripes += `<path d="M${x} 902L${x + 30} 862H${x + 60}L${x + 30} 902Z" fill="${PAINT.ink}"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 1000" aria-hidden="true">
  <ellipse cx="360" cy="984" rx="340" ry="14" fill="#0005"/>
  ${both(`<rect x="70" y="880" width="116" height="106" rx="16" fill="#17151b"/><path d="M92 884v98M116 884v98M140 884v98M164 884v98" stroke="#38343f" stroke-width="5"/>`)}
  ${crown}
  <rect x="22" y="118" width="676" height="748" rx="8" fill="${body}" ${LINE}/>
  <path d="M34 144H686" stroke="${PAINT.yellow}" stroke-width="22" stroke-dasharray="22 11"/><path d="M34 144H686" stroke="${trim}" stroke-width="8" stroke-dasharray="8 25" stroke-dashoffset="-7"/>
  ${both(`<path d="M41 176V764" stroke="${PAINT.cream}" stroke-width="16" stroke-dasharray="16 12"/><path d="M41 176V764" stroke="${PAINT.sky}" stroke-width="7" stroke-dasharray="7 21" stroke-dashoffset="-4.5"/>`)}
  <rect x="52" y="162" width="616" height="616" fill="${PAINT.ink}"/>
  <rect x="130" y="786" width="460" height="70" rx="35" fill="${board}" ${LINE}/>
  <text x="360" y="838" text-anchor="middle" font-family="Lalezar" font-size="46" fill="${PAINT.yellow}" stroke="${PAINT.ink}" stroke-width="5" paint-order="stroke" direction="rtl">${words}</text>
  ${both(`<g class="lamp"><circle cx="82" cy="821" r="27" fill="#ff5a3c" ${LINE}/><circle cx="82" cy="821" r="13" fill="#ffd9a8"/></g>`)}
  ${chains}
  <rect x="14" y="862" width="692" height="42" rx="6" fill="${PAINT.yellow}"/><g clip-path="inset(0)">${stripes}</g><rect x="14" y="862" width="692" height="42" rx="6" fill="none" ${LINE}/>
  </svg>`
}
