# VS Cals — Basic Project Report

## 1. Project overview

VS Cals is a responsive, browser-based calculator for engineering students and users who need scientific calculations, unit conversions and simplified engineering formulas. The project is a working front-end prototype built with HTML, CSS and JavaScript.

## 2. Problem and objectives

Engineering calculations often require switching between a scientific calculator, reference formulas and conversion tools. The prototype brings these functions into one interface. Its objectives are to support everyday scientific operations, make common engineering formulas accessible and retain useful preferences and history locally.

## 3. Design

The interface uses a calculator workspace with navigation to supporting tools. The calculator supports keyboard input, angle modes, fractions and exact forms where supported. The formula library and unit converter provide additional workflows. The Civil Toolkit includes 15 simplified calculators with input and result units and SI and US customary presets.

The design is responsive and runs in a browser. Local storage is used for history, custom formulas and preferences when available. No cloud synchronization or account system is included.

## 4. Implementation

| File | Purpose |
|---|---|
| index.html | Page structure and entry point |
| styles.css | Responsive interface styling |
| app.js | Calculator logic, interface behavior and conversion tools |
| serve.js | Optional local preview server |
| tests/test-vs-cals.js | Automated calculation and conversion checks |

## 5. Testing and results

The included Node.js test script was executed successfully on 30 December 2026. It exercises calculator logic using a simulated browser environment. Checks cover arithmetic, trigonometry and angle modes, fractions, complex numbers, statistics, unit conversion and additional calculator behavior.

Run the checks from the project folder with `node tests/test-vs-cals.js`. The observed output was `Calculator and conversion checks passed.` See [test evidence](TEST-EVIDENCE.md) for scope and limitations.

## 6. Technology readiness

The working prototype and passing calculation checks provide evidence of a proof of concept relevant to TRL 3. The evidence demonstrates selected functions in a controlled software test environment. A formal TRL classification depends on the institution's assessment criteria. Browser usability and real-user testing remain to be documented.

## 7. Limitations

This release is a web front end. It does not include an Android APK. The engineering tools use simplified models and have not been independently validated for engineering design. Results require verification of assumptions, units and applicable standards. The automated checks do not establish comprehensive browser compatibility or engineering safety.

## 8. Future work

- Record screenshots and a short demonstration of the calculator and Civil Toolkit.
- Test the interface on multiple browsers and screen sizes.
- Obtain feedback from intended users and record the results.
- Independently validate engineering formulas against authoritative examples.
- Consider Android packaging if required by the final submission brief.

## 9. References

The project README links to reference material for beam and channel equations. Consult the relevant engineering references and standards before using results in practice.
