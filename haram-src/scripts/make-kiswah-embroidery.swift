// Draws the gold embroidery of the kiswah (src/data/kiswah-plan.ts) into one picture: the belt's
// sixteen pieces and the row beneath it, each with its own verses, letters in raised gold thread on
// black silk, vines and the ring's middle in silver. The letters are set in Diwan Thuluth, the
// Thuluth face that comes with macOS (only the finished picture is shipped, not the font); words are
// staggered on two levels and packed until they interlock, as on the real cloth. The calligrapher's
// own composition is not copied. The dedication panel is a photograph of the real one.
//
// Run through scripts/make-kiswah-embroidery.sh.
import AppKit
import CoreText
import Foundation

// ---- the plan ---------------------------------------------------------------------------------------

struct Rect4: Decodable { let x: Int; let y: Int; let w: Int; let h: Int }
struct Piece: Decodable {
  let kind: String // belt, panel, photo, lantern, square
  let name: String
  let rect: Rect4
  let text: String
  let centreText: String?
}
struct Plan: Decodable {
  let width: Int
  let height: Int
  let outline: [[Double]]
  let pieces: [Piece]
}

let arguments = CommandLine.arguments
let plan = try! JSONDecoder().decode(Plan.self, from: Data(contentsOf: URL(fileURLWithPath: arguments[1])))
let photo = NSBitmapImageRep(data: try! Data(contentsOf: URL(fileURLWithPath: arguments[2])))!
let outputPath = arguments[3]
/// Only pieces whose name contains this are drawn (for trying things out).
let only = arguments.count > 4 ? arguments[4] : ""

/// Drawn twice as large as the picture, then scaled down.
let SS: CGFloat = 2

func require(_ ok: Bool, _ message: String) { if !ok { fatalError(message) } }

// ---- lettering --------------------------------------------------------------------------------------

let descriptor = (CTFontManagerCreateFontDescriptorsFromURL(URL(fileURLWithPath: "/System/Library/Fonts/Supplemental/Diwan Thuluth.ttf") as CFURL) as! [CTFontDescriptor])[0]
let font = CTFontCreateWithFontDescriptor(descriptor, 100, nil)
/// Letters are drawn a little taller than the face has them, as the kiswah's upright strokes are.
let STRETCH: CGFloat = 1.3

struct Word {
  let letters: CGPath
  let marks: [CGPath]
  let box: CGRect

  func narrowed(_ k: CGFloat) -> Word {
    var scale = CGAffineTransform(scaleX: k, y: 1)
    let drawn = letters.copy(using: &scale)!
    return Word(letters: drawn, marks: marks.map { $0.copy(using: &scale)! }, box: drawn.boundingBoxOfPath)
  }
}

let markScalars: Set<UInt16> = [0x064B, 0x064C, 0x064D, 0x064E, 0x064F, 0x0650, 0x0651, 0x0652]

/// Every word is shaped before the pieces are drawn side by side: the font is not shared between threads.
var shaped: [String: Word] = [:]
func shape(_ text: String) -> Word { shaped[text]! }

/// A word's outlines at 100 units to the em, its baseline at y = 0 (y up), its left edge at x = 0.
func outline(_ text: String) -> Word {
  let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: [.font: font]))
  let units = Array(text.utf16)
  let letters = CGMutablePath()
  var marks: [CGPath] = []
  for run in CTLineGetGlyphRuns(line) as! [CTRun] {
    let n = CTRunGetGlyphCount(run)
    var glyphs = [CGGlyph](repeating: 0, count: n)
    var positions = [CGPoint](repeating: .zero, count: n)
    var indices = [CFIndex](repeating: 0, count: n)
    CTRunGetGlyphs(run, CFRange(), &glyphs)
    CTRunGetPositions(run, CFRange(), &positions)
    CTRunGetStringIndices(run, CFRange(), &indices)
    let runFont = (CTRunGetAttributes(run) as NSDictionary)[kCTFontAttributeName] as! CTFont
    require(CTFontCopyPostScriptName(runFont) as String == "DiwanThuluth", "a letter of \(text) is missing from the face")
    for i in 0..<n {
      var move = CGAffineTransform(translationX: positions[i].x, y: positions[i].y)
      guard let outline = CTFontCreatePathForGlyph(runFont, glyphs[i], &move) else { continue }
      if markScalars.contains(units[indices[i]]) { marks.append(outline) } else { letters.addPath(outline) }
    }
  }
  let box = letters.boundingBoxOfPath
  var place = CGAffineTransform(scaleX: 1, y: STRETCH).translatedBy(x: -box.minX, y: 0)
  let moved = letters.copy(using: &place)!
  return Word(letters: moved, marks: marks.map { $0.copy(using: &place)! }, box: moved.boundingBoxOfPath)
}

/// A small bitmap of a path, for finding room among the words already placed.
struct Mask {
  var w = 0
  var h = 0
  var x = 0
  var y = 0
  var cells: [Bool] = []
  var filled: [(Int, Int)] = []
}

func mask(_ path: CGPath, scale: CGFloat, stroke: CGFloat) -> Mask {
  let box = path.boundingBoxOfPath
  let x0 = Int(floor(box.minX * scale)) - 2
  let y0 = Int(floor(box.minY * scale)) - 2
  let w = Int(ceil(box.maxX * scale)) + 2 - x0
  let h = Int(ceil(box.maxY * scale)) + 2 - y0
  var bytes = [UInt8](repeating: 0, count: w * h)
  bytes.withUnsafeMutableBytes { raw in
    let c = CGContext(data: raw.baseAddress, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)!
    c.translateBy(x: CGFloat(-x0), y: CGFloat(-y0))
    c.scaleBy(x: scale, y: scale)
    c.setFillColor(gray: 1, alpha: 1)
    c.setStrokeColor(gray: 1, alpha: 1)
    c.setLineWidth(stroke)
    c.addPath(path)
    c.drawPath(using: .fillStroke)
  }
  var m = Mask(w: w, h: h, x: x0, y: y0)
  // CGContext rows run from the top; cells run from the bottom.
  m.cells = (0..<(w * h)).map { bytes[(h - 1 - $0 / w) * w + $0 % w] > 110 }
  m.filled = m.cells.indices.filter { m.cells[$0] }.map { ($0 % w, $0 / w) }
  return m
}

