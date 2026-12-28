// Crops and scales the kiswah photographs the explorer uses.
// Usage: swift process.swift <input dir> <output dir>
import CoreImage
import Foundation

let args = CommandLine.arguments
let input = URL(fileURLWithPath: args[1])
let output = URL(fileURLWithPath: args[2])
let context = CIContext(options: [.workingColorSpace: CGColorSpace(name: CGColorSpace.sRGB)!])
let sRGB = CGColorSpace(name: CGColorSpace.sRGB)!

func load(_ name: String) -> CIImage {
  guard let image = CIImage(contentsOf: input.appendingPathComponent(name)) else { fatalError("cannot read \(name)") }
  return image
}

/// Crops a rectangle given in top-left pixel coordinates, then scales it to exactly w × h.
func cropScale(_ image: CIImage, x: CGFloat, top: CGFloat, width: CGFloat, height: CGFloat, to w: CGFloat, _ h: CGFloat) -> CIImage {
  let full = image.extent.height
  let rect = CGRect(x: x, y: full - top - height, width: width, height: height)
  let cropped = image.cropped(to: rect).transformed(by: CGAffineTransform(translationX: -rect.minX, y: -rect.minY))
  return cropped.transformed(by: CGAffineTransform(scaleX: w / width, y: h / height))
    .cropped(to: CGRect(x: 0, y: 0, width: w, height: h))
}

func write(_ image: CIImage, _ name: String, quality: CGFloat) {
  let url = output.appendingPathComponent(name)
  try! context.writeJPEGRepresentation(
    of: image, to: url, colorSpace: sRGB,
    options: [kCGImageDestinationLossyCompressionQuality as CIImageRepresentationOption: quality])
  print("wrote \(name) \(Int(image.extent.width))x\(Int(image.extent.height))")
}

// The door curtain (sitara): CC0 photograph, cropped to the curtain.
let sitara = cropScale(load("kiswah-2016-door.jpg"), x: 40, top: 0, width: 1203, height: 2348, to: 768, 1500)
write(sitara, "sitara.jpg", quality: 0.97)

// The dedication panel (CC0), the one piece of the embroidery's picture that is a photograph: the rest
// is drawn (make-kiswah-embroidery.sh). Kept as kiswah-dedication.webp.
write(cropScale(load("kiswah-2016-dedication.jpg"), x: 0, top: 0, width: 1873, height: 316, to: 1536, 248), "kiswah-dedication.jpg", quality: 0.97)
