import {build} from 'esbuild'
import {readFileSync as read,readdirSync,mkdirSync,writeFileSync} from 'node:fs'
const types={mp3:'audio/mpeg',woff2:'font/woff2',jpg:'image/jpeg'}
const files={},notes=[]
for(const n of readdirSync('assets')){
  const ext=n.split('.').pop()
  if(types[ext])files[n]='data:'+types[ext]+';base64,'+read('assets/'+n).toString('base64')
  else if(ext==='txt')notes.push(read('assets/'+n,'utf8'))
}
const pkg=await build({entryPoints:['src/main.js'],bundle:true,minify:true,charset:'utf8',format:'iife',target:'es2022',write:false})
const html=read('src/shell.html','utf8')
 .replace('<!--bundle-->',()=>'<script>const assets='+JSON.stringify(files)+';'+pkg.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
 .replace('<!--licenses-->',()=>'<template>'+notes.join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template>')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/Moonlit-River-Inn.html',html)
console.log('Offline HTML',Buffer.byteLength(html),'bytes')
