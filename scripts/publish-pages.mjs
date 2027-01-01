// Publish the tested static output without switching branches or changing the Git index.
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import pages from './clock-in-pages.json' with {type:'json'}

const git=(args,input)=>execFileSync('git',args,{encoding:'utf8',input}).trim()
const target='refs/heads/gh-pages'
const origin=git(['remote','get-url','origin'])
if(!/^(?:https:\/\/github\.com\/|git@github\.com:)2x4-technology-limited\/doorman-site(?:\.git)?$/.test(origin)) {
  throw Error('Verify the doorman-site origin before publishing.')
}
if(git(['branch','--show-current'])!=='main'||git(['status','--porcelain'])) {
  throw Error('Publish from a clean main checkout.')
}
const source=git(['rev-parse','HEAD'])
const remote=git(['ls-remote','--heads','origin','refs/heads/main',target])
const refs=new Map(remote.split('\n').map(line=>line.split(/\s+/).reverse()))
if(refs.get('refs/heads/main')!==source) throw Error('Push the reviewed source to main first.')
const previous=refs.get(target)
if(previous) {
  git(['fetch','--no-tags','origin',target])
  if(git(['rev-parse','FETCH_HEAD'])!==previous) throw Error('The publishing branch changed. Please retry.')
}

const allowed=/^(?:CNAME|\.nojekyll|index\.html|social\.png|door(?:man)?\.svg|fonts\/inter(?:\.woff2|-OFL\.txt)|assets\/johncrm-[\w-]+\.svg|assets\/[\w.-]+\.(?:js|css|webp))$/
const methods=pages.map(({slug})=>'clock-in/'+slug)
const directories=new Set(['assets','fonts','clock-in',...methods])
const methodFiles=new Set(methods.map(path=>path+'/index.html'))
function tree(prefix='') {
  const items=readdirSync('dist/'+prefix,{withFileTypes:true}).map(entry=>{
    const path=prefix+entry.name
    if(entry.isDirectory() && directories.has(path)) {
      return '040000 tree '+tree(path+'/')+'\t'+entry.name
    }
    if(!entry.isFile()||(!allowed.test(path)&&!methodFiles.has(path)))throw Error('Unexpected output file '+path)
    const blob=git(['hash-object','-w','--stdin'],readFileSync('dist/'+path))
    return '100644 blob '+blob+'\t'+entry.name
  })
  return git(['mktree'],items.join('\n')+'\n')
}
const index=readFileSync('dist/index.html','utf8')
const domain=readFileSync('dist/CNAME','utf8').trim()
if(domain!=='doorman.johncrm.com' || !index.includes('rel="canonical" href="https://'+domain+'/"') ||
   !index.includes('src="./assets/') || !readdirSync('dist').includes('.nojekyll')) {
  throw Error('Expected the custom domain, relative assets and static Pages marker in dist/.')
}
for(const path of methods) {
  const html=readFileSync('dist/'+path+'/index.html','utf8')
  if(!html.includes('rel="canonical" href="https://'+domain+'/'+path+'/"')||!html.includes('src="../../assets/')) {
    throw Error('Expected canonical URL and nested assets for '+path)
  }
}
const snapshot=tree()
if(previous&&snapshot===git(['rev-parse',previous+'^{tree}'])) {
  console.log('This build is already on gh-pages.')
} else {
  const parents=previous?['-p',previous]:[]
  const commit=git(['commit-tree',snapshot,...parents,'-m','Publish Doorman from '+source.substring(0,12)])
  execFileSync('git',['push','origin',commit+':'+target],{stdio:'inherit'})
  console.log('Published '+commit+' to gh-pages.')
}
