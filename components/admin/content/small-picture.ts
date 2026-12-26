/** Twice the largest size that the site shows a face in, for sharp screens */
const SIZE = 240;

/** Cuts the middle out of a photo and makes it small, so that it loads fast. Throws if the file is no picture. */
export async function toSmallSquare(file: File) {
  const picture = await createImageBitmap(file);
  const side = Math.min(picture.width, picture.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  // Faces are mostly in the upper part of a tall photo
  const top = (picture.height - side) / 3;
  const context = canvas.getContext("2d")!;
  // Behind pictures with see-through parts
  context.fillStyle = "#fff";
  context.fillRect(0, 0, SIZE, SIZE);
  context.drawImage(picture, (picture.width - side) / 2, top, side, side, 0, 0, SIZE, SIZE);
  picture.close();
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No picture"))), "image/jpeg", 0.85));
}