/// How much of a word may cross letters already placed: strokes touch here and there, as on the real
/// cloth, but every word can still be read.
let CROSSING = 0.035

struct Placed {
  let word: Word
  let x: CGFloat
  let y: CGFloat
}

/// The room words may stand in: a grid of cells, true where taken.
struct Room {
  let w: Int
  let h: Int
  var taken: [Bool]
  func hits(_ m: Mask, _ dx: Int, _ dy: Int, limit: Int) -> Int {
    var count = 0
    for (cx, cy) in m.filled {
      let x = cx + m.x + dx
      let y = cy + m.y + dy
      if x < 0 || y < 0 || x >= w || y >= h { count += 6 } else if taken[y * w + x] { count += 1 }
      if count > limit { return count }
    }
    return count
  }
  mutating func take(_ m: Mask, _ dx: Int, _ dy: Int) {
    for (cx, cy) in m.filled {
      let x = cx + m.x + dx
      let y = cy + m.y + dy
      if x >= 0 && y >= 0 && x < w && y < h { taken[y * w + x] = true }
    }
  }
}

/// Packs words right to left on two levels into a field of W × H at the given letter size; nil if
/// they do not fit. `inside` tells whether a point of the field may be written on.
func pack(_ words: [Word], W: CGFloat, H: CGFloat, size: CGFloat, levels: Int, inside: (CGFloat, CGFloat) -> Bool) -> (placed: [Placed], room: Room, cell: CGFloat, left: CGFloat)? {
  let cell = H / 72
  let s = size / 100
  var room = Room(w: Int(W / cell), h: Int(H / cell), taken: [])
  room.taken = (0..<(room.w * room.h)).map { !inside((CGFloat($0 % room.w) + 0.5) * cell, (CGFloat($0 / room.w) + 0.5) * cell) }
  var placed: [Placed] = []
  var previousRight = room.w
  let low = size * 0.33
  // Small lettering keeps its two lines together instead of leaving the middle empty.
  let high = min(max(low, H - size * 0.86), low + size * 0.92)
  let lift = max(0, (H - size * 0.86 - high) / 2)
  var last = -1
  for (i, word) in words.enumerated() {
    let m = mask(word.letters, scale: s / cell, stroke: 5)
    let limit = max(2, Int(Double(m.filled.count) * CROSSING))
    var best: (x: Int, y: Int, level: Int, score: Double)?
    // A long tail or a tall letter moves its word up or down until it is inside.
    let floor = CGFloat(-m.y + 1) * cell
    let ceiling = H - CGFloat(m.y + m.h + 1) * cell
    let bases = levels == 1 ? [max(H * 0.3, floor)] : [max(low + lift, floor), max(floor, min(high + lift, ceiling))]
    for (level, base) in bases.enumerated() {
      for step in -3...3 {
        let dy = Int((base + CGFloat(step) * size * 0.045) / cell)
        // Each word begins at least a little further on than the one before it, so the order is plain.
        var x = previousRight - m.x - m.w - (i == 0 ? 0 : max(2, Int(size * 0.1 / cell)))
        let end = -m.x
        while x >= end {
          let hit = room.hits(m, x, dy, limit: limit)
          if hit <= limit { break }
          x -= 1
        }
        if x < end { continue }
        // The other level comes first, unless this one leaves much less room unused.
        let stay = level == last || (i == 0 && level == 1) ? Double(size * 0.3 / cell) : 0
        let score = Double(x) - abs(Double(step)) * 0.8 - stay
        if best == nil || score > best!.score { best = (x, dy, level, score) }
      }
    }
    guard let spot = best else { return nil }
    room.take(m, spot.x, spot.y)
    last = spot.level
    previousRight = spot.x + m.x + m.w
    placed.append(Placed(word: word, x: CGFloat(spot.x) * cell, y: CGFloat(spot.y) * cell))
  }
  let left = placed.map { $0.x + $0.word.box.minX * s }.min() ?? 0
  return (placed, room, cell, left)
}

/// The largest lettering that fits, and the words' places in it, spread to fill the field.
func fit(_ text: String, W: CGFloat, H: CGFloat, margin: CGFloat, levels: Int = 2, inside: (CGFloat, CGFloat) -> Bool) -> (letters: CGPath, marks: CGPath, size: CGFloat) {
  let words = text.split(separator: " ").map { shape(String($0)) }
  // The letters may be drawn narrower where a long verse has a short piece, as the calligrapher does.
  // Room does not shrink steadily as letters grow (they interlock differently), so every size is tried.
  var best: (size: CGFloat, worth: CGFloat, found: (placed: [Placed], room: Room, cell: CGFloat, left: CGFloat))?
  for narrow in levels == 1 ? [1] : [1, 0.9, 0.8, 0.72] as [CGFloat] {
    let drawn = narrow == 1 ? words : words.map { $0.narrowed(narrow) }
    var size = H * 0.95
    while size > H * 0.2 && size * pow(narrow, 0.8) > (best?.worth ?? 0) {
      if let found = pack(drawn, W: W, H: H, size: size, levels: levels, inside: inside) {
        best = (size, size * pow(narrow, 0.8), found)
        break
      }
      size *= 0.975
    }
  }
  require(best != nil, "no room for \(text)")
  let size = best!.size
  var (placed, room, cell, left) = best!.found
  let s = size / 100
  // Share out what is left over at the end between the words.
  let spare = max(0, left - margin)
  let letters = CGMutablePath()
  let marks = CGMutablePath()
  var spread: [(Placed, CGFloat)] = []
  for (i, p) in placed.enumerated() {
    let x = p.x - spare * CGFloat(i) / CGFloat(max(1, placed.count - 1))
    spread.append((p, x))
    letters.addPath(p.word.letters, transform: CGAffineTransform(translationX: x, y: p.y).scaledBy(x: s, y: s))
  }
  // The vowel marks go where there is room for them.
  room.taken = (0..<(room.w * room.h)).map { !inside((CGFloat($0 % room.w) + 0.5) * cell, (CGFloat($0 / room.w) + 0.5) * cell) }
  let all = mask(letters, scale: 1 / cell, stroke: cell * 0.6)
  room.take(all, 0, 0)
  for (p, x) in spread {
    for mark in p.word.marks {
      let m = mask(mark, scale: s / cell, stroke: 2)
      var spot: (Int, Int)?
      search: for r in 0...5 {
        for (ox, oy) in [(0, 0), (0, r), (0, -r), (r, 0), (-r, 0), (r, r), (-r, r)] {
          let dx = Int(x / cell) + ox
          let dy = Int(p.y / cell) + oy
          if room.hits(m, dx, dy, limit: 1) <= 1 { spot = (dx, dy); break search }
        }
      }
      guard let (dx, dy) = spot else { continue }
      room.take(m, dx, dy)
      marks.addPath(mark, transform: CGAffineTransform(translationX: CGFloat(dx) * cell, y: CGFloat(dy) * cell).scaledBy(x: s, y: s))
    }
  }
  return (letters, marks, size)
}

