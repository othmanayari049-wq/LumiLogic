# LumiLogic
**From Binary to Brilliance.** An interactive digital logic laboratory centered on an eight-sample moving average circuit.

**Pages URL:** https://othmanayari049-wq.github.io/LumiLogic/

## Quick start
- Visit the Pages URL once deployment completes, or clone this repository and run `python -m http.server 8000`.
- Open http://localhost:8000 in a modern browser (ES modules require HTTP).
- No backend, build step, package installation, or API key is required.
- Run regression checks with `npm test` (Node.js).

## Laboratory modules
| Tab | Function |
| --- | --- |
| Overview | Project identity, datapath mathematics, example signal |
| Hardware board | Clickable virtual PCB, live values, step / automatic clock / reset |
| FSM | Three D flip-flops, truth table, next-state equations, Karnaugh maps |
| Timing | Executed control-signal waveforms and exportable clock trace |
| Memory | Editable ROM, RAM and FIFO, register values and CSV export |
| Signal | Simulated signals, seeded noise, reference and RAM output, RMSE |
| Logic | Gates, flip-flops, multiplexer/demultiplexer, priority encoder, decoder, counter, comparator, binary arithmetic |
| Verification | 13 deterministic model regression checks |
| VHDL | Downloadable streaming RTL and testbench |
| Guide | Methodology, limitations, original circuit and viva quiz |

## Original circuit and scope
The supplied `circuits/Digital_proj.circ` is a Logisim-evolution 4.1.0 project (normalized line endings only). Its original ROM contains four copies of 8. The site models zero-padded fixed-window averages with integer truncation. The original schematic uses a 16-bit accumulator, 8-bit data/registers and three state flip-flops. The website's N equals the loaded sample count, up to 255. ROM [8,8,8,8] should produce RAM [1,2,3,4] in 26 modeled rising edges.

The site is a functional, clock-level reconstruction, not a Logisim emulator or validated electrical PCB. Reset initializes the entire browser model; exact physical memory reset semantics require separate verification. The extra educational tools and streaming VHDL are website extensions, not capabilities of the submitted circuit. The VHDL example is not cycle-identical to the ROM/RAM controller.

## Verification
- The core's 13 regression cases were executed in JavaScript; all passed.
- 26 additional interface smoke checks using a mocked DOM passed, including rendering all ten tabs and exercising core interactions.
- The GitHub Actions run on 28 November 2026 ([run 46178001929](https://github.com/othmanayari049-wq/LumiLogic/actions/runs/46178001929)) passed actual Chromium smoke tests and all nine GHDL testbench assertions. Physical Logisim execution, formal accessibility certification, hardware synthesis and PCB fabrication remain outside the verified scope.
- To check HDL with GHDL (if installed): `ghdl -a --std=08 vhdl/moving_average.vhd vhdl/tb_moving_average.vhd && ghdl -e --std=08 tb_moving_average && ghdl -r --std=08 tb_moving_average`.

## Extended browser audit
Run `npm install --no-save --package-lock=false playwright@1.56.1`, install a browser with `npx playwright install chromium`, and execute `node full-browser-test.mjs`. Set `BROWSER=firefox` or `BROWSER=webkit` after installing those engines; set `TARGET_URL=https://othmanayari049-wq.github.io/LumiLogic/` to exercise the production site instead of the checkout. Results and screenshots are recorded by the separate browser audit workflow.

## Automated verification
The Verify LumiLogic GitHub Actions workflow runs Node regressions, Chromium smoke tests, and a GHDL testbench. Inspect Actions for actual run status; screenshots are saved as workflow artifacts when available.

## Deploy on GitHub Pages
In the repository, open **Settings → Pages**. Choose **Deploy from a branch**, select **main** and **/(root)**, then **Save**. The root already contains index.html and .nojekyll. GitHub Pages must be enabled by a repository administrator; check the resulting deployment status in the Actions tab.

## Technology
HTML5, CSS, JavaScript ES modules, SVG, VHDL. Static hosting, optional Google Fonts with system-font fallback. All simulations run locally in the browser.

## References
- Original Logisim circuit in this repository
- [Logisim-evolution](https://github.com/logisim-evolution/logisim-evolution)
- [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
