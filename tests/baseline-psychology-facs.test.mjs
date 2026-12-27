import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=process.env.BASELINE_REPO_ROOT ? path.resolve(process.env.BASELINE_REPO_ROOT) : path.resolve(here,'..');
const read=relative=>fs.readFileSync(path.join(root,relative),'utf8');

const html=read('systems/baseline-psychology/baseline-psychology.html');
const css=read('systems/baseline-psychology/css/facs.css');
const dataSource=read('systems/baseline-psychology/js/facs-data.js');
const rendererSource=read('systems/baseline-psychology/js/facs-renderer.js');
const engineSource=read('systems/baseline-psychology/js/facs-engine.js');
const shared=read('sitewide/js/baseline-shared.js');
const htaccess=read('.htaccess');
const protectedAccess=read('sitewide/api/protected_access.php');
const psychologyGate=read('systems/baseline-psychology/baseline-psychology.php');
const home=read('index.html');

function loadFacsData(){
  const window={};
  new Function('window',dataSource)(window);
  return window.BASELINE_FACS;
}

test('Baseline Psychology keeps the canonical hierarchy and one of every initial FACS DOM target',()=>{
  assert.match(html,/data-target="system"[^>]*>System<\/button>/);
  assert.match(html,/data-target="paralinguistics"[^>]*>Paralinguistics<\/button>/);
  assert.match(html,/data-psych-subtab="facial-expressions"[^>]*>Facial Expressions<\/button>/);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
  const required=[
    'facsFace','facsFaceLoading','facsFaceError','facsModelStatus',
    'facsMaskForehead','facsMaskEyes','facsMaskLower','facsMaskFace','facsUnscorable',
    'facsFocusSection','facsFamilyButtons','facsRegionButtons','facsFacePartRow',
    'facsUnitGrid','facsIntensityButtons','facsSideButtons',
    'facsViewAngle','facsViewAngleValue','facsViewFront'
  ];
  for(const id of required) assert.equal(ids.filter(value=>value===id).length,1,id+' should be present exactly once');
  assert.doesNotThrow(()=>new Function(rendererSource));
  assert.doesNotThrow(()=>new Function(engineSource));
});