/// Bends a flat strip (0…W along, 0…H up) into a ring: read clockwise, the letters' heads towards the
/// middle, as the squares on the kiswah's corners have it.
func bend(_ path: CGPath, W: CGFloat, H: CGFloat, centre: CGPoint, inner: CGFloat, outer: CGFloat, start: CGFloat) -> CGPath {
  let out = CGMutablePath()
  func to(_ p: CGPoint) -> CGPoint {
    // From the strip's right-hand end, clockwise (y up: decreasing angle).
    let a = start - (W - p.x) / W * 2 * .pi
    let r = outer - p.y / H * (outer - inner)
    return CGPoint(x: centre.x + cos(a) * r, y: centre.y + sin(a) * r)
  }
  var here = CGPoint.zero
  var first = CGPoint.zero
  func line(_ b: CGPoint) {
    let n = max(1, Int(hypot(b.x - here.x, b.y - here.y) / 3))
    for k in 1...n {
      let t = CGFloat(k) / CGFloat(n)
      out.addLine(to: to(CGPoint(x: here.x + (b.x - here.x) * t, y: here.y + (b.y - here.y) * t)))
    }
    here = b
  }
  path.applyWithBlock { e in
    let p = e.pointee.points
    switch e.pointee.type {
    case .moveToPoint: out.move(to: to(p[0])); here = p[0]; first = p[0]
    case .addLineToPoint: line(p[0])
    case .addQuadCurveToPoint:
      let a = here, c = p[0], b = p[1]
      for k in 1...8 { let t = CGFloat(k) / 8, u = 1 - t; line(CGPoint(x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y)) }
    case .addCurveToPoint:
      let a = here, c = p[0], d = p[1], b = p[2]
      for k in 1...10 {
        let t = CGFloat(k) / 10, u = 1 - t
        line(CGPoint(x: u * u * u * a.x + 3 * u * u * t * c.x + 3 * u * t * t * d.x + t * t * t * b.x, y: u * u * u * a.y + 3 * u * u * t * c.y + 3 * u * t * t * d.y + t * t * t * b.y))
      }
    case .closeSubpath: line(first); out.closeSubpath()
    @unknown default: break
    }
  }
  return out
}

// ---- ornament ---------------------------------------------------------------------------------------

/// A piece being drawn: one layer of gold thread and one of silver (white on black, y up).
final class Sheet {
  let w: Int
  let h: Int
  let gold: CGContext
  let silver: CGContext
  init(w: Int, h: Int) {
    self.w = w
    self.h = h
    func layer() -> CGContext {
      let c = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)!
      c.setFillColor(gray: 0, alpha: 1)
      c.fill(CGRect(x: 0, y: 0, width: w, height: h))
      c.setFillColor(gray: 1, alpha: 1)
      c.setStrokeColor(gray: 1, alpha: 1)
      c.setLineCap(.round)
      c.setLineJoin(.round)
      return c
    }
    gold = layer()
    silver = layer()
  }
}

/// A stroke through points whose width goes from `a` to `b`.
func taper(_ c: CGContext, _ points: [CGPoint], _ a: CGFloat, _ b: CGFloat) {
  for i in 1..<points.count {
    let t = CGFloat(i) / CGFloat(points.count - 1)
    c.setLineWidth(a + (b - a) * t)
    c.move(to: points[i - 1])
    c.addLine(to: points[i])
    c.strokePath()
  }
}

/// A leaf from its base, pointing along `angle`, bowed to one side by `bow`.
func leaf(_ c: CGContext, _ base: CGPoint, _ angle: CGFloat, _ length: CGFloat, _ width: CGFloat, _ bow: CGFloat = 0) {
  let dx = cos(angle), dy = sin(angle)
  func at(_ along: CGFloat, _ across: CGFloat) -> CGPoint { CGPoint(x: base.x + dx * along - dy * across, y: base.y + dy * along + dx * across) }
  let path = CGMutablePath()
  path.move(to: base)
  path.addCurve(to: at(length, bow), control1: at(length * 0.25, width * 0.75 + bow * 0.2), control2: at(length * 0.7, width * 0.55 + bow))
  path.addCurve(to: base, control1: at(length * 0.65, -width * 0.35 + bow * 0.6), control2: at(length * 0.25, -width * 0.6))
  c.addPath(path)
  c.fillPath()
}

/// A curl: a spiral of `turns` winding in from `from` round a middle at `radius`.
func curl(_ middle: CGPoint, _ radius: CGFloat, _ from: CGFloat, _ turns: CGFloat, _ inner: CGFloat = 0.25) -> [CGPoint] {
  (0...26).map { k in
    let t = CGFloat(k) / 26
    let a = from + turns * 2 * .pi * t
    let r = radius * (1 - (1 - inner) * t)
    return CGPoint(x: middle.x + cos(a) * r, y: middle.y + sin(a) * r)
  }
}

