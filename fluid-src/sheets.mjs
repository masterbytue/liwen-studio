// Build-time only: the three "annotated manuscript" drawings as inline SVG, so the
// case art is visible even with scripts switched off. The page script paints the same
// image into a high-resolution canvas and hands that to WebGL as a texture.
//
// The drawing below is written in canvas-2D style; svgContext() records the calls
// and replays them as SVG.
const W = 720
const H = 900
const round = (value) => String(Math.round(value * 100) / 100)

function svgContext() {
  const root = { transform: "", children: [] }
  let group = root
  let state = { x: 0, y: 0, angle: 0, fill: "#000", stroke: "#000", width: 1, cap: "butt", shadow: false }
  const stack = []
  let path = []
  const shadow = () => (state.shadow ? ' filter="url(#sheet-shadow)"' : "")
  const emit = (markup) => group.children.push(markup)
  const context = {
    tree: () => root,
    save() {
      stack.push({ state: { ...state }, group })
      group = { transform: "", children: [] }
      stack[stack.length - 1].group.children.push(group)
    },
    restore() {
      const frame = stack.pop()
      group.transform = `translate(${round(state.x - frame.state.x)} ${round(state.y - frame.state.y)}) rotate(${round((state.angle * 180) / Math.PI)})`
      group = frame.group
      state = frame.state
    },
    translate(dx, dy) {
      state.x += dx
      state.y += dy
    },
    rotate(angle) {
      state.angle += angle
    },
    clearRect() {},
    fillRect(x, y, width, height) {
      emit(`<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}" fill="${state.fill}"${shadow()}/>`)
    },
    strokeRect(x, y, width, height) {
      emit(`<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}" fill="none" stroke="${state.stroke}" stroke-width="${state.width}"/>`)
    },
    beginPath() {
      path = []
    },
    closePath() {
      path.push("Z")
    },
    moveTo(x, y) {
      path.push(`M${round(x)} ${round(y)}`)
    },
    lineTo(x, y) {
      path.push(`L${round(x)} ${round(y)}`)
    },
    bezierCurveTo(a, b, c, d, x, y) {
      path.push(`C${round(a)} ${round(b)} ${round(c)} ${round(d)} ${round(x)} ${round(y)}`)
    },
    ellipse(x, y, rx, ry, rotation) {
      const tilt = round((rotation * 180) / Math.PI)
      path.push(`M${round(x + rx)} ${round(y)}A${round(rx)} ${round(ry)} ${tilt} 1 1 ${round(x - rx)} ${round(y)}A${round(rx)} ${round(ry)} ${tilt} 1 1 ${round(x + rx)} ${round(y)}`)
    },
    arc(x, y, r) {
      path.push(`M${round(x + r)} ${round(y)}A${round(r)} ${round(r)} 0 1 1 ${round(x - r)} ${round(y)}A${round(r)} ${round(r)} 0 1 1 ${round(x + r)} ${round(y)}`)
    },
    fill() {
      emit(`<path d="${path.join("")}" fill="${state.fill}"${shadow()}/>`)
    },
    stroke() {
      emit(`<path d="${path.join("")}" fill="none" stroke="${state.stroke}" stroke-width="${state.width}" stroke-linecap="${state.cap}"/>`)
    },
  }
  Object.defineProperty(context, "fillStyle", {
    get: () => state.fill,
    set: (value) => (state.fill = value),
  })
  Object.defineProperty(context, "strokeStyle", {
    get: () => state.stroke,
    set: (value) => (state.stroke = value),
  })
  Object.defineProperty(context, "lineWidth", {
    get: () => state.width,
    set: (value) => (state.width = value),
  })
  Object.defineProperty(context, "lineCap", {
    get: () => state.cap,
    set: (value) => (state.cap = value),
  })
  Object.defineProperty(context, "shadowColor", {
    get: () => (state.shadow ? "rgba(20, 18, 24, 0.3)" : "transparent"),
    set: (value) => (state.shadow = !!value && value !== "transparent" && !/^rgba\(.+,\s*0\)$/.test(value)),
  })
  return context
}

const render = (node) => node.children.map((child) => (typeof child === "string" ? child : `<g transform="${child.transform}">${render(child)}</g>`)).join("")

