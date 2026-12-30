(function () {
  if (window.__smartAgentWidget) return;
  window.__smartAgentWidget = true;
  var current = document.currentScript;
  var key = current && current.getAttribute("data-agent-key");
  var api = current && current.getAttribute("data-api") || "https://ai-agent-studio-blue.vercel.app/api/public/agent";
  if (!key) return;
  var style = document.createElement("style");
  style.textContent = "#sa-launch{position:fixed;z-index:2147483000;right:18px;bottom:18px;border:0;border-radius:28px;padding:13px 18px;background:#0f766e;color:white;font:600 14px Arial;cursor:pointer;box-shadow:0 8px 24px #0002}#sa-panel{display:none;position:fixed;z-index:2147483001;right:16px;bottom:78px;width:min(360px,calc(100vw - 24px));height:min(520px,calc(100dvh - 100px));background:white;border:1px solid #ddd;border-radius:18px;box-shadow:0 16px 50px #0003;overflow:hidden;direction:rtl;font:14px Arial;color:#172b3a}#sa-panel.open{display:flex;flex-direction:column}#sa-head{padding:15px;background:#123047;color:white;font-weight:bold}#sa-log{flex:1;overflow:auto;padding:12px;background:#f6f8fa;display:flex;flex-direction:column;gap:9px}.sa-msg{padding:10px 12px;border-radius:13px;max-width:86%;line-height:1.7;white-space:pre-wrap}.sa-bot{align-self:flex-start;background:white;border:1px solid #e5e7eb}.sa-user{align-self:flex-end;background:#d8f1eb}#sa-form{display:flex;gap:7px;padding:10px;border-top:1px solid #eee}#sa-input{min-width:0;flex:1;border:1px solid #ddd;border-radius:10px;padding:10px;font:14px Arial}#sa-send{border:0;border-radius:10px;padding:0 14px;background:#0f766e;color:white}@media(max-width:480px){#sa-panel{right:8px;width:calc(100vw - 16px)}}";
  document.head.appendChild(style);
  var launch=document.createElement("button");launch.id="sa-launch";launch.textContent="✦ اسأل المساعد";
  var panel=document.createElement("section");panel.id="sa-panel";panel.innerHTML='<div id="sa-head">المساعد الذكي</div><div id="sa-log" aria-live="polite"></div><form id="sa-form"><input id="sa-input" maxlength="1200" placeholder="اكتب سؤالك..." autocomplete="off"><button id="sa-send">إرسال</button></form>';
  document.body.append(launch,panel);
  var log=panel.querySelector("#sa-log"), input=panel.querySelector("#sa-input"), form=panel.querySelector("#sa-form");
  function add(text,who){var el=document.createElement("div");el.className="sa-msg "+(who==="user"?"sa-user":"sa-bot");el.textContent=text;log.appendChild(el);log.scrollTop=log.scrollHeight;}
  add("أهلاً بك! كيف يمكنني مساعدتك؟","bot");
  launch.onclick=function(){panel.classList.toggle("open");input.focus();};
  form.onsubmit=async function(e){e.preventDefault();var message=input.value.trim();if(!message)return;input.value="";add(message,"user");var btn=panel.querySelector("#sa-send");btn.disabled=true;try{var res=await fetch(api,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({key:key,message:message})});var data=await res.json();if(!res.ok)throw new Error(data.error||"تعذر الرد");add(data.reply||"لم أتمكن من فهم الطلب.","bot");if(data.action==="navigate"&&data.value){var target=document.createElement("a");target.href=data.value;target.textContent="فتح الصفحة المطلوبة";target.style.cssText="margin:0 12px 10px;color:#0f766e";panel.appendChild(target);} }catch(err){add(err.message||"حدث خطأ مؤقت.","bot");}finally{btn.disabled=false;input.focus();}};
})();