/// The silver vine that runs above and under the belt: stems swinging up and down, each with a curl
/// at its root and a bud at its tip.
func vine(_ c: CGContext, _ x0: CGFloat, _ x1: CGFloat, _ y: CGFloat, _ half: CGFloat) {
  // An even number of stems, so that one length runs on into the next.
  let count = max(1, Int(((x1 - x0) / (half * 8.8)).rounded())) * 2
  let step = (x1 - x0) / CGFloat(count)
  c.saveGState()
  c.clip(to: CGRect(x: x0, y: y - half * 1.4, width: x1 - x0, height: half * 2.8))
  for k in -1...count {
    let s: CGFloat = k % 2 == 0 ? 1 : -1
    let x = x0 + CGFloat(k) * step
    let stem = (0...20).map { i -> CGPoint in
      let t = CGFloat(i) / 20
      return CGPoint(x: x + step * (0.1 + 1.12 * t), y: y + s * half * (0.72 * sin(.pi * (t * 1.18 + 0.02)) - 0.42 * (1 - t) + 0.12 * t))
    }
    taper(c, stem, half * 0.3, half * 0.42)
    let root = CGPoint(x: x + step * 0.24, y: y - s * half * 0.2)
    taper(c, curl(root, half * 0.56, s > 0 ? .pi * 1.05 : .pi * 0.95, s > 0 ? 0.95 : -0.95), half * 0.36, half * 0.46)
    let tip = stem[20]
    for turn in [-0.75, 0.0, 0.75] { leaf(c, CGPoint(x: tip.x - half * 0.12, y: tip.y), CGFloat(turn) - s * 0.25, half * 0.86, half * 0.46) }
    leaf(c, stem[11], s * 0.9, half * 0.75, half * 0.4)
  }
  c.restoreGState()
}

/// A corner's arabesque (gold): a flower, and stems with leaves running along both edges.
/// `u` and `v` point from the corner along its edges; `reach` is how far the stems run on each.
func arabesque(_ c: CGContext, _ corner: CGPoint, _ u: CGPoint, _ v: CGPoint, _ size: CGFloat, _ reachU: CGFloat, _ reachV: CGFloat) {
  func at(_ a: CGFloat, _ b: CGFloat) -> CGPoint { CGPoint(x: corner.x + u.x * a + v.x * b, y: corner.y + u.y * a + v.y * b) }
  let away = atan2(u.y + v.y, u.x + v.x)
  let heart = at(size * 0.34, size * 0.34)
  for k in 0..<6 { leaf(c, heart, away + CGFloat(k) * .pi / 3, size * 0.27, size * 0.17) }
  for (e, f, reach) in [(u, v, reachU), (v, u, reachV)] {
    let angle = atan2(e.y, e.x)
    let turn: CGFloat = (e.x * f.y - e.y * f.x) > 0 ? 1 : -1
    func on(_ a: CGFloat, _ b: CGFloat) -> CGPoint { CGPoint(x: corner.x + e.x * a + f.x * b, y: corner.y + e.y * a + f.y * b) }
    let count = max(1, Int(((reach - size * 0.55) / (size * 0.52)).rounded()))
    let step = (reach - size * 0.55) / CGFloat(count)
    var from = size * 0.5
    for k in 0..<count {
      let fade = 1 - 0.62 * CGFloat(k) / CGFloat(max(1, count))
      let deep = size * 0.2 * fade
      let stem = (0...16).map { i -> CGPoint in
        let t = CGFloat(i) / 16
        return on(from + step * t, size * 0.17 + deep * 0.72 * sin(.pi * t) * (k % 2 == 0 ? 1 : -1))
      }
      taper(c, stem, size * 0.055, size * 0.045)
      let ring = on(from + step * 0.5, size * 0.17 + deep * (k % 2 == 0 ? 0.05 : -0.05))
      taper(c, curl(ring, size * 0.13 * fade, angle - turn * .pi / 2, turn * 0.9), size * 0.05, size * 0.06)
      leaf(c, stem[6], angle + turn * 1.0, size * 0.24 * fade, size * 0.13 * fade)
      leaf(c, stem[12], angle + turn * 0.45, size * 0.22 * fade, size * 0.11 * fade)
      from += step
    }
    taper(c, curl(on(from + size * 0.03, size * 0.11), size * 0.085, angle - turn * .pi / 2, turn * 0.8), size * 0.05, size * 0.05)
  }
}

/// An oval frame's outline: straight along the top and bottom, its ends half ellipses `end` deep.
func oval(_ r: CGRect, _ end: CGFloat) -> CGPath {
  let k: CGFloat = 0.5523
  let p = CGMutablePath()
  let cy = r.midY, ry = r.height / 2
  p.move(to: CGPoint(x: r.minX + end, y: r.maxY))
  p.addLine(to: CGPoint(x: r.maxX - end, y: r.maxY))
  p.addCurve(to: CGPoint(x: r.maxX, y: cy), control1: CGPoint(x: r.maxX - end + end * k, y: r.maxY), control2: CGPoint(x: r.maxX, y: cy + ry * k))
  p.addCurve(to: CGPoint(x: r.maxX - end, y: r.minY), control1: CGPoint(x: r.maxX, y: cy - ry * k), control2: CGPoint(x: r.maxX - end + end * k, y: r.minY))
  p.addLine(to: CGPoint(x: r.minX + end, y: r.minY))
  p.addCurve(to: CGPoint(x: r.minX, y: cy), control1: CGPoint(x: r.minX + end - end * k, y: r.minY), control2: CGPoint(x: r.minX, y: cy - ry * k))
  p.addCurve(to: CGPoint(x: r.minX + end, y: r.maxY), control1: CGPoint(x: r.minX, y: cy + ry * k), control2: CGPoint(x: r.minX + end - end * k, y: r.maxY))
  p.closeSubpath()
  return p
}

