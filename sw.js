const CACHE_NAME="rar-rc71-portfolio-team-20261206-v74";
const APP_SHELL=[
  "./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./hero-rc65.png","./brand-horse-rc65.png","./system-master-sync.js","./system-master-sync-career-v6.js?v=recruitment-20261129","./assets/header-silks/silk.webp","./assets/header-silks/tokyo-tc.webp","./assets/header-silks/carrot.webp"
];
const SYSTEM_MASTER_SCRIPT='<script src="./system-master-sync-career-v6.js?v=recruitment-20261129" defer><\/script>';
function injectSystemMasterSync(html){
  const existing=/<script\b[^>]*\bsrc=["'][^"']*system-master-sync(?:-career-v[0-9]+)?\.js(?:[?][^"']*)?["'][^>]*>\s*<\/script>/gi;
  if(existing.test(html))return html.replace(existing,SYSTEM_MASTER_SCRIPT);
  return html.includes('</body>') ? html.replace('</body>',SYSTEM_MASTER_SCRIPT+'</body>') : html+SYSTEM_MASTER_SCRIPT;
}
const RC66_BRAND_CSS=`
/* RAR RC66 PUBLIC BETA FINAL */
.brand{gap:6px!important;}
.brand::before{content:""!important;display:inline-block!important;width:32px!important;height:28px!important;flex:0 0 32px!important;border:0!important;border-radius:0!important;transform:none!important;box-sizing:border-box!important;background:url("./brand-horse-rc65.png") center/contain no-repeat!important;}
.home-hero-natural{background-image:url("./hero-rc65.png")!important;background-position:center!important;background-size:cover!important;background-repeat:no-repeat!important;}
.feedback-card{background:linear-gradient(145deg,#fff,#f9fcfa)!important;border-color:#d9e6df!important;}
.feedback-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;}
.feedback-card-copy{margin-top:7px;font-size:10px;line-height:1.65;color:#6f7f77;}
.feedback-form-btn{display:flex;align-items:center;justify-content:center;width:100%;margin-top:10px;padding:11px 12px;border-radius:12px;background:#0f4a35;color:#fff!important;text-decoration:none!important;font-size:11px;font-weight:900;letter-spacing:.01em;box-shadow:0 3px 8px rgba(15,74,53,.14);}
.feedback-form-btn:active{transform:translateY(1px)}
`;
function makeRC66(html){
  let out=html
    .replaceAll("β Ver.1.0 RC64","β Ver.1.0 RC66")
    .replaceAll("RAR β Ver.1.0 RC64","RAR β Ver.1.0 RC66")
    .replaceAll("β Ver.1.0 RC65","β Ver.1.0 RC66")
    .replaceAll("RAR β Ver.1.0 RC65","RAR β Ver.1.0 RC66");

  // Public Beta: STANDARD相当を固定して無料開放。
  out=out
    .replace('<div class="plan-card"><span class="plan-badge">BETA ACCESS</span> <b id="currentPlanName">PREMIUM</b>','<div class="plan-card"><span class="plan-badge">PUBLIC BETA</span> <b id="currentPlanName">STANDARD</b>')
    .replace('<select id="betaPlanSelect" class="search-filter" style="margin-left:8px;max-width:135px">','<select id="betaPlanSelect" class="search-filter" style="display:none;margin-left:8px;max-width:135px" aria-hidden="true">')
    .replace('β版は全機能開放。正式版はFREE＝Official TOP10内、LIGHT＝Official TOP30内でカスタム、STANDARD以上＝全募集馬','Public Beta期間中はSTANDARD相当の機能を無料開放しています。PREMIUM機能は正式版に向けた予定機能です。')
    .replace('if(!state.points || typeof state.points!=="object") state.points={};','state.plan="standard";\nif(!state.points || typeof state.points!=="object") state.points={};')
    .replace('state.plan="premium"; // BETA: 全機能確認用。正式リリース時は契約プラン判定へ戻す','state.plan="standard"; // PUBLIC BETA: STANDARD相当を無料開放');

  // 2026-08-28 募集状況: No.13/22/38/51のみ募集中、その他78頭は満口。
  // HORSES配列のOfficial採点・順位・Personalデータ構造には触れず、fullフラグだけを更新。
  out=out.replace(/"full":false/g,'"full":true');
  out=out.replace(/("no":(?:13|22|38|51),(?:(?!\},\{"no":).)*?"full":)true/g,'$1false');

  // Public Beta利用条件・問い合わせ先を確定。
  out=out.replace(
    '<details class="public-info-details" style="margin-top:10px">\n    <summary><b>利用規約・お問い合わせ</b></summary>\n    <div class="note" style="margin-top:8px">正式公開前に運営者情報・問い合わせ先・利用規約・料金条件を確定し、この画面から確認できるようにします。</div>\n  </details>',
    `<details class="public-info-details" style="margin-top:10px">
    <summary><b>RAR Public Beta 利用条件</b></summary>
    <div class="note" style="margin-top:8px;line-height:1.7">
      RAR Public Betaは正式公開前の試用版です。Public Beta期間中は無料で利用でき、アカウント登録・ログイン・招待コードは不要です。<br><br>
      β版のため、不具合・表示崩れ・予期しない動作が発生する場合があります。機能・仕様・表示内容は予告なく変更される場合があります。<br><br>
      RARの評価・順位・分析内容は、将来の競走成績、賞金、出資成果を保証するものではありません。最終的な出資判断は利用者ご自身で行ってください。<br><br>
      Personal Point・お気に入り・メモ等のPersonalデータは現在この端末内に保存されます。端末変更、ブラウザデータ削除、アプリ削除等によりデータが失われる可能性があります。必要に応じてバックアップ機能をご利用ください。<br><br>
      正式版へのデータ引き継ぎは現時点では保証していません。Public Betaの終了時期および正式版の公開時期は未定です。
    </div>
  </details>
  <details class="public-info-details" style="margin-top:10px">
    <summary><b>お問い合わせ</b></summary>
    <div class="note" style="margin-top:8px;line-height:1.7">不具合・表示の問題・使いにくい点・改善要望・その他Public Betaに関するお問い合わせは、下の「お問い合わせ・不具合・改善要望」から専用フォームへお送りください。</div>
  </details>`
  );

  if(!out.includes('id="publicBetaFeedbackCard"')){
    out=out.replace('<div class="card" id="recoveryGuideCard">',`<div class="card feedback-card" id="publicBetaFeedbackCard">
  <div class="feedback-card-head"><div><h3 style="margin:0">お問い合わせ・不具合・改善要望</h3><div class="note" style="margin-top:3px">RAR Public Beta フィードバック</div></div><span class="local-save-badge">FEEDBACK</span></div>
  <div class="feedback-card-copy">不具合・表示の問題・使いにくい点・改善してほしい点・その他Public Betaに関するお問い合わせがありましたら、専用フォームからお知らせください。</div>
  <a class="feedback-form-btn" href="https://forms.gle/hPBRuoabfCfbDczq5" target="_blank" rel="noopener noreferrer">お問い合わせ・不具合・改善要望を送る</a>
</div>
<div class="card" id="recoveryGuideCard">`);
  }else{
    out=out
      .replace('<h3 style="margin:0">不具合・改善要望</h3>','<h3 style="margin:0">お問い合わせ・不具合・改善要望</h3>')
      .replace('不具合・表示の問題・使いにくい点・改善してほしい点がありましたら、専用フォームからお知らせください。','不具合・表示の問題・使いにくい点・改善してほしい点・その他Public Betaに関するお問い合わせがありましたら、専用フォームからお知らせください。')
      .replace('>不具合・改善要望を送る</a>','>お問い合わせ・不具合・改善要望を送る</a>');
  }

  const cleanup=`
/* RC66 Public Beta user-facing cleanup */
#betaTestCard,#betaStatusCard,#planSpecCard{display:none!important;}
#betaPlanSelect{display:none!important;}
`;
  if(out.includes("</style>")) out=out.replace("</style>",RC66_BRAND_CSS+cleanup+"\n</style>");
  else if(out.includes("</head>")) out=out.replace("</head>","<style>"+RC66_BRAND_CSS+cleanup+"</style></head>");
  return injectSystemMasterSync(out);
}

