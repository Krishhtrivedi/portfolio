import { ThreeDPaper } from "@designcodeio/threeui";
import "@designcodeio/threeui/style.css";
import { createRoot, type Root } from "react-dom/client";

export function Scene() {
  return (
    <div className="shader-frame">
      <ThreeDPaper variant="original" />
    </div>
  );
}

export function mountPaper(node: HTMLElement): () => void {
  const root: Root = createRoot(node);
  root.render(<Scene />);
  return () => root.unmount();
}
