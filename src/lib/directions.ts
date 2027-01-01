/** What each design is called, for people choosing one. */
import type { Design } from "./card";

export const DESIGN_NAMES: Record<Design, { name: string; line: string }> = {
  marble: { name: "Carved marble", line: "Names cut into a stone ledge, with the view behind" },
  window: { name: "Carved window", line: "A dark stone screen, and one arch on to the view" },
  petals: { name: "Marigold petals", line: "Every letter laid in petals on temple stone" },
  press: { name: "Letterpress", line: "Names pressed into cotton card on linen" },
  print: { name: "Instant photo", line: "A print on a wooden table, captioned by hand" },
  sand: { name: "Wet sand", line: "Names drawn on the beach as the tide comes in" },
  gilt: { name: "Gold on film", line: "Gold lettering across the whole picture" },
  flames: { name: "Small flames", line: "Names lit one flame at a time in the dark" },
  court: { name: "Playing card", line: "A court card dealt on to green baize" },
  powder: { name: "Colour powder", line: "Giant letters packed with thrown colour" },
  still: { name: "Quiet picture", line: "The photograph, and very few words" },
  frost: { name: "Frosted glass", line: "A finger writing on a cold window" },
  marquee: { name: "Marquee", line: "A letter board ringed with warm bulbs" },
  brass: { name: "Brass nameplate", line: "Engraved on a garlanded front door" },
  blocks: { name: "Toy blocks", line: "Wooden letters lined up on a shelf" },
  stitch: { name: "Embroidery", line: "Stitched on cloth in a wooden hoop" },
  magazine: { name: "Magazine cover", line: "Your day as this month's cover story" },
  balloons: { name: "Foil balloons", line: "Shiny balloon letters bobbing on strings" },
  neon: { name: "Neon sign", line: "It flickers on against a brick wall" },
  letter: { name: "Handwritten letter", line: "Ink on paper with a photo taped on" },
  mask: { name: "Picture letters", line: "Huge letters that are windows on the scene" },
  news: { name: "Front page", line: "Your news as the morning headline" },
};