function makeAdminRC66(html){
  let out=html
    .replaceAll("β Ver.1.0 RC64","β Ver.1.0 RC66")
    .replaceAll("RAR β Ver.1.0 RC64","RAR β Ver.1.0 RC66")
    .replaceAll("β Ver.1.0 RC65","β Ver.1.0 RC66")
    .replaceAll("RAR β Ver.1.0 RC65","RAR β Ver.1.0 RC66");

  // ADMIN: 公開βとは別の内部確認モード。元のプラン切替UIを残す。
  out=out
    .replace('<div class="plan-card"><span class="plan-badge">BETA ACCESS</span> <b id="currentPlanName">PREMIUM</b>',
             '<div class="plan-card"><span class="plan-badge">ADMIN / INTERNAL</span> <b id="currentPlanName">PREMIUM</b>')
    .replace('β版は全機能開放。正式版はFREE＝Official TOP10内、LIGHT＝Official TOP30内でカスタム、STANDARD以上＝全募集馬',
             '管理者確認モード：FREE / LIGHT / STANDARD / PREMIUM の表示・挙動を切り替えて確認できます。公開Public Betaとは別の内部確認画面です。');

  // ADMIN: Public Beta側のSTANDARD強制を適用せず、元のプラン切替を利用。
  // 初回は本体既定のPREMIUM、以後は管理者が選択したstate.planを保持する。

  // 最新募集状況は公開βと同じ状態に同期。
  out=out.replace(/"full":false/g,'"full":true');
  out=out.replace(/("no":(?:13|22|38|51),(?:(?!\},\{"no":).)*?"full":)true/g,'$1false');

  const adminCss=`
/* RC66 ADMIN / INTERNAL */
#adminModeBanner{
  position:sticky;top:56px;z-index:39;
  margin:0 -14px 12px;padding:8px 14px;
  background:#7f1d1d;color:#fff;
  font-size:11px;font-weight:900;letter-spacing:.04em;
  box-shadow:0 2px 8px rgba(0,0,0,.15);
}
#adminModeBanner span{opacity:.82;font-weight:700;margin-left:7px}
#betaPlanSelect{display:inline-block!important;}
`;
  if(out.includes("</style>")) out=out.replace("</style>",RC66_BRAND_CSS+adminCss+"\n</style>");
  else if(out.includes("</head>")) out=out.replace("</head>","<style>"+RC66_BRAND_CSS+adminCss+"</style></head>");

  if(out.includes("<main>")){
    out=out.replace("<main>",'<main><div id="adminModeBanner">ADMIN / INTERNAL <span>公開βとは別の管理者確認モード</span></div>');
  }
  const adminSync=`<script>
window.__RAR_ADMIN_MODE__=true;
window.addEventListener("DOMContentLoaded",()=>{
  const sel=document.getElementById("betaPlanSelect");
  if(sel){
    sel.style.display="inline-block";
    sel.removeAttribute("aria-hidden");
  }
});
<\/script>`;
  out=out.replace("</body>",adminSync+"</body>");
  return injectSystemMasterSync(out);
}