// A page of writing, with the cinnabar marks each service leaves on it.
function drawSheet(ctx, kind) {
  const w = W
  const h = H
  // 固定种子的伪随机数，每次画出来都一样。
  let seed = kind === "polish" ? 7 : kind === "tutor" ? 19 : 31
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
  const cinnabar = "#d8401f"
  const inkLine = "#cfc8b8"
  const inkDark = "#8f8a7e"
  const pageW = w * 0.76
  const pageH = h * 0.86

  const tilt = kind === "tutor" ? 0.03 : -0.026
  ctx.save()
  ctx.translate(w / 2, h / 2)
  ctx.rotate(tilt)
  ctx.shadowColor = "rgba(20, 18, 24, 0.3)"
  ctx.fillStyle = kind === "tutor" ? "#fbf6e9" : "#fcf9f2"
  ctx.fillRect(-pageW / 2, -pageH / 2, pageW, pageH)
  ctx.restore()

  ctx.save()
  ctx.translate(w / 2, h / 2)
  ctx.rotate(tilt)
  const left = -pageW / 2 + pageW * 0.1
  const right = pageW / 2 - pageW * 0.1
  const line = (y, x0, x1, color, thick) => {
    ctx.fillStyle = color
    ctx.fillRect(x0, y, x1 - x0, thick)
  }
  // 稿眉：标题与作者
  line(-pageH * 0.4, left, right - pageW * 0.34, inkDark, 9)
  line(-pageH * 0.4 + 22, left, left + pageW * 0.3, inkLine, 5)
  const bodyTop = -pageH * 0.33
  const rowPitch = pageH * 0.036
  // 正文：一行行的字，用长短不一的细条表示。
  let y = bodyTop
  const rows = Math.floor((pageH * 0.72) / rowPitch)
  const ends = []
  for (let row = 0; row < rows; row++) {
    const paragraph = row % 6 === 5
    const end = paragraph ? left + pageW * (0.3 + random() * 0.3) : right
    line(y, left, end, inkLine, 4)
    ends.push({ y, end, row })
    y += rowPitch
  }
  ctx.lineCap = "round"
  if (kind === "polish") {
    // 润色：划掉几处、补上几笔，页边写批语。
    ctx.strokeStyle = cinnabar
    ctx.lineWidth = 3.5
    ;[3, 8, 14, 18].forEach((rowIndex, i) => {
      const r = ends[rowIndex]
      const x0 = left + pageW * (0.12 + i * 0.05)
      ctx.beginPath()
      ctx.moveTo(x0, r.y + 2)
      ctx.lineTo(x0 + pageW * 0.16, r.y + 2)
      ctx.stroke()
      // 行间补写的几个小字
      for (let k = 0; k < 3; k++) line(r.y - rowPitch * 0.45, x0 + k * 14, x0 + k * 14 + 8, cinnabar, 3)
    })
    // 圈出一处
    const focus = ends[11]
    ctx.beginPath()
    ctx.ellipse(left + pageW * 0.38, focus.y + 2, pageW * 0.15, rowPitch * 0.62, -0.03, 0, Math.PI * 2)
    ctx.stroke()
    // 页边批注
    for (let k = 0; k < 4; k++) line(bodyTop + rowPitch * (3 + k * 0.55), right - pageW * 0.19, right - pageW * (0.02 + random() * 0.05), cinnabar, 3)
    ctx.beginPath()
    ctx.moveTo(right - pageW * 0.21, bodyTop + rowPitch * 2.4)
    ctx.lineTo(right - pageW * 0.235, bodyTop + rowPitch * 2.4)
    ctx.lineTo(right - pageW * 0.235, bodyTop + rowPitch * 6.2)
    ctx.lineTo(right - pageW * 0.21, bodyTop + rowPitch * 6.2)
    ctx.stroke()
  } else if (kind === "check") {
    // 查重：重复的段落被框出来，旁边是改写后的版本。
    ctx.fillStyle = "rgba(216, 64, 31, 0.2)"
    ;[2, 3, 9, 10, 17].forEach((rowIndex) => {
      const r = ends[rowIndex]
      ctx.fillRect(left - 5, r.y - 4, r.end - left + 10, 12)
    })
    ctx.strokeStyle = cinnabar
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(ends[10].end + 14, ends[10].y + 2)
    ctx.bezierCurveTo(ends[10].end + 50, ends[10].y + 2, right - 20, ends[14].y - 6, right - 12, ends[14].y + 2)
    ctx.stroke()
    for (let k = 0; k < 3; k++) line(ends[14].y + rowPitch * (k * 0.5) + 2, left + pageW * 0.52, right - 6, cinnabar, 3)
  } else {
    // 辅导：一张知识脉络图，中心向外分出几个节点。
    const cx = left + pageW * 0.36
    const cy = bodyTop + pageH * 0.26
    const nodes = [
      [0.1, -0.1],
      [0.3, -0.16],
      [0.36, 0.03],
      [0.16, 0.1],
    ]
    ctx.strokeStyle = cinnabar
    ctx.lineWidth = 3
    nodes.forEach(([dx, dy]) => {
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + pageW * dx, cy + pageH * dy)
      ctx.stroke()
    })
    ctx.beginPath()
    ctx.arc(cx, cy, pageW * 0.075, 0, Math.PI * 2)
    ctx.stroke()
    ctx.strokeStyle = "#4a5062"
    ctx.lineWidth = 2.5
    nodes.forEach(([dx, dy]) => {
      ctx.beginPath()
      ctx.arc(cx + pageW * dx, cy + pageH * dy, pageW * 0.052, 0, Math.PI * 2)
      ctx.stroke()
    })
  }
  // 落款处的一枚朱印
  ctx.strokeStyle = cinnabar
  ctx.lineWidth = 4
  const sealSize = pageW * 0.085
  const sealX = right - sealSize - pageW * 0.02
  const sealY = pageH / 2 - sealSize - pageH * 0.07
  ctx.strokeRect(sealX, sealY, sealSize, sealSize)
  ctx.beginPath()
  ctx.moveTo(sealX + sealSize * 0.28, sealY + sealSize * 0.2)
  ctx.lineTo(sealX + sealSize * 0.28, sealY + sealSize * 0.8)
  ctx.moveTo(sealX + sealSize * 0.72, sealY + sealSize * 0.2)
  ctx.lineTo(sealX + sealSize * 0.72, sealY + sealSize * 0.8)
  ctx.moveTo(sealX + sealSize * 0.18, sealY + sealSize * 0.5)
  ctx.lineTo(sealX + sealSize * 0.82, sealY + sealSize * 0.5)
  ctx.stroke()
  ctx.restore()
}

export function sheetSvg(kind) {
  const context = svgContext()
  drawSheet(context, kind)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><filter id="sheet-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="20" stdDeviation="22" flood-color="#141218" flood-opacity="0.3"/></filter></defs>${render(context.tree())}</svg>`
}

export function sheetDataUrl(kind) {
  return "data:image/svg+xml;base64," + Buffer.from(sheetSvg(kind), "utf8").toString("base64")
}
