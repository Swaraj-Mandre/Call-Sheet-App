// The Pauly Jr Pictures logo in the top bar. The image is a yellow circle on
// a black square, so the CSS rounds it to hide the black corners.
// Empty alt: the words "Call Sheet" sit right next to it, so a screen reader
// doesn't need to hear the logo described as well.
export default function ClapperMark({ size = 36 }) {
  return <img className="brand-logo" src="/paulyjr-logo.jpg" alt="" width={size} height={size} />
}