self.addEventListener("install",event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);await Promise.allSettled(APP_SHELL.map(url=>cache.add(new Request(new URL(url,self.registration.scope),{cache:"reload"}))));})());self.skipWaiting();});
self.addEventListener("activate",event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)));await self.clients.claim();})());});
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET") return;
  const req=event.request; const url=new URL(req.url);

  // Standalone RaD demo is not an RAR navigation. Let the browser fetch it normally.
  // Keep every pre-existing RAR app-shell, admin, cache and offline route unchanged.
  if(url.origin===self.location.origin && url.pathname.startsWith(new URL("./rad-preview/",self.registration.scope).pathname)) return;

  // Read-only audit report/downloads must not be replaced by the RAR app shell.
  if(url.origin===self.location.origin && (url.pathname.endsWith('/career-audit-20261122.html')
    || /\/audit\/silk-2026-special-(?:career|growth-reference)-20261122\.(?:json|csv|md)$/.test(url.pathname))) return;

  // RAR /100 owner preview: render the preview HTML as-is.
  // Do not apply Public Beta STANDARD transformation or cache it as production index.
  if(url.pathname.endsWith("/rar100-preview.html")){
    event.respondWith((async()=>{
      try{
        const network=await fetch(req,{cache:"no-store"});
        if(!network.ok) throw new Error("HTTP "+network.status);
        return network;
      }catch(e){
        return new Response("RAR /100 preview requires network access.",{
          status:503,headers:{"content-type":"text/plain; charset=utf-8"}
        });
      }
    })());
    return;
  }

  // v10: /admin.html 自体を管理者画面として直接レンダリング。
  // query parameterや別PWAのstart_urlに依存しない。
  if(url.pathname.endsWith("/admin.html")){
    event.respondWith((async()=>{
      try{
        const network=await fetch("./index.html",{cache:"no-store"});
        if(!network.ok) throw new Error("HTTP "+network.status);
        const raw=await network.text();
        const rendered=makeAdminRC66(raw)
          .replace('<link rel="manifest" href="./manifest.webmanifest">','')
          .replace('<meta name="mobile-web-app-capable" content="yes">','')
          .replace('<meta name="apple-mobile-web-app-capable" content="yes">','');
        const headers=new Headers(network.headers);
        headers.set("content-type","text/html; charset=utf-8");
        headers.set("cache-control","no-store");
        return new Response(rendered,{status:200,headers});
      }catch(e){
        return new Response("RAR ADMIN requires network access.",{
          status:503,headers:{"content-type":"text/plain; charset=utf-8"}
        });
      }
    })());
    return;
  }

  if(req.mode==="navigate" || url.pathname.endsWith("/index.html")){
    event.respondWith((async()=>{
      const isAdmin=url.searchParams.get("rar_admin")==="1";
      const renderHtml=async(response,admin=false)=>{
        const raw=await response.text();
        const rendered=admin ? makeAdminRC66(raw) : makeRC66(raw);
        const headers=new Headers(response.headers);
        headers.set("content-type","text/html; charset=utf-8");
        headers.set("cache-control","no-store");
        return new Response(rendered,{status:200,headers});
      };

      // ADMIN is intentionally network-only.
      if(isAdmin){
        try{
          const network=await fetch("./index.html",{cache:"no-store"});
          if(!network.ok) throw new Error("HTTP "+network.status);
          return await renderHtml(network,true);
        }catch(e){
          return new Response("RAR ADMIN requires network access.",{
            status:503,headers:{"content-type":"text/plain; charset=utf-8"}
          });
        }
      }

      // Public PWA startup must never wait on the network. Return the app shell
      // immediately, then refresh the cached raw index in the background.
      const cached=(await caches.match("./index.html")) || (await caches.match("./"));
      if(cached){
        event.waitUntil((async()=>{
          try{
            const controller=new AbortController();
            const timer=setTimeout(()=>controller.abort(),5000);
            const network=await fetch("./index.html",{cache:"no-store",signal:controller.signal});
            clearTimeout(timer);
            if(network.ok){
              const cache=await caches.open(CACHE_NAME);
              await cache.put("./index.html",network.clone());
            }
          }catch{}
        })());
        return await renderHtml(cached,false);
      }

      // First install fallback: bounded network wait so Android never remains
      // indefinitely on the native PWA splash screen.
      try{
        const controller=new AbortController();
        const timer=setTimeout(()=>controller.abort(),5000);
        const network=await fetch(req,{cache:"no-store",signal:controller.signal});
        clearTimeout(timer);
        if(!network.ok) throw new Error("HTTP "+network.status);
        const cache=await caches.open(CACHE_NAME);
        await cache.put("./index.html",network.clone());
        return await renderHtml(network,false);
      }catch(e){
        return new Response("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><body style='margin:0;background:#0F3D2E;color:white;font-family:sans-serif;display:grid;place-items:center;min-height:100vh'><div>RARを起動できませんでした。通信を確認して再度開いてください。</div></body>",{
          status:503,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}
        });
      }
    })());return;
  }
  if(url.origin===self.location.origin){
    event.respondWith((async()=>{
      const versionedSync=/\/system-master-sync-career-v\d+\.js$/.test(url.pathname)&&url.searchParams.has("v");
      const cached=await caches.match(req,{ignoreSearch:!versionedSync});
      if(cached)return cached;
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),5000);
      try{
        const response=await fetch(req,{signal:controller.signal,cache:versionedSync?"no-store":"default"});
        if(response.ok){
          const cache=await caches.open(CACHE_NAME);
          cache.put(req,response.clone()).catch(()=>{});
        }
        return response;
      }catch{
        return new Response("",{status:504});
      }finally{
        clearTimeout(timer);
      }
    })());
  }
});

