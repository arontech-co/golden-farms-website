import sharp from 'sharp'
const [src, outDir] = process.argv.slice(2)
const img = sharp(src)
const { data, info } = await img.raw().toBuffer({ resolveWithObject: true })
const { width: W, height: H, channels: C } = info
let minX=W,minY=H,maxX=0,maxY=0
for (let y=0;y<H;y++) for (let x=0;x<W;x++){const i=(y*W+x)*C;const r=data[i],b=data[i+2]
 // gold/brown pixels: notably less blue than red
 if (r-b>60){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y}}
console.log({minX,minY,maxX,maxY,W,H})
const cx=(minX+maxX)/2, cy=(minY+maxY)/2, r=Math.max(maxX-minX,maxY-minY)/2+1
const size=Math.ceil(r*2)
const left=Math.round(cx-r), top=Math.round(cy-r)
const mask=Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${size/2-0.5}" fill="#fff"/></svg>`)
const cropped=await sharp(src).extract({left,top,width:size,height:size}).ensureAlpha().composite([{input:mask,blend:'dest-in'}]).png().toBuffer()
await sharp(cropped).resize(640).png({compressionLevel:9}).toFile(`${outDir}/golden-farms-emblem.png`)
await sharp(cropped).resize(640).webp({quality:90}).toFile(`${outDir}/golden-farms-emblem.webp`)
// small, pre-sharpened emblem for the header/footer lockup, served as-is (not re-encoded by next/image)
await sharp(`${outDir}/golden-farms-emblem.png`).resize(192,192,{kernel:'lanczos3'}).sharpen({sigma:0.6,m1:0.5,m2:1.5}).webp({quality:90,alphaQuality:100,smartSubsample:true}).toFile(`${outDir}/golden-farms-emblem-sm.webp`)
await sharp(cropped).resize(512).png().toFile(`${outDir}/icon-512.png`)
await sharp(cropped).resize(192).png().toFile(`${outDir}/icon-192.png`)
// apple icon: emblem on ivory square
const apple=await sharp(cropped).resize(160).toBuffer()
await sharp({create:{width:180,height:180,channels:4,background:'#F8F4E9'}}).composite([{input:apple,left:10,top:10}]).png().toFile(`${outDir}/apple-icon.png`)
await sharp(cropped).resize(64).png().toFile(`${outDir}/icon-64.png`)
