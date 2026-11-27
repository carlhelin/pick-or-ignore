import bag from "../assets/illustrations/bag.svg";
import bus from "../assets/illustrations/bus.svg";
import cat from "../assets/illustrations/cat.svg";
import crab from "../assets/illustrations/crab.svg";
import cup from "../assets/illustrations/cup.svg";
import dog from "../assets/illustrations/dog.svg";
import drum from "../assets/illustrations/drum.svg";
import fox from "../assets/illustrations/fox.svg";
import frog from "../assets/illustrations/frog.svg";
import map from "../assets/illustrations/map.svg";
import pen from "../assets/illustrations/pen.svg";
import sun from "../assets/illustrations/sun.svg";

interface WordPictureProps {
  kind: string;
  completed: boolean;
}

const illustrations = {
  bag: { source: bag, label: "yellow bag" },
  bus: { source: bus, label: "yellow bus" },
  cat: { source: cat, label: "cat face" },
  crab: { source: crab, label: "crab" },
  cup: { source: cup, label: "cup" },
  dog: { source: dog, label: "dog face" },
  drum: { source: drum, label: "red drum with drumsticks" },
  fox: { source: fox, label: "fox face" },
  frog: { source: frog, label: "frog face" },
  map: { source: map, label: "treasure map" },
  pen: { source: pen, label: "blue pen" },
  sun: { source: sun, label: "sun" },
} as const;

export function WordPicture({ kind, completed }: WordPictureProps) {
  const illustration = illustrations[kind as keyof typeof illustrations];
  return (
    <div className={`word-picture${completed ? " picture-complete" : ""}`}>
      {illustration && <img src={illustration.source} alt={illustration.label} draggable={false} />}
    </div>
  );
}
