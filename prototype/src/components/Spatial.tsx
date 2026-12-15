import { useEffect } from "react";
import { mount } from "../lib/viewer";
export default function Spatial() {
  useEffect(() => mount(), []);
  return null;
}
