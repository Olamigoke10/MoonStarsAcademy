/**
 * Hidden pictures for Star Joiner. Every outline has exactly ten stars, on a board
 * 100 units wide, so any picture works with any way of counting.
 * Stars must stay 15 units apart, so small fingers can hit them on a phone.
 */
export type PictureId = "rocket" | "fish" | "danfo" | "drum" | "lion" | "house" | "butterfly" | "crown";
type Point = readonly [x: number, y: number];

export const pictures: { id: PictureId; name: string; fact: string; points: readonly Point[] }[] = [
  { id: "rocket", name: "a rocket", fact: "Rockets carry people and satellites into space.",
    points: [[50, 8], [66, 32], [66, 56], [88, 78], [66, 78], [50, 92], [34, 78], [12, 78], [34, 56], [34, 32]] },
  { id: "fish", name: "a fish", fact: "Fish breathe under water with their gills.",
    points: [[8, 50], [24, 30], [46, 24], [68, 38], [92, 22], [84, 50], [92, 78], [68, 62], [46, 76], [24, 70]] },
  { id: "danfo", name: "a danfo", fact: "Yellow danfo buses carry people all over Lagos.",
    points: [[8, 30], [28, 24], [50, 24], [70, 24], [82, 44], [92, 58], [92, 76], [62, 76], [34, 76], [8, 76]] },
  { id: "drum", name: "a talking drum", fact: "Squeezing a talking drum changes its sound, so it seems to speak.",
    points: [[20, 14], [50, 8], [80, 14], [62, 40], [62, 60], [80, 86], [50, 92], [20, 86], [38, 60], [38, 40]] },
  { id: "lion", name: "a lion", fact: "A family of lions is called a pride.",
    points: Array.from({ length: 10 }, (_, i) => {
      const angle = (i / 10) * 2 * Math.PI;
      return [Math.round(50 + 41 * Math.sin(angle)), Math.round(50 - 41 * Math.cos(angle))] as const;
    }) },
  { id: "house", name: "a house", fact: "A sloping roof lets the rain run off.",
    points: [[50, 10], [92, 44], [78, 52], [78, 71], [78, 90], [50, 90], [22, 90], [22, 71], [22, 52], [8, 44]] },
  { id: "butterfly", name: "a butterfly", fact: "Butterflies taste with their feet.",
    points: [[50, 30], [70, 10], [92, 22], [78, 50], [84, 80], [50, 66], [16, 80], [22, 50], [8, 22], [30, 10]] },
  { id: "crown", name: "a crown", fact: "Kings and queens wear crowns on special days.",
    points: [[10, 24], [30, 48], [50, 14], [70, 48], [90, 24], [84, 60], [80, 84], [50, 84], [20, 84], [16, 60]] },
];
