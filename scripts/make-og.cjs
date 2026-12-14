// Run with Playwright and Chromium installed. Set CHROME_CHANNEL=chrome for local Chrome.
const {chromium}=require("playwright");
const fs=require("node:fs");
const path=require("node:path");
const sections=require("../data/previews-social.json");
process.chdir(path.join(__dirname,".."));
const data=file=>fs.readFileSync(file).toString("base64");
const font=(name)=>`@font-face{font-family:${name};font-weight:100 900;src:url(data:font/woff2;base64,${data("node_modules/@fontsource-variable/"+name+"/files/"+name+"-latin-wght-normal.woff2")})}`;
const leaf=fs.readFileSync("public/maple-leaf.svg","utf8").match(/<path[^>]* d="([^"]+)"/)[1];
const palette=[
 ["#fbf8f0","#1e1916","#bb301e"],
 ["#123e36","#fff7e9","#9ce4bf"],
 ["#962719","#fff7e9","#ffcb82"],
 ["#163859","#fff7e9","#96d2ff"]
];
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL});
 try{
 const page=await browser.newPage({viewport:{width:1200,height:630}});
 fs.mkdirSync("public/social",{recursive:true});
 for(const [index,[key,card]] of Object.entries(sections).entries()){
 if(process.argv[2] && process.argv[2]!==key) continue;
 const [bg,ink,accent]=key==="research-library"?["#101113","#f3efe7","#f0bf76"]:palette[index%palette.length];
 const shape=(x,y,fill,stroke,opacity=1)=>`<path d="${leaf}" transform="translate(${x} ${y}) scale(.098)" fill="${fill}" stroke="${stroke}" stroke-width="18" opacity="${opacity}"/>`;
 await page.setContent(`<!doctype html><meta charset="UTF-8"><style>
 ${font("fraunces")}${font("jetbrains-mono")}
 body{margin:0;padding:54px 66px;color:${ink};background:${bg};font-family:fraunces}
 header{font-size:38px;letter-spacing:-1.6px;font-weight:600;display:flex;align-items:center;gap:14px}
 header img{width:38px}
 small,footer{font:600 21px jetbrains-mono;letter-spacing:1.5px}
 small{color:${accent};display:block;text-transform:uppercase;margin-bottom:22px}
 main{width:670px;position:absolute;top:314px;transform:translateY(-50%)}
 h1{font-weight:580;font-size:89px;line-height:1.02;letter-spacing:-.047em;margin:0;text-wrap:balance}
 footer{position:absolute;bottom:43px;left:66px;right:66px;padding-top:22px;border-top:2px solid ${ink}55;display:flex;justify-content:space-between;letter-spacing:0}
 svg{position:absolute;right:0;top:0}
 </style><svg width="490" height="530">
 <defs><pattern id="grid" width="35" height="35" patternUnits="userSpaceOnUse"><path d="M0 35V0H35" stroke="${ink}" opacity=".19" fill="none"/></pattern></defs>
 <rect width="455" height="490" y="35" fill="url(#grid)"/>
 ${[4,3,2,1].map(i=>shape(249-i*10,241+i*14,bg,accent,1-i*.12)).join("")}
 ${shape(249,241,accent,accent)}
 <path d="m202 207-42 38 42 38m91-76 42 38-42 38m-25-100-41 124" stroke="${bg}" stroke-width="15" fill="none"/>
 </svg><header><img src="data:image/svg+xml;base64,${data("public/maple-leaf.svg")}">Lean Canadian Law</header>
 <main><small></small><h1></h1></main><footer><span>law.nshipyard.com</span><span>CANADA &nbsp; / &nbsp; LEAN 4</span></footer>`);
 await page.evaluate(async({key,card})=>{
 document.querySelector("small").textContent=key==="home"?"Open source civic project":card.en[0].replace(" Lean Canadian Law","");
 const h=document.querySelector("h1");h.textContent=card.headline;
 await document.fonts.ready;
 for(let size=89;size>52&&(h.offsetHeight>307||h.scrollWidth>670);size--)h.style.fontSize=size+"px";
 },{key,card});
 await page.screenshot({path:"public/social/"+key+".png"});
 }
 fs.copyFileSync("public/social/home.png","public/og.png");
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
