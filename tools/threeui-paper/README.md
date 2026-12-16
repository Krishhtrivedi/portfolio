# ThreeUI Paper — portfolio integration
The registered source was retrieved from https://threeui.com/source-code/3d-paper.json.
The six files in src/shaders are preserved byte-for-byte. The original component uses
sandbox="allow-scripts" and srcDoc. The React island uses that exact component with
variant="original"; the build resolves @designcodeio/threeui to the verified local source
because the portfolio is a static GitHub Pages site. The source's shared CSS is loaded
by link so its original paths remain unchanged. All four raw scene modules fetch
their exact local authored HTML when the visitor launches the demo.
No ThreeUI documentation page is embedded. The Nocturne text is a design example,
not an award earned by the portfolio owner.

Rebuild from the repository root:
npm ci --prefix tools/threeui-paper
npm run build --prefix tools/threeui-paper

Source revision:
- src/shaders/3d-paper/sources/3d-paper.html: 8ec1b71c0dbcafbadf908100ae2a08045d0a1087c00a09d28245ef19366c7353
- src/shaders/3d-paper/sources/3d-paper-site-of-the-year.html: fdef93fa96a3927430ef35411af70568c56b9488921aead8f36be36800689b7d
- src/shaders/3d-paper/sources/3d-paper-japanese.html: 4e929b9c3feaa635c6bc45e5c556243395318d4d7feb4d6a85190768b3b9f738
- src/shaders/3d-paper/sources/3d-paper-certificate.html: 0cb83da723e1a54f1a2e1124bc26a27d608afc3ba42ec0b116807e2e2ae5fb32
- src/shaders/3d-paper/ThreeDPaper.tsx: c2c8d1e9a0baf69c9e477e270ccde0254d6270918c106b62dffb5c7931223b20
- src/shaders/threeui.css: efe4447139f1358dd8e9be68edf6fa46cbefbd1de423a4d6c439ca61d2c8eccf

MIT notices: see LICENSE-THREEUI.txt, LICENSE-REACT.txt, LICENSE-REACT-DOM.txt, LICENSE-SCHEDULER.txt. The original HTML includes the Three.js MIT license header.

## Portfolio customization
The six registered upstream files remain byte-for-byte unchanged. The derived file `src/shaders/3d-paper/sources/3d-paper-krish.html` adapts only the content, monogram, wordmark and certificate wording to the portfolio owner. The same renderer, shaders, responsiveness and motion remain intact. The current site loads the personalized scene via `paper-profile.mjs`. Copyright and MIT license notices remain in this repository.