test('Facial Expressions no longer uses the legacy cartoon SVG face',()=>{
  assert.doesNotMatch(html,/<svg[^>]+id="facsFace"/);
  assert.doesNotMatch(html,/facsLeftEyeWhite|facsFaceShape|facsNoseBridge|facsUpperLip/);
  assert.doesNotMatch(rendererSource,/setPath\(|facsLeftEyeWhite|facsFaceShape/);
  assert.match(rendererSource,/facecap\.glb/);
  const version = rendererSource.match(/const THREE_VERSION=['"](0\.\d+\.\d+)['"]/)?.[1];
  assert.ok(version, 'Three.js must use an explicit release');
  const imports = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)?.[1]).imports;
  assert.equal(new URL(imports.three).pathname.split('/')[2], 'three@' + version);
  assert.equal(new URL(imports['three/addons/']).pathname.split('/')[2], 'three@' + version);
  const modelRelease = rendererSource.match(/three\.js@r(\d+)\//)?.[1];
  assert.equal(modelRelease, version.split('.')[1], 'face model and renderer use a coherent Three.js release');
  assert.match(rendererSource,/morphTargetDictionary/);
  assert.match(html,/type="importmap"/);
  assert.match(css,/\.facs-face-viewport/);
  assert.match(css,/\.facs-view-controls/);
  assert.doesNotMatch(html,/facs-active-strip"\s+<div class="facs-active-strip"/);
  assert.doesNotMatch(html,/facs-library-block">\s+<div class="facs-library-block"/);
});

test('Psychology clean routes are registered and protected server-side',()=>{
  assert.match(shared,/'baseline-psychology\.html': \{ base:'\/baseline-psychology'/);
  assert.match(shared,/'baseline-psychology\.html':'\/baseline-psychology\/system'/);
  assert.match(htaccess,/RewriteRule \^baseline-psychology\/\(system\|paralinguistics\)\/\?\$ systems\/baseline-psychology\/baseline-psychology\.php \[L,QSA\]/);
  assert.match(htaccess,/baseline-psychology\/baseline-psychology\\\.html\$ \/\?protected=locked/);
  assert.match(protectedAccess,/'baseline_psychology'/);
  assert.match(protectedAccess,/'code' => '0612'/);
  assert.match(protectedAccess,/psychology_access_until/);
  assert.match(psychologyGate,/psychology_access_until/);
  assert.match(psychologyGate,/Location: \/\?protected=locked/);
  assert.match(html,/name="robots" content="noindex,nofollow,noarchive"/);
  assert.doesNotMatch(home,/Baseline Psychology|card--psychology/);
});

test('FACS data exposes code families, face areas and canonical A-E intensity labels',()=>{
  const facs=loadFacsData();
  assert.ok(facs);
  assert.ok(facs.units.length>=80,'expected broad public FACS reference inventory');
  assert.equal(new Set(facs.units.map(unit=>unit.code)).size,facs.units.length,'FACS codes must be unique');
  assert.deepEqual(facs.intensities.map(item=>item.label),['Trace','Slight','Marked','Severe','Maximum']);
  assert.deepEqual(facs.families.map(item=>item.id),['face','head','gaze','associated','visibility','behaviour','all']);
  assert.ok(facs.faceParts.some(item=>item.id==='mouth'));
  assert.ok(facs.faceParts.some(item=>item.id==='eyes'));
  assert.ok(facs.faceParts.some(item=>item.id==='brows'));

  const byCode=new Map(facs.units.map(unit=>[unit.code,unit]));
  assert.equal(byCode.get('12').kind,'Action Unit');
  assert.equal(byCode.get('19').kind,'Action Descriptor');
  assert.equal(byCode.get('29').kind,'Action Descriptor');
  assert.equal(byCode.get('51').kind,'Head movement code');
  assert.equal(byCode.get('61').kind,'Eye movement code');
  assert.equal(byCode.get('70').kind,'Visibility code');
  assert.equal(byCode.get('M55').kind,'Associated M-code');
  assert.equal(byCode.get('12').family,'face');
  assert.equal(byCode.get('12').section,'Lower face');
  assert.ok(byCode.get('12').parts.includes('mouth'));
  assert.ok(byCode.get('6').parts.includes('eyes'));
  assert.ok(byCode.get('6').parts.includes('cheeks'));
  assert.equal(byCode.get('41').section,'Upper face');
  assert.equal(byCode.get('41').intensity,true);
  assert.equal(byCode.get('42').intensity,true);
  assert.equal(byCode.get('43').intensity,true);
  assert.match(byCode.get('41').editionNote,/FACS 2002 revised/i);
});

test('every visual FACS mapping has exactly one realistic renderer case',()=>{
  const facs=loadFacsData();
  const dataKeys=[...new Set(facs.units.map(unit=>unit.render).filter(Boolean))].sort();
  const rendererKeys=[...rendererSource.matchAll(/case '([^']+)'/g)].map(match=>match[1]).sort();
  assert.deepEqual(rendererKeys,dataKeys);
});

test('realistic face view is independently rotatable through 360 degrees',()=>{
  assert.match(rendererSource,/viewRoot=new THREE\.Group\(\)/);
  assert.match(rendererSource,/function setViewDegrees\(value\)/);
  assert.match(rendererSource,/delta\*0\.55/);
  assert.match(rendererSource,/viewRoot\.rotation\.y/);
  assert.match(rendererSource,/getViewDegrees\(\)/);
  assert.match(html,/min="-180" max="180"/);
});

// Only the DOM and renderer boundary are faked; all filtering, selection,
// modifiers and render-call data come from the actual FACS engine and catalogue.
function facsHarness(){
  function element(){
    const attrs=new Map(),listeners=new Map();
    let markup='';
    const el={
      children:[],dataset:{},textContent:'',value:'',hidden:false,disabled:false,
      setAttribute(name,value){attrs.set(name,String(value));},
      getAttribute(name){return attrs.get(name);},
      appendChild(child){this.children.push(child);return child;},
      addEventListener(name,fn){listeners.set(name,fn);},
      fire(name){if(!this.disabled)listeners.get(name)?.({target:this});},
      get innerHTML(){return markup;},
      set innerHTML(value){markup=value;this.children=[];}
    };
    return el;
  }
  const ids=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(match=>[match[1],element()]));
  const get=id=>ids.get(id);
  const controls=key=>[...html.matchAll(new RegExp('data-'+key+'="([^"]+)"','g'))].map(match=>{
    const item=element();
    item.dataset[key]=match[1];
    return item;
  });
  const intensity=controls('intensity'),side=controls('side');
  const document={
    readyState:'complete',
    getElementById:get,
    createElement:element,
    querySelectorAll(selector){
      if(selector==='#facsIntensityButtons [data-intensity]')return intensity;
      if(selector==='#facsSideButtons [data-side]')return side;
      throw new Error('Unexpected DOM selector '+selector);
    }
  };
  const data=loadFacsData(),renders=[];
  const window={BASELINE_FACS:data,BASELINE_FACS_RENDERER:{render:entries=>renders.push(JSON.parse(JSON.stringify(entries)))}};
  new Function('window','document',engineSource)(window,document);
  return {get,intensity,side,data,renders};
}

test('FACS browsing, global search and actual selection modifiers retain their separate roles',()=>{
  assert.doesNotMatch(html,/id="facsCategory"/);
  const {get,intensity,side,data,renders}=facsHarness();
  const codes=()=>get('facsUnitGrid').children.map(node=>node.getAttribute('data-code'));
  const button=(host,label)=>get(host).children.find(node=>node.textContent===label);
  const unit=code=>get('facsUnitGrid').children.find(node=>node.getAttribute('data-code')===code);
  const search=value=>{get('facsSearch').value=value;get('facsSearch').fire('input');};
  assert.deepEqual(codes(),data.units.filter(unit=>unit.family==='face').map(unit=>unit.code));
  assert.equal(button('facsFamilyButtons','Face').getAttribute('aria-pressed'),'true');
  assert.equal(button('facsRegionButtons','All face').getAttribute('aria-pressed'),'true');
  assert.equal(get('facsFacePartRow').hidden,false);
  assert.ok(intensity.every(item=>item.disabled)&&side.every(item=>item.disabled));

  button('facsRegionButtons','Mouth / lips').fire('click');
  assert.deepEqual(codes(),data.units.filter(unit=>unit.family==='face'&&unit.parts.includes('mouth')).map(unit=>unit.code));
  assert.match(unit('12').innerHTML,/AU12/);
  assert.match(unit('19').innerHTML,/AD19/);
  search('head turn left');
  assert.ok(codes().includes('51'),'search is global even inside face/mouth');
  assert.equal(get('facsFacePartRow').hidden,true);
  search('');
  assert.ok(codes().includes('12')&&!codes().includes('51'),'clearing search restores selected face region');

  unit('12').fire('click');
  assert.equal(get('facsCombination').textContent,'AU12C');
  assert.equal(intensity.find(item=>item.dataset.intensity==='C').getAttribute('aria-pressed'),'true');
  intensity.find(item=>item.dataset.intensity==='E').fire('click');
  side.find(item=>item.dataset.side==='left').fire('click');
  assert.equal(get('facsCombination').textContent,'LAU12E');
  assert.equal(renders.at(-1)[0].intensity,'E');
  assert.equal(renders.at(-1)[0].side,'left');
  unit('19').fire('click');
  assert.equal(get('facsCombination').textContent,'LAU12E + AD19');
  assert.ok(intensity.every(item=>item.disabled),'unscored descriptor cannot take an A–E intensity');
  assert.ok(side.every(item=>item.disabled),'non-lateral descriptor cannot take a side');
  get('facsRemoveFocused').fire('click');
  assert.equal(get('facsCombination').textContent,'LAU12E');
  get('facsClearAll').fire('click');
  assert.equal(get('facsCombination').textContent,'Neutral');
  assert.deepEqual(renders.at(-1),[]);
});

test('FACS controls have a single palette and geometry owner after the Psychology base', async () => {
  const { versionedAssetUrl } = await import('../tools/shared-asset-versions.mjs');
  const base = '/systems/baseline-psychology/css/baseline-psychology.css';
  const controls = '/systems/baseline-psychology/css/facs.css';
  const start = html.indexOf(versionedAssetUrl(base));
  assert.ok(start >= 0 && html.indexOf(versionedAssetUrl(controls)) > start);
  assert.doesNotMatch(read(base.slice(1)), /\.facs-search-field input\s*[,\{]|\.facs-(?:side-buttons|intensity) button(?:\[aria-pressed="true"\])?\s*[,\{]/);
  for (const group of ['intensity', 'side-buttons']) {
    assert.ok(css.includes('.facs-' + group + ' button[aria-pressed="true"]'));
    assert.ok(css.includes('.facs-' + group + ' button:disabled'));
  }
});
