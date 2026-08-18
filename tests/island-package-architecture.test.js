const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const root=path.resolve(__dirname,'..'),mini=path.join(root,'miniprogram')
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(item=>item.isDirectory()?walk(path.join(dir,item.name)):[path.join(dir,item.name)])}
test('Runtime package contains no Island reference, source, debug or duplicate WebP artwork',()=>{
  const files=walk(path.join(mini,'assets','island'))
  assert.equal(files.some(file=>/reference|source|debug|device.test/i.test(file)),false)
  assert.equal(files.some(file=>/\.webp$/i.test(file)),false)
  const images=files.filter(file=>/\.png$/i.test(file)),hashes=new Set()
  for(const file of images){const hash=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');assert.equal(hashes.has(hash),false,`duplicate ${file}`);hashes.add(hash)}
})
test('TabBar remains in main package and runtime has no illegal cross-package artwork reference',()=>{
  const app=JSON.parse(fs.readFileSync(path.join(mini,'app.json'),'utf8'))
  assert.equal(app.tabBar.list.some(item=>item.pagePath==='pages/island/index'),true)
  assert.equal(app.pages.includes('pages/island/index'),true)
  assert.equal(Boolean(app.subPackages||app.subpackages),false)
  const runtime=walk(mini).filter(file=>/\.(js|wxml|json|wxss)$/.test(file)).map(file=>fs.readFileSync(file,'utf8')).join('\n')
  assert.doesNotMatch(runtime,/packageIsland\/.*assets\/island/)
})
