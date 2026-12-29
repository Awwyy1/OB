/** Drawing styles, shared by the interactive drawing, the static figures and the preview script. */
// Copies made with <use> cannot see the svg around them, so each layer carries the class `hz` itself.
const css = `
.house{--sl:#23292c;--st:#7c868a;--br:#a89268;--pl:#e8eae6;font-family:Archivo,Arial,sans-serif}
.house path,.house rect,.house circle{vector-effect:non-scaling-stroke;stroke-linejoin:round}
.house .cut{fill:var(--sl)}
.house .dark{fill:#2f373a}
.house .l{fill:none;stroke:#4c5659;stroke-width:.9}
.house .l0{fill:#eef0ec;stroke:#4c5659;stroke-width:.9}
.house .ll{fill:none;stroke:#8b9598;stroke-width:.7}
.house .bar{fill:none;stroke:#c3c9c8;stroke-width:1}
.house .cutline{fill:none;stroke:var(--sl);stroke-width:1.8}
.house .slateline{fill:none;stroke:var(--sl);stroke-width:3}
.house .slate{fill:var(--sl)}
.house .tim{fill:#c8b48a;stroke:#6e5f3f;stroke-width:.8}
.house .tim0{fill:#d8cbaa;stroke:#6e5f3f;stroke-width:.8}
.house .strut{fill:none;stroke:#c8b48a;stroke-width:3}
.house .glass{fill:#d3dcde}
.house .pane{fill:#8fb0ba;stroke:#3d5963;stroke-width:.8}
.house .panel{fill:none;stroke:#8fb0ba;stroke-width:5}
.house .stone{fill:#cfcfc8;stroke:#6d7473;stroke-width:.8}
.house .stonefar{fill:#dcdcd6;stroke:#8b9598;stroke-width:.7}
.house .white{fill:#fafbf8;stroke:#4c5659;stroke-width:.9}
.house .mirror{fill:#d3dcde;stroke:#a89268;stroke-width:1.6}
.house .brick{fill:url(#p-brick);stroke:#7d6b49;stroke-width:.8}
.house .brickin{fill:url(#p-brickin)}
.house .brickfar{fill:url(#p-brickfar);stroke:#a99d84;stroke-width:.7}
.house .slatefar{fill:#b9bfbf;stroke:#8b9598;stroke-width:.7}
.house .brickcut{fill:#8a7449;stroke:var(--sl);stroke-width:.9}
.house .blockcut{fill:#8e9698;stroke:var(--sl);stroke-width:.9}
.house .block{fill:#c9cecc}
.house .joint{fill:none;stroke:#98a1a2;stroke-width:.8}
.house .insul{fill:url(#p-insul);stroke:#6e5f3f;stroke-width:.7}
.house .conc{fill:url(#p-conc);stroke:var(--sl);stroke-width:1.1}
.house .screed{fill:#b4b8b4;stroke:var(--sl);stroke-width:.7}
.house .floor{fill:#b99d69;stroke:#5c4c2c;stroke-width:.8}
.house .gravel{fill:url(#p-gravel);stroke:#7a7768;stroke-width:.7}
.house .soil,.house .soilin{fill:#c4bfad}
.house .clay{fill:#b3ab96}
.house .fleck{fill:none;stroke:#938b75;stroke-width:1}
.house .void{fill:#aaa695}
.house .void0{fill:#dcddd5}
.house .bg{fill:var(--pl)}
.house .pipe{fill:#a35c3c;stroke:#5a2f1d;stroke-width:.8}
.house .pot{fill:#b07a58;stroke:#6b442d;stroke-width:.8}
.house .wall1{fill:#f3f4f0}.house .wall2{fill:#eceee8}.house .wall3{fill:#e2e8e6}.house .wall4{fill:#f5f5f0}
.house .breast{fill:#fbfbf8;stroke:#a5adad;stroke-width:.7}
.house .soft{fill:#b9c3c1;stroke:#4c5659;stroke-width:.9}
.house .book{fill:#7c868a}.house .book2{fill:#a89268}
.house .box{fill:#cdb98f;stroke:#6e5f3f;stroke-width:.8}
.house .bin{fill:#5b6664;stroke:#2f373a;stroke-width:.8}
.house .car{fill:#aeb8b9;stroke:#4c5659;stroke-width:1}
.house .skip{fill:#8f7f55;stroke:#3f3925;stroke-width:1}
.house .rubble{fill:#a79c86;stroke:#5d5645;stroke-width:.9}
.house .heap{fill:#a99f86;stroke:#6f6751;stroke-width:1}
.house .leaf{fill:#cbd3c8;stroke:#93a096;stroke-width:.8}
.house .trunk{fill:#aba690;stroke:#7d7965;stroke-width:.7}
.house .stem{fill:none;stroke:#6f8370;stroke-width:1.8}
.house .shed{fill:#c3bca6;stroke:#6e6a58;stroke-width:.9}
.house .steel{fill:#5c6b72;stroke:#23292c;stroke-width:1}
.house .steelbar{fill:#8a999f;stroke:#23292c;stroke-width:1}
.house .steelfar{fill:#a7b1b4;stroke:#5c6b72;stroke-width:.9}
.house .prop{fill:#a8663f;stroke:#54301b;stroke-width:.9}
.house .poly{fill:#a9c1c7;opacity:.8}
.house .pole{fill:none;stroke:#6e5f3f;stroke-width:3}
.house .chair{fill:none;stroke:#2f373a;stroke-width:2.2}
.house .unit{fill:#5f7370;stroke:#26302f;stroke-width:1}
.house .unit~.l{stroke:#2c3837}
.house .tail{fill:none;stroke:#2f373a;stroke-width:3;stroke-linecap:round}
.house .dash{fill:none;stroke:#23292c;stroke-width:1.4;stroke-dasharray:7 5}
.house .dim{fill:none;stroke:#23292c;stroke-width:1.1}
.house .hot{fill:#c06a3f;stroke:#6b3216;stroke-width:.7}
.house .cable,.house .hotline,.house .coldline,.house .wasteline{fill:none;vector-effect:none;stroke-width:2;stroke-dasharray:100;stroke-dashoffset:var(--dash,0)}
.house .cable{stroke:#3d464a}
.house .hotplain{fill:none;stroke:#c06a3f;stroke-width:1.8}
.house .coldplain{fill:none;stroke:#5a8593;stroke-width:1.8}
.house .cableplain{fill:none;stroke:#3d464a;stroke-width:1.3}
.house .hotline{stroke:#c06a3f;stroke-width:2.6}
.house .coldline{stroke:#5a8593;stroke-width:2.6}
.house .wasteline{stroke:#6c6f6a;stroke-width:6}
.house .ductline{fill:#d5dad8;stroke:#5c6b72;stroke-width:1.2}
.house text{font-size:13px;font-weight:560;font-stretch:88%;fill:#23292c;paint-order:stroke;stroke:#f3f4f0;stroke-width:4px;stroke-linejoin:round}
.house .lead{fill:none;stroke:#23292c;stroke-width:1.1}
.house .leaddot{fill:#23292c}
`;
export const houseCss = css.replace(/\.house (?=[.a-z])/g, ':is(.house,.hz) ');
export const houseDefs = `<defs>
<pattern id="p-brick" width="22.5" height="15" patternUnits="userSpaceOnUse"><rect width="22.5" height="15" fill="#c0ad86"/><rect width="22.5" height="7" y=".3" fill="#bca97f"/><path d="M0 0H22.5M0 7.5H22.5M0 0V7.5M11.25 7.5V15" stroke="#a08c63" stroke-width=".7" fill="none"/></pattern>
<pattern id="p-brickin" width="22.5" height="15" patternUnits="userSpaceOnUse"><rect width="22.5" height="15" fill="#d5cbb2"/><path d="M0 0H22.5M0 7.5H22.5M0 0V7.5M11.25 7.5V15" stroke="#bfb393" stroke-width=".7" fill="none"/></pattern>
<pattern id="p-brickfar" width="22.5" height="15" patternUnits="userSpaceOnUse"><rect width="22.5" height="15" fill="#d9d3c3"/><path d="M0 0H22.5M0 7.5H22.5M0 0V7.5M11.25 7.5V15" stroke="#c8c0ab" stroke-width=".6" fill="none"/></pattern>
<pattern id="p-insul" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#ecdfb9"/><path d="M0 8L8 0M0 0L8 8" stroke="#b39b62" stroke-width=".7"/></pattern>
<pattern id="p-conc" width="17" height="13" patternUnits="userSpaceOnUse"><rect width="17" height="13" fill="#a9afad"/><path d="M3 4l3-2 1 3zM11 9l3-1-1 3z" fill="#838b8b"/><circle cx="12" cy="3" r=".8" fill="#7a8283"/><circle cx="5" cy="10" r=".8" fill="#7a8283"/><circle cx="1" cy="8" r=".6" fill="#7a8283"/></pattern>
<pattern id="p-gravel" width="10" height="8" patternUnits="userSpaceOnUse"><rect width="10" height="8" fill="#bdb7a4"/><circle cx="2.5" cy="2.5" r="1.7" fill="#99937f"/><circle cx="7.4" cy="5.6" r="1.9" fill="#a59f8b"/></pattern>
</defs>`;
