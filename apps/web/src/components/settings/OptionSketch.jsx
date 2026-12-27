import { PORTFOLIO } from "../../data/portfolio";
import HeroSketch from "./HeroSketch";

// A small drawing for each option that changes the shape of something, on a page of 96 by 60. "is-fill" is
// what the choice is about, a plain shape is the page around it and "is-line" is a movement.

const Box = ({ at: [x, y, width, height], r = 3, ...rest }) => <rect x={x} y={y} width={width} height={height} rx={r} {...rest} />;
const Page = () => <Box at={[1, 1, 94, 58]} r={6} className="is-page" />;
const Arrow = ({ d }) => <path className="is-line" d={d} />;
const boxes = (list, className) => list.map((at) => <Box key={at.join()} at={at} className={className} />);

// Head and shoulders, as a shape and as dots.
const PERSON = "M48 12a10 11 0 1 1-.1 0ZM27 52c2-12 10-16 21-16s19 4 21 16Z";
const PERSON_DOTS = [
  [48, 12], [42, 14], [54, 14], [39, 19], [45, 19], [51, 19], [57, 19], [40, 25], [48, 25], [56, 25], [43, 31], [48, 33], [53, 31],
  [38, 38], [48, 39], [58, 38], [32, 43], [40, 44], [48, 45], [56, 44], [64, 43], [29, 50], [37, 51], [45, 51], [53, 51], [61, 51], [68, 50],
  [20, 16], [76, 20], [14, 34], [82, 38], [24, 28], [72, 8],
];

const SKETCHES = {
  "experience.menu": {
    side: <><Page /><Box at={[6, 9, 11, 42]} r={5.5} className="is-fill" />{[17, 25, 33, 41].map((y) => <circle key={y} cx="11.5" cy={y} r="2" />)}{boxes([[25, 11, 62, 10], [25, 27, 29, 22], [58, 27, 29, 22]])}</>,
    top: <><Page /><Box at={[8, 6, 80, 9]} r={4.5} className="is-fill" />{[56, 64, 72, 80].map((x) => <circle key={x} cx={x} cy="10.5" r="1.8" />)}{boxes([[9, 22, 78, 9], [9, 36, 37, 16], [50, 36, 37, 16]])}</>,
  },
  "experience.portrait": {
    dots: <><Page />{PERSON_DOTS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" className="is-dot" />)}</>,
    plain: <><Page /><path className="is-fill" d={PERSON} /></>,
    off: <><Page />{boxes([[20, 18, 56, 7], [28, 31, 40, 5], [38, 42, 20, 7]])}</>,
  },
  "experience.projects": {
    round: <><Page /><ellipse className="is-line" cx="48" cy="31" rx="42" ry="9" /><path d="M8 22l16-4v24l-16-4zM88 22l-16-4v24l16-4z" /><Box at={[27, 11, 42, 38]} className="is-fill" /></>,
    deck: <><Page /><Box at={[6, 7, 84, 46]} className="is-fill" />{boxes([[48, 33, 11, 15], [62, 33, 11, 15], [76, 33, 11, 15]])}</>,
    stack: <><Page />{boxes([[14, 8, 68, 24], [11, 15, 74, 26]])}<Box at={[8, 23, 80, 29]} className="is-fill" /></>,
  },
  "experience.results": {
    scores: <><Page /><circle className="is-fill" cx="18" cy="30" r="9" />{[14, 24, 34, 44].map((y) => <path key={y} className="is-line" d={`M36 ${y}h${50 - (y % 7) * 3}`} />)}</>,
    cards: <><Page />{boxes([[8, 11, 24, 37], [36, 11, 24, 37], [64, 11, 24, 37]], "is-fill")}</>,
  },
  "experience.reveal": {
    stand: <><path className="is-fill" d="M26 38h44l8 12H18z" /><Arrow d="M48 32V12m-5 5 5-5 5 5" /></>,
    swing: <><path className="is-fill" d="M30 12l30-6v48l-30-6z" /><Arrow d="M68 14c12 8 12 24 0 32m1-7-1 7 7-1" /></>,
    rise: <><Box at={[26, 28, 44, 26]} className="is-fill" /><Arrow d="M48 22V6m-5 5 5-5 5 5" /></>,
    unfold: <><Box at={[22, 7, 52, 14]} className="is-fill" /><Box at={[22, 21, 52, 30]} /><Arrow d="M48 27v18m-5-5 5 5 5-5" /></>,
    grow: <><Box at={[14, 6, 68, 48]} /><Box at={[34, 20, 28, 20]} className="is-fill" /><Arrow d="M30 17l-10-7m0 6v-6h6M66 43l10 7m0-6v6h-6" /></>,
  },
  "experience.page": {
    depth: <><Box at={[26, 8, 44, 26]} /><Box at={[16, 20, 64, 34]} className="is-fill" /></>,
    slide: <><Box at={[4, 12, 40, 36]} /><Box at={[50, 12, 42, 36]} className="is-fill" /><Arrow d="M78 30H58m5-5-5 5 5 5" /></>,
    wipe: <><Box at={[14, 8, 68, 46]} /><Box at={[14, 8, 68, 22]} className="is-fill" /><Arrow d="M48 35v13m-5-5 5 5 5-5" /></>,
    iris: <><Box at={[14, 6, 68, 48]} /><circle className="is-fill" cx="48" cy="30" r="15" /></>,
    fade: <><Box at={[14, 8, 48, 36]} /><Box at={[34, 16, 48, 36]} className="is-fill" opacity="0.5" /></>,
  },
  "cardUI.cardLayout": {
    rail: <>{boxes([[-6, 12, 24, 36], [76, 12, 24, 36]])}{boxes([[22, 12, 24, 36], [50, 12, 24, 36]], "is-fill")}</>,
    grid: boxes([[8, 6, 24, 22], [36, 6, 24, 22], [64, 6, 24, 22], [8, 32, 24, 22], [36, 32, 24, 22], [64, 32, 24, 22]], "is-fill"),
    mosaic: boxes([[8, 6, 38, 48], [50, 6, 38, 20], [50, 30, 17, 24], [71, 30, 17, 24]], "is-fill"),
    editorial: <>{[14, 28, 42].map((y) => <g key={y}><Box at={[8, y - 6, 14, 10]} r={2} className="is-fill" /><path className="is-line" d={`M28 ${y - 1}h42M8 ${y + 7}h80`} /></g>)}</>,
    poster: <><Box at={[8, 5, 38, 50]} className="is-fill" /><Box at={[50, 5, 38, 50]} className="is-fill" /></>,
    depth: <path className="is-fill" d="M8 16l18-6v40l-18-6zM32 14l18-6v44l-18-6zM56 12l26-6v48l-26-6z" />,
  },
};

export default function OptionSketch({ path, id }) {
  if (path === "experience.hero") return <HeroSketch hero={id} words={PORTFOLIO.hero.name} />;
  return <svg className="option-sketch" viewBox="0 0 96 60" aria-hidden="true">{SKETCHES[path][id]}</svg>;
}
