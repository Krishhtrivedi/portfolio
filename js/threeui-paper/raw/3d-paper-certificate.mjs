const response = await fetch(new URL("../../../src/shaders/3d-paper/sources/3d-paper-certificate.html", import.meta.url));
if (!response.ok) throw new Error("ThreeUI source could not be loaded");
export default await response.text();
