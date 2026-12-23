interface Sizes {
  // Where the picture ends, counted from the top of the page.
  pictureBottom: number;
  pictureHeight: number;
  promptHeight: number;
  windowHeight: number;
}

// A floating prompt lies on the bottom edge of the window. It may hide a fifth of the picture.
export function promptMayFloat({ pictureBottom, pictureHeight, promptHeight, windowHeight }: Sizes) {
  const hidden = pictureBottom - (windowHeight - promptHeight);
  return hidden <= pictureHeight / 5;
}
