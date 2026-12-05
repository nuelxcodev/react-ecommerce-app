import { LuShirt, LuWatch, LuSmartphone, LuLaptop, LuBriefcase, LuFootprints, LuGem } from "react-icons/lu";

const MAP = [
  [/cloth|apparel|wear|fashion|shirt|hood/i, LuShirt],
  [/watch|time/i, LuWatch],
  [/mobile|phone/i, LuSmartphone],
  [/laptop|computer|tech/i, LuLaptop],
  [/bag|backpack|luggage/i, LuBriefcase],
  [/shoe|sneaker|foot/i, LuFootprints],
];

export const categoryIcon = (name = "") => MAP.find(([re]) => re.test(name))?.[1] || LuGem;