func insideOval(_ W: CGFloat, _ H: CGFloat, _ end: CGFloat) -> (CGFloat, CGFloat) -> Bool {
  { x, y in
    if x < 0 || y < 0 || x > W || y > H { return false }
    let dx = x < end ? end - x : x > W - end ? x - (W - end) : 0
    if dx == 0 { return true }
    let a = dx / end, b = (y - H / 2) / (H / 2)
    return a * a + b * b < 1
  }
}

/// Letters in thread: a little fuller than the face draws them.
func write(_ c: CGContext, _ letters: CGPath, _ marks: CGPath, _ size: CGFloat, _ move: CGAffineTransform = .identity) {
  c.saveGState()
  c.concatenate(move)
  c.addPath(letters)
  c.setLineWidth(size * 0.034)
  c.drawPath(using: .fillStroke)
  c.addPath(marks)
  c.setLineWidth(size * 0.012)
  c.drawPath(using: .fillStroke)
  c.restoreGState()
}

// ---- the pieces -------------------------------------------------------------------------------------

func belt(_ s: Sheet, _ text: String) {
  let W = CGFloat(s.w), H = CGFloat(s.h)
  let line = H * 0.019
  // Two gold lines above and two below, a silver vine between each pair.
  for y in [0.014, 0.12, 0.88, 0.986] { s.gold.fill(CGRect(x: 0, y: H * CGFloat(y) - line / 2, width: W, height: line)) }
  for y in [0.067, 0.933] { vine(s.silver, 0, W, H * CGFloat(y), H * 0.036) }
  // The oval round the words, and silver palmettes in the corners between it and its neighbours.
  let frame = CGRect(x: H * 0.018, y: H * 0.12, width: W - H * 0.036, height: H * 0.76)
  let end = H * 0.36
  s.gold.addPath(oval(frame, end))
  s.gold.setLineWidth(line * 0.9)
  s.gold.strokePath()
  for x in [CGFloat(0), W] {
    let out: CGFloat = x == 0 ? 1 : -1
    for y in [frame.maxY, frame.minY] {
      let down: CGFloat = y == frame.maxY ? -1 : 1
      let turn = out * down
      func at(_ along: CGFloat, _ off: CGFloat) -> CGPoint { CGPoint(x: x + out * H * along, y: y + down * H * off) }
      let side: CGFloat = out > 0 ? 0 : .pi
      leaf(s.silver, at(0.05, 0.034), side + turn * 0.02, H * 0.15, H * 0.034, turn * H * 0.004)
      taper(s.silver, curl(at(0.052, 0.062), H * 0.022, side - turn * 1.6, turn * 0.8), H * 0.013, H * 0.015)
      leaf(s.silver, at(0.008, 0.075), side + turn * 0.95, H * 0.085, H * 0.026, turn * H * 0.012)
      leaf(s.silver, at(0.006, 0.12), side + turn * 1.25, H * 0.085, H * 0.024, turn * H * 0.012)
      leaf(s.silver, at(0.004, 0.17), side + turn * 1.42, H * 0.085, H * 0.02, turn * H * 0.008)
    }
  }
  let room = frame.insetBy(dx: H * 0.03, dy: H * 0.032)
  let set = fit(text, W: room.width, H: room.height, margin: H * 0.03, inside: insideOval(room.width, room.height, end * 0.92))
  write(s.gold, set.letters, set.marks, set.size, CGAffineTransform(translationX: room.minX, y: room.minY))
  print("  letters \(Int(set.size)) of \(Int(room.height))")
}

func panel(_ s: Sheet, _ text: String) {
  let W = CGFloat(s.w), H = CGFloat(s.h)
  let edge = H * 0.035
  let line = H * 0.02
  let box = CGRect(x: edge, y: edge, width: W - edge * 2, height: H - edge * 2)
  let end = H * 0.42
  // The gold edge, broken at the corners by arabesques; a silver oval inside it.
  for y in [box.minY, box.maxY] { s.gold.fill(CGRect(x: box.minX + H * 0.42, y: y - line / 2, width: box.width - H * 0.84, height: line)) }
  for x in [box.minX, box.maxX] { s.gold.fill(CGRect(x: x - line * 0.4, y: box.minY + H * 0.3, width: line * 0.8, height: box.height - H * 0.6)) }
  for (cx, cy, ux, vy) in [(box.minX, box.minY, 1, 1), (box.maxX, box.minY, -1, 1), (box.minX, box.maxY, 1, -1), (box.maxX, box.maxY, -1, -1)] as [(CGFloat, CGFloat, CGFloat, CGFloat)] {
    arabesque(s.gold, CGPoint(x: cx, y: cy), CGPoint(x: ux, y: 0), CGPoint(x: 0, y: vy), H * 0.21, H * 0.42, H * 0.32)
  }
  let frame = box.insetBy(dx: H * 0.035, dy: H * 0.045)
  s.silver.addPath(oval(frame, end))
  s.silver.setLineWidth(line * 0.95)
  s.silver.strokePath()
  let room = frame.insetBy(dx: H * 0.05, dy: H * 0.045)
  let set = fit(text, W: room.width, H: room.height, margin: H * 0.03, inside: insideOval(room.width, room.height, end * 0.9))
  write(s.gold, set.letters, set.marks, set.size, CGAffineTransform(translationX: room.minX, y: room.minY))
  print("  letters \(Int(set.size)) of \(Int(room.height))")
}

/// One line of words in a lantern, spaced by their own outlines: its middle, its baseline (from the
/// top), its size and the width it must keep to, all in fractions of the piece.
func row(_ c: CGContext, _ text: String, _ x: CGFloat, _ y: CGFloat, _ size: CGFloat, _ width: CGFloat, _ W: CGFloat, _ H: CGFloat) {
  let words = text.split(separator: " ").map { shape(String($0)) }
  let gap: CGFloat = 9
  let long = words.reduce(0) { $0 + $1.box.width } + gap * CGFloat(words.count - 1)
  let s = min(size * H / 100, width * W / long)
  var right = x * W + long * s / 2
  for word in words {
    let marks = CGMutablePath()
    for m in word.marks { marks.addPath(m) }
    let move = CGAffineTransform(translationX: right - word.box.maxX * s, y: (1 - y) * H).scaledBy(x: s, y: s * 0.86)
    write(c, word.letters, marks, 100, move)
    right -= (word.box.width + gap) * s
  }
}

