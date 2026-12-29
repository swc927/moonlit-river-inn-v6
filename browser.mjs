import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {existsSync,writeFileSync,mkdirSync} from 'node:fs'

export const localPage=pathToFileURL(resolve('dist/Moonlit-River-Inn.html')).href
export async function browser(){
  const config={headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}
  const macChrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  if(process.env.CHROME_PATH)config.executablePath=process.env.CHROME_PATH
  else if(process.platform==='darwin' && existsSync(macChrome)){
    // Avoid running Chrome under translation when an Apple Silicon Mac uses Intel Node.
    if(process.arch==='x64' && (await import('node:child_process')).execFileSync('sysctl',['-n','hw.optional.arm64'],{encoding:'utf8'}).trim()==='1'){
      mkdirSync('dist',{recursive:true})
      config.executablePath=resolve('dist/native-chrome')
      writeFileSync(config.executablePath,'#!/bin/sh\nexec /usr/bin/arch -arm64 "'+macChrome+'" "$@"\n',{mode:0o755})
    }else config.executablePath=macChrome
  }
  return chromium.launch(config)
}
