const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
await p.goto('file://'+process.argv[2]+'?static');await p.waitForTimeout(1500);
await p.locator('#stage').screenshot({path:process.argv[3]});await b.close();})();