func lantern(_ s: Sheet, _ name: String) {
  let W = CGFloat(s.w), H = CGFloat(s.h)
  // The frame: scrolling leaves all along the outline, a plain line inside it.
  let half = plan.outline.map { CGPoint(x: CGFloat($0[0]), y: CGFloat($0[1])) }
  func edge(_ inset: CGFloat) -> [CGPoint] {
    let right = half.map { CGPoint(x: 0.5 + $0.x * (1 - inset), y: 0.5 + (0.5 - $0.y) * (1 - inset)) }
    let left = right.dropFirst().dropLast().reversed().map { CGPoint(x: 1 - $0.x, y: $0.y) }
    return (right + left).map { CGPoint(x: $0.x * W, y: $0.y * H) }
  }
  func smooth(_ p: [CGPoint]) -> [CGPoint] {
    var out: [CGPoint] = []
    let n = p.count
    for i in 0..<n {
      let a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n]
      for k in 0..<8 {
        let t = CGFloat(k) / 8, t2 = t * t, t3 = t2 * t
        func f(_ q: (CGPoint) -> CGFloat) -> CGFloat { 0.5 * (2 * q(b) + (q(c) - q(a)) * t + (2 * q(a) - 5 * q(b) + 4 * q(c) - q(d)) * t2 + (3 * q(b) - q(a) - 3 * q(c) + q(d)) * t3) }
        out.append(CGPoint(x: f { $0.x }, y: f { $0.y }))
      }
    }
    return out
  }
  let outer = smooth(edge(0.06))
  let inner = smooth(edge(0.16))
  s.gold.setLineWidth(H * 0.02)
  s.gold.addLines(between: outer)
  s.gold.closePath()
  s.gold.strokePath()
  let n = outer.count
  // Leaves run down both sides from the tip, their points turned outwards.
  for k in stride(from: 4, to: n / 2 - 2, by: 9) {
    for (i, j, turn) in [(k, k + 1, -1), (n - k, n - k - 1, 1)] as [(Int, Int, CGFloat)] {
      let p = outer[i % n], q = outer[j % n]
      let along = atan2(q.y - p.y, q.x - p.x)
      leaf(s.gold, p, along + turn * 0.34, H * 0.1, H * 0.042)
      leaf(s.gold, p, along - turn * 0.42, H * 0.055, H * 0.022)
    }
  }
  leaf(s.gold, CGPoint(x: W / 2, y: H * 0.93), .pi / 2, H * 0.068, H * 0.05)
  leaf(s.gold, CGPoint(x: W / 2, y: H * 0.07), -.pi / 2, H * 0.066, H * 0.05)
  if name == "hamd" {
    s.silver.setLineWidth(H * 0.014)
    s.silver.addLines(between: inner)
    s.silver.closePath()
    s.silver.strokePath()
  }
  switch name {
  case "rahman":
    row(s.gold, "يَا رَحِيمُ", 0.5, 0.48, 0.32, 0.56, W, H)
    row(s.gold, "يَا رَحْمَنُ", 0.5, 0.715, 0.34, 0.66, W, H)
  case "hayy":
    row(s.gold, "يَا قَيُّومُ", 0.5, 0.48, 0.32, 0.56, W, H)
    row(s.gold, "يَا حَيُّ", 0.5, 0.71, 0.36, 0.62, W, H)
  case "hamd":
    row(s.gold, "لِلَّهِ", 0.5, 0.33, 0.25, 0.3, W, H)
    row(s.gold, "الْحَمْدُ رَبِّ", 0.51, 0.545, 0.23, 0.62, W, H)
    row(s.gold, "الْعَالَمِينَ", 0.51, 0.77, 0.24, 0.52, W, H)
  default:
    row(s.gold, "اللَّهُ", 0.5, 0.46, 0.38, 0.4, W, H)
    row(s.gold, "أَكْبَرُ", 0.52, 0.735, 0.36, 0.56, W, H)
  }
}

func square(_ s: Sheet, _ text: String, _ middle: String) {
  let W = CGFloat(s.w), H = CGFloat(s.h)
  let edge = H * 0.03
  let line = H * 0.016
  for y in [edge, H - edge] { s.gold.fill(CGRect(x: W * 0.32, y: y - line / 2, width: W * 0.36, height: line)) }
  for x in [edge, W - edge] { s.gold.fill(CGRect(x: x - line / 2, y: H * 0.32, width: line, height: H * 0.36)) }
  for (cx, cy, ux, vy) in [(edge, edge, 1, 1), (W - edge, edge, -1, 1), (edge, H - edge, 1, -1), (W - edge, H - edge, -1, -1)] as [(CGFloat, CGFloat, CGFloat, CGFloat)] {
    arabesque(s.gold, CGPoint(x: cx, y: cy), CGPoint(x: ux, y: 0), CGPoint(x: 0, y: vy), H * 0.21, H * 0.36, H * 0.36)
  }
  // The sura, clockwise from the lower right, round the basmala in silver.
  let c = CGPoint(x: W / 2, y: H / 2)
  let outer = H * 0.425, inner = H * 0.15
  let strip = CGSize(width: 2 * .pi * (outer * 0.66 + inner * 0.34), height: outer - inner)
  let set = fit(text, W: strip.width, H: strip.height, margin: strip.width * 0.012, levels: 1, inside: { x, y in x >= 0 && y >= 0 && x <= strip.width && y <= strip.height })
  let start: CGFloat = -.pi * 0.16
  func ring(_ p: CGPath) -> CGPath { bend(p, W: strip.width, H: strip.height, centre: c, inner: inner, outer: outer, start: start) }
  write(s.gold, ring(set.letters), ring(set.marks), set.size)
  let r = H * 0.132
  let disc = CGSize(width: r * 2, height: r * 2)
  let basmala = fit(middle, W: disc.width, H: disc.height, margin: 0, inside: { x, y in hypot(x - r, y - r) < r })
  write(s.silver, basmala.letters, basmala.marks, basmala.size, CGAffineTransform(translationX: c.x - r, y: c.y - r))
}

