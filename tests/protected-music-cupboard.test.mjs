import {createHash} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,copyFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import {requirePhp} from './support/php-prerequisite.mjs';

test('The server enforces the Cupboard grant for Music and both recipe views', t=>{
  if(!requirePhp(t)) return;
  const root=mkdtempSync(join(tmpdir(),'protected-sites-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const music='systems/baseline-music/baseline-music.php';
  const scores='systems/baseline-music/scores.php';
  const recipes='systems/baseline-recipe-box/baseline-recipe-box.php';
  const settings='systems/baseline-recipe-box/api/settings.php';
  const rules=readFileSync('.htaccess','utf8');
  for(const file of [music,scores,recipes,settings,'sitewide/api/cupboard_music_access.php']){
    mkdirSync(dirname(join(root,file)),{recursive:true});
    copyFileSync(file,join(root,file));
  }
  assert.ok(rules.includes('^baseline-music/system/?$ '+music));
  const local=readFileSync('systems/baseline-music/.htaccess','utf8');
  assert.doesNotMatch(readFileSync('sitewide/page-shell.php','utf8'),/baseline-music/);
  assert.ok(local.includes('^js/hymns\\.js(?:/.*)?$ /'+scores));
  assert.ok(local.includes('^baseline-music\\.html(?:/.*)?$ /'+music));
  writeFileSync(join(root,'sitewide/api/config.php'),`<?php
    function bl_session_start(){
      $_SESSION=['psychology_access_until'=>time()+300,'recipe_box_access_until'=>time()+(int)getenv('TTL')];
      register_shutdown_function(function(){echo http_response_code();});
    }
    function bl_no_cache_headers(){}
  `);
  writeFileSync(join(root,'sitewide/api/resource_authority.php'),"<?php require_once __DIR__.'/config.php';");
  writeFileSync(join(root,'systems/baseline-music/baseline-music.html'),'score page');
  mkdirSync(join(root,'systems/baseline-music/js'));
  writeFileSync(join(root,'systems/baseline-music/js/hymns.js'),'score data');
  writeFileSync(join(root,'systems/baseline-music/reviewed.json'),JSON.stringify({
    catalogueSha256:createHash('sha256').update('score data').digest('hex'),pages:['bells-9']
  }));
  const run=(file,ttl)=>execFileSync('php',[file],{cwd:root,encoding:'utf8',env:{...process.env,TTL:String(ttl)}});
  for(const ttl of [-10,0]){
    for(const page of [music,recipes]) assert.equal(run(page,ttl),'302');
    for(const resource of [scores,settings]) assert.equal(run(resource,ttl),'403');
  }
  assert.equal(run(music,60),'score page');
  assert.equal(run(scores,60),'score data');
  const folder='systems/baseline-music/editions';
  assert.match(readFileSync(folder+'/.htaccess','utf8'),/^Require all denied/m);
  mkdirSync(join(root,folder));
  writeFileSync(join(root,folder,'bells-9.png'),'last page');
  const plate=(page,ttl)=>execFileSync('php',['-r','$_GET["page"]=$argv[1]; require $argv[2];',page,scores],
    {cwd:root,encoding:'utf8',env:{...process.env,TTL:String(ttl)}});
  assert.equal(plate('bells-9',0),'403');
  assert.equal(plate('bells-9',60),'last page');
  assert.equal(plate('../bells-9',60),'404');
  writeFileSync(join(root,folder,'bells-10.png'),'unreviewed page');
  assert.equal(plate('bells-10',60),'404');
  writeFileSync(join(root,'systems/baseline-music/js/hymns.js'),'modified score data');
  assert.equal(run(scores,60),'503');
  assert.equal(plate('bells-9',60),'503');
});
