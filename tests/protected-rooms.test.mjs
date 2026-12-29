import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {requirePhp} from './support/php-prerequisite.mjs';

const read = file => readFileSync(file,'utf8');
test('Music page and score sources use protected PHP entry points',()=>{
  assert.ok(read('.htaccess').includes('^baseline-music/system/?$ systems/baseline-music/baseline-music.php'));
  const rules = read('systems/baseline-music/.htaccess');
  assert.ok(rules.includes('^baseline-music\\.html$ baseline-music.php'));
  assert.ok(rules.includes('^js/hymns\\.js$ scores.php'));
  assert.doesNotMatch(read('sitewide/page-shell.php'),/baseline-music/);
});

test('Shared room PIN returns both destinations, independent of personal access and account status', t=>{
  if (!requirePhp(t)) return;
  const root = mkdtempSync(join(tmpdir(),'room-check-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const access = 'sitewide/api/protected_access.php';
  const music = 'systems/baseline-music/baseline-music.php';
  const scores = 'systems/baseline-music/scores.php';
  const settings = 'systems/baseline-recipe-box/api/settings.php';
  const kitchen = 'systems/baseline-recipe-box/baseline-recipe-box.php';
  for(const file of [music,scores,settings,kitchen,'sitewide/api/room_access.php',
    'systems/baseline-music/baseline-music.html','systems/baseline-music/js/hymns.js']){
    mkdirSync(join(root,dirname(file)),{recursive:true});
    copyFileSync(file,join(root,file));
  }
  // Exercise the real registry and session lifecycle using only an isolated test code.
  writeFileSync(join(root,access),read(access).replace(/'code_hash' => [^\n]+/,
    "'code_hash' => password_hash('00000000',PASSWORD_DEFAULT),"));
  writeFileSync(join(root,'sitewide/api/resource_authority.php'),'<?php');
  writeFileSync(join(root,'sitewide/api/config.php'),`<?php
    function bl_session_start(){session_id(is_file('sid')?file_get_contents('sid'):'room-test');session_start();register_shutdown_function(function(){file_put_contents('sid',session_id());});}
    function bl_no_cache_headers(){}
    function bl_input_json(){return json_decode(getenv('PAYLOAD'),true);}
    function bl_require_rate_limit(...$args){}
    function bl_json($value,$status=200){echo json_encode([$status,$value]);exit;}
    function bl_require_user_id(){bl_json(['error'=>'authentication_required'],401);}
  `);
  const run = (file,data={},uri="")=>execFileSync('php',['-d','session.save_path='+root,file],{
    cwd:root,encoding:'utf8',env:{...process.env,REQUEST_URI:uri,PAYLOAD:JSON.stringify(data),REQUEST_METHOD:'POST'}
  });
  const api = payload=>JSON.parse(run(access,payload));
  const denied = ()=>{
    assert.equal(run(music),'');
    assert.equal(run(kitchen),'');
    assert.equal(JSON.parse(run(scores))[0],403);
    assert.equal(JSON.parse(run(settings))[0],403);
  };
  denied();
  assert.equal(api({code:'00000001'})[0],401);
  denied();
  const [status,selection]=api({code:'00000000'});
  assert.equal(status,200);
  assert.deepEqual(selection.rooms,[
    {label:'Music Room',href:'/baseline-music/system'},
    {label:'The Vibrant Kitchen',href:'/baseline-recipe-box/recipes'}
  ]);
  assert.match(run(music),/<title>Music Room<\/title>/);
  assert.match(run(scores),/baselineHymns/);
  assert.equal(JSON.parse(run(settings))[0],401);
  assert.equal(api({action:'lock',section:selection.section})[0],200);
  denied();
  const detail = '/baseline-recipe-box/recipes/broccoli-quiche?version=vegan';
  assert.equal(run(kitchen,{},detail),'');
  const [,afterPin] = api({code:'00000000'});
  assert.equal(afterPin.rooms[1].href,detail);
  assert.equal(afterPin.rooms[0].href,'/baseline-music/system');
  assert.deepEqual(api({code:'00000000'})[1].rooms,selection.rooms);
});