/// A length of gold edging: a vine between two lines.
func edging(_ s: Sheet) {
  let W = CGFloat(s.w), H = CGFloat(s.h)
  let lines: [CGFloat] = [0.04, 0.86]
  for y in lines { s.gold.fill(CGRect(x: 0, y: H * y, width: W, height: H * 0.1)) }
  vine(s.gold, 0, W, H / 2, H * 0.24)
}

/// The piece round the Mizab: stems and flowers spreading from its middle, in a double border.
func mizab(_ s: Sheet) {
  let W = CGFloat(s.w), H = CGFloat(s.h)
  let edge = H * 0.05
  let rules: [CGFloat] = [edge, H - edge, H * 0.2, H * 0.8]
  for y in rules { s.gold.fill(CGRect(x: edge, y: y - H * 0.012, width: W - edge * 2, height: H * 0.024)) }
  for x in [edge, W - edge] { s.gold.fill(CGRect(x: x - H * 0.012, y: edge, width: H * 0.024, height: H - edge * 2)) }
  let vines: [CGFloat] = [H * 0.125, H * 0.875]
  for y in vines { vine(s.silver, edge * 1.4, W - edge * 1.4, y, H * 0.045) }
  let middle = CGPoint(x: W / 2, y: H / 2)
  for k in 0..<8 {
    let turn: CGFloat = CGFloat(k) * CGFloat.pi / 4
    leaf(s.gold, middle, turn, H * 0.2, H * 0.1)
    leaf(s.silver, middle, turn + CGFloat.pi / 8, H * 0.1, H * 0.05)
  }
  // Leafy stems run in from the inner border's corners towards the flower.
  let left = edge * 1.5, right = W - edge * 1.5, low = H * 0.22, high = H * 0.78
  let corners: [(CGPoint, CGFloat, CGFloat)] = [
    (CGPoint(x: left, y: low), 1, 1), (CGPoint(x: right, y: low), -1, 1), (CGPoint(x: left, y: high), 1, -1), (CGPoint(x: right, y: high), -1, -1),
  ]
  for (corner, u, v) in corners { arabesque(s.gold, corner, CGPoint(x: u, y: 0), CGPoint(x: 0, y: v), H * 0.27, W * 0.4, H * 0.27) }
}

// ---- thread -----------------------------------------------------------------------------------------

/// Distance to the nearest cell outside the shape (Felzenszwalb and Huttenlocher), in cells.
func distance(_ inside: [Float], _ w: Int, _ h: Int) -> [Float] {
  let far: Float = 1e12
  var f = inside.map { $0 > 0.5 ? far : 0 }
  func pass(_ d: inout [Float], _ n: Int) {
    var v = [Int](repeating: 0, count: n)
    var z = [Float](repeating: 0, count: n + 1)
    var out = [Float](repeating: 0, count: n)
    var k = 0
    z[0] = -far
    z[1] = far
    for q in 1..<n {
      var s: Float
      repeat {
        let p = v[k]
        s = ((d[q] + Float(q * q)) - (d[p] + Float(p * p))) / Float(2 * q - 2 * p)
        if s <= z[k] { k -= 1 } else { break }
      } while k >= 0
      k += 1
      v[k] = q
      z[k] = s
      z[k + 1] = far
    }
    k = 0
    for q in 0..<n {
      while z[k + 1] < Float(q) { k += 1 }
      let p = v[k]
      out[q] = Float((q - p) * (q - p)) + d[p]
    }
    d = out
  }
  var column = [Float](repeating: 0, count: h)
  for x in 0..<w {
    for y in 0..<h { column[y] = f[y * w + x] }
    pass(&column, h)
    for y in 0..<h { f[y * w + x] = column[y] }
  }
  var row = [Float](repeating: 0, count: w)
  for y in 0..<h {
    for x in 0..<w { row[x] = f[y * w + x] }
    pass(&row, w)
    for x in 0..<w { f[y * w + x] = row[x] }
  }
  return f.map { sqrt($0) }
}

struct Colour { let r: Float; let g: Float; let b: Float }
let SILK = Colour(r: 0.05, g: 0.047, b: 0.044)
let GOLD_LOW = Colour(r: 0.4, g: 0.24, b: 0.04)
let GOLD_HIGH = Colour(r: 1, g: 0.79, b: 0.36)
let SILVER_LOW = Colour(r: 0.36, g: 0.36, b: 0.39)
let SILVER_HIGH = Colour(r: 0.95, g: 0.95, b: 0.96)

/// Thread laid over padding: each shape rises to a rounded ridge, its stitches crossing it aslant,
/// lit from above. Returns coverage and brightness for each cell.
func stitch(_ c: CGContext, _ w: Int, _ h: Int, ridge: Float) -> (cover: [Float], shine: [Float]) {
  let data = c.data!.assumingMemoryBound(to: UInt8.self)
  let stride = c.bytesPerRow
  var cover = [Float](repeating: 0, count: w * h)
  for y in 0..<h { for x in 0..<w { cover[y * w + x] = Float(data[y * stride + x]) / 255 } }
  let d = distance(cover, w, h)
  let height = d.map { v -> Float in let t = min(1, v / ridge); return sqrt(max(0, 1 - (1 - t) * (1 - t))) }
  var shine = [Float](repeating: 0, count: w * h)
  for y in 1..<(h - 1) {
    for x in 1..<(w - 1) where cover[y * w + x] > 0.02 {
      let i = y * w + x
      let gx = (height[i + 1] - height[i - 1]) * 0.5
      let gy = (height[i + w] - height[i - w]) * 0.5
      let g = sqrt(gx * gx + gy * gy)
      // Rows run down the picture, so light from above brightens slopes that face up.
      let lit = (gx * 0.45 + gy * 0.9) * ridge * 0.34
      // The stitches: fine ridges running across the shape, slanted.
      let across = g > 0.004 ? (-gy * Float(x) + gx * Float(y)) / g : Float(x) * 0.7 + Float(y) * 0.7
      let twist = sin((across + d[i] * 0.9) * 2 * .pi / 7.5) * 0.09
      shine[i] = min(1, max(0, 0.36 + 0.34 * height[i] + lit + twist))
    }
  }
  return (cover, shine)
}

