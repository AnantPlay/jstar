// swift logo.swift <res folder>   draws the TV banner, the app icon and art/icon-round.png, icon-square.png
import AppKit
func png(_ w: Int, _ h: Int, _ path: String, corner: CGFloat = 0, _ draw: () -> Void) {
    let r = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: r)
    NSBezierPath(roundedRect: NSRect(x: 0, y: 0, width: w, height: h), xRadius: corner, yRadius: corner).addClip()
    func c(_ v: Int) -> NSColor { NSColor(deviceRed: CGFloat(v >> 16) / 255, green: CGFloat(v >> 8 & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: 1) }
    NSGradient(colors: [c(0x0A9BFF), c(0x5B2BE8), c(0xB01FC4), c(0xFF1266)])!.draw(in: NSRect(x: 0, y: 0, width: w, height: h), angle: -35)
    draw(); NSGraphicsContext.current!.flushGraphics()
    try! r.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: path))
}
// Hotstar's star outline, flat and in amber. x, y = its middle, k = scale of a 900 wide drawing
func star(_ x: CGFloat, _ y: CGFloat, _ k: CGFloat) {
    let pts: [(CGFloat, CGFloat)] = [(471,33),(490,228),(815,2),(531,305),(706,418),(490,376),(387,658),(400,388),(201,445),(352,335),(78,210),(360,258),(297,147),(420,220)]
    let s = NSBezierPath(); s.lineJoinStyle = .round; s.lineWidth = 16 * k
    for (i, q) in pts.enumerated() { let p = NSPoint(x: x + (q.0 - 446) * k, y: y - (q.1 - 330) * k); if i == 0 { s.move(to: p) } else { s.line(to: p) } }
    s.close(); NSColor(deviceRed: 1, green: 0.78, blue: 0.16, alpha: 1).set(); s.fill(); s.stroke()
}
func text(_ s: String, _ font: String, _ size: CGFloat, _ x: CGFloat, _ y: CGFloat, _ alpha: CGFloat) {
    (s as NSString).draw(at: NSPoint(x: x, y: y), withAttributes: [.font: NSFont(name: font, size: size)!, .foregroundColor: NSColor(white: 1, alpha: alpha)])
}
let res = CommandLine.arguments[1]
png(640, 360, res + "/drawable-xhdpi/banner.png") {
    star(136, 186, 0.29)
    text("JStar", "AvenirNext-Bold", 132, 240, 112, 1)
    text("unofficial Hotstar player", "AvenirNext-DemiBold", 28, 248, 84, 0.9)
}
png(192, 192, res + "/drawable-xxxhdpi/icon.png") { star(96, 96, 0.225) }
let art = URL(fileURLWithPath: #filePath).deletingLastPathComponent().path
for (name, corner) in [("round", 256), ("square", 112)] as [(String, CGFloat)] {
    png(512, 512, art + "/icon-\(name).png", corner: corner) { star(234, 219, 0.51) }
}
