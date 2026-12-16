/* 在 Claude 外單獨執行時，提供和 artifact 資料庫相同介面的本機資料庫（IndexedDB）。
   資料只存在這台裝置。名稱沿用 window.claude 只是為了相容介面，不會連到 Claude。 */
(function(){
  if(window.claude)return;
  var DB='redpen-db',ST='kv',mem={},ready=null,idb=null;
  function open(){return new Promise(function(ok,no){
    var r=indexedDB.open(DB,1);
    r.onupgradeneeded=function(){r.result.createObjectStore(ST)};
    r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)};
  })}
  function loadAll(db){return new Promise(function(ok,no){
    var out={},tx=db.transaction(ST,'readonly'),c=tx.objectStore(ST).openCursor();
    c.onsuccess=function(){var cur=c.result;if(cur){out[cur.key]=cur.value;cur.continue()}else ok(out)};
    c.onerror=function(){no(c.error)};
  })}
  function put(k,v){return new Promise(function(ok,no){var tx=idb.transaction(ST,'readwrite');tx.objectStore(ST).put(v,k);tx.oncomplete=ok;tx.onerror=function(){no(tx.error)}})}
  function del(k){return new Promise(function(ok,no){var tx=idb.transaction(ST,'readwrite');tx.objectStore(ST).delete(k);tx.oncomplete=ok;tx.onerror=function(){no(tx.error)}})}
  function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o))}
  function prune(){
    var days={};Object.keys(mem).forEach(function(k){var m=k.match(/^state\/bak-(\d{4}-\d{2}-\d{2})/);if(m)days[m[1]]=1});
    var keep=Object.keys(days).sort().slice(-3),ks=Object.keys(mem);
    ks.forEach(function(k){var m=k.match(/^state\/bak-(\d{4}-\d{2}-\d{2})/);if(m&&keep.indexOf(m[1])<0){delete mem[k];del(k).catch(function(){})}});
  }
  function init(){
    if(ready)return ready;
    ready=open().then(function(db){idb=db;return loadAll(db)}).then(function(all){
      mem=all;
      return fetch('seed.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null});
    }).then(function(seed){
      var cur=mem['_meta/seed'],v=seed&&seed.v;
      if(seed&&(!cur||cur.v!==v)){
        var jobs=[];
        Object.keys(seed.cols).forEach(function(c){seed.cols[c].forEach(function(d){var k=c+'/'+d.id;if(!(k in mem)){mem[k]=d.data;jobs.push(put(k,d.data))}})});
        mem['_meta/seed']={v:v};jobs.push(put('_meta/seed',{v:v}));
        return Promise.all(jobs);
      }
    }).then(function(){
      try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
    }).catch(function(){});
    return ready;
  }
  var dbApi={
    collection:function(name){return {get:function(){return init().then(function(){
      var pre=name+'/',docs=[];
      Object.keys(mem).forEach(function(k){if(k.indexOf(pre)===0&&k.indexOf('/',pre.length)<0){var id=k.slice(pre.length),d=mem[k];docs.push({id:id,data:function(){return clone(d)}})}});
      return {docs:docs};
    })}}},
    doc:function(path){return {
      get:function(){return init().then(function(){var d=mem[path];return {id:path.split('/').pop(),exists:d!==undefined,data:function(){return clone(d)}}})},
      set:function(o){return init().then(function(){var v=clone(o);mem[path]=v;return put(path,v)}).then(function(){if(/^state\/bak-/.test(path))prune()})},
      delete:function(){return init().then(function(){delete mem[path];return del(path)})}
    }}
  };
  var dl={save:function(o){
    var blob=new Blob([o.data],{type:'application/json'}),name=o.filename||'backup.json';
    try{var f=new File([blob],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:name})}catch(e){if(e&&e.name==='AbortError')return}
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000);
  }};
  window.claude={use:function(name){
    if(name==='db')return init().then(function(){return dbApi});
    if(name==='downloads')return Promise.resolve(dl);
    return Promise.resolve(null);
  }};
})();