func mix(_ a: Colour, _ b: Colour, _ t: Float) -> Colour { Colour(r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t) }

// ---- the picture ------------------------------------------------------------------------------------

var picture = [Colour](repeating: SILK, count: plan.width * plan.height)
let lock = NSLock()

func finish(_ s: Sheet, _ r: Rect4) {
  let w = s.w, h = s.h
  let gold = stitch(s.gold, w, h, ridge: Float(SS) * 5.2)
  let silver = stitch(s.silver, w, h, ridge: Float(SS) * 3.6)
  var fine = [Colour](repeating: SILK, count: w * h)
  for i in 0..<(w * h) {
    var c = mix(SILK, mix(SILVER_LOW, SILVER_HIGH, silver.shine[i]), silver.cover[i])
    c = mix(c, mix(GOLD_LOW, GOLD_HIGH, gold.shine[i]), gold.cover[i])
    fine[i] = c
  }
  let n = Int(SS)
  lock.lock()
  for y in 0..<r.h {
    for x in 0..<r.w {
      var sum = (Float(0), Float(0), Float(0))
      for sy in 0..<n {
        for sx in 0..<n {
          let c = fine[(y * n + sy) * w + x * n + sx]
          sum.0 += c.r; sum.1 += c.g; sum.2 += c.b
        }
      }
      let k = Float(n * n)
      picture[(r.y + y) * plan.width + r.x + x] = Colour(r: sum.0 / k, g: sum.1 / k, b: sum.2 / k)
    }
  }
  lock.unlock()
}

/// The dedication: the photograph's bottom row, its gold and its silver told apart by colour and
/// stitched like the other pieces.
func dedication(_ s: Sheet) {
  let top = photo.pixelsHigh - 248
  let wide = photo.pixelsWide
  var bright = [Float](repeating: 0, count: wide * 248)
  var warm = [Float](repeating: 0, count: wide * 248)
  for y in 0..<248 {
    for x in 0..<wide {
      let c = photo.colorAt(x: x, y: top + y)!
      let r = Float(c.redComponent), g = Float(c.greenComponent), b = Float(c.blueComponent)
      bright[y * wide + x] = 0.2126 * r + 0.7152 * g + 0.0722 * b
      warm[y * wide + x] = r - b
    }
  }
  let gold = s.gold.data!.assumingMemoryBound(to: UInt8.self), silver = s.silver.data!.assumingMemoryBound(to: UInt8.self)
  for y in 0..<s.h {
    for x in 0..<s.w {
      let fx = min(Float(wide) - 1.001, Float(x) * Float(wide) / Float(s.w)), fy = min(246.99, Float(y) * 248 / Float(s.h))
      let i = Int(fy) * wide + Int(fx), u = fx - floor(fx), v = fy - floor(fy)
      func at(_ m: [Float]) -> Float { (m[i] * (1 - u) + m[i + 1] * u) * (1 - v) + (m[i + wide] * (1 - u) + m[i + wide + 1] * u) * v }
      let cover = min(1, max(0, (at(bright) - 0.4) / 0.12))
      let isGold = at(warm) > 0.13
      (isGold ? gold : silver)[y * s.gold.bytesPerRow + x] = UInt8(cover * 255)
    }
  }
}

let work = plan.pieces.filter { only.isEmpty || $0.name.contains(only) }
let lanternWords = ["يَا", "رَحِيمُ", "رَحْمَنُ", "قَيُّومُ", "حَيُّ", "لِلَّهِ", "الْحَمْدُ", "رَبِّ", "الْعَالَمِينَ", "اللَّهُ", "أَكْبَرُ"]
var allWords = lanternWords
for piece in work where piece.kind != "photo" {
  let texts: [String] = [piece.text, piece.centreText ?? ""]
  for text in texts { for word in text.split(separator: " ") { allWords.append(String(word)) } }
}
for word in allWords where shaped[word] == nil { shaped[word] = outline(word) }
let queue = OperationQueue()
queue.maxConcurrentOperationCount = 4
for piece in work {
  queue.addOperation {
    let sheet = Sheet(w: piece.rect.w * Int(SS), h: piece.rect.h * Int(SS))
    switch piece.kind {
    case "photo": dedication(sheet)
    case "edging": edging(sheet)
    case "mizab": mizab(sheet)
    case "belt": belt(sheet, piece.text)
    case "panel": panel(sheet, piece.text)
    case "lantern": lantern(sheet, piece.name)
    default: square(sheet, piece.text, piece.centreText!)
    }
    finish(sheet, piece.rect)
    print(piece.name)
  }
}
queue.waitUntilAllOperationsAreFinished()

let out = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: plan.width, pixelsHigh: plan.height, bitsPerSample: 8, samplesPerPixel: 3, hasAlpha: false, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: plan.width * 3, bitsPerPixel: 24)!
let bytes = out.bitmapData!
for (i, c) in picture.enumerated() {
  bytes[i * 3] = UInt8(max(0, min(255, c.r * 255 + 0.5)))
  bytes[i * 3 + 1] = UInt8(max(0, min(255, c.g * 255 + 0.5)))
  bytes[i * 3 + 2] = UInt8(max(0, min(255, c.b * 255 + 0.5)))
}
try! out.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: outputPath))
print("wrote \(outputPath)")
