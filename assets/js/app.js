/* SP Calendar — client-side calendars. Bangla: official 2019 Bangladesh calendar.
   Hijri: tabular (Kuwaiti algorithm) — ALWAYS approximate, ±1 day vs moon sighting. */
(function(){
"use strict";
var BN_DIGITS="০১২৩৪৫৬৭৮৯";
function bn(n){ return String(n).replace(/[0-9]/g,function(d){return BN_DIGITS[d];}); }
function $(s,r){ return (r||document).querySelector(s); }
function $all(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }

/* ---------- Bangla calendar (official Bangladesh, revised 2019) ---------- */
/* Month lengths: Boishakh..Ashwin 31, Kartik..Magh 30, Falgun 29 (30 leap), Chaitra 30.
   Verified anchors: 14 Apr 2026 = 1 Boishakh 1433; 28 Nov 2026 = 13 Agrahayan 1433;
   16 Dec 2026 = 1 Poush 1433; 21 Feb 2026 = 8 Falgun 1432. */
var BN_MONTHS=[["বৈশাখ","Boishakh"],["জ্যৈষ্ঠ","Joishtho"],["আষাঢ়","Ashar"],["শ্রাবণ","Shrabon"],["ভাদ্র","Bhadro"],["আশ্বিন","Ashwin"],["কার্তিক","Kartik"],["অগ্রহায়ণ","Agrahayan"],["পৌষ","Poush"],["মাঘ","Magh"],["ফাল্গুন","Falgun"],["চৈত্র","Chaitra"]];
var BN_SEASONS=[["গ্রীষ্ম","Grishmo"],["গ্রীষ্ম","Grishmo"],["বর্ষা","Borsha"],["বর্ষা","Borsha"],["শরৎ","Shorot"],["শরৎ","Shorot"],["হেমন্ত","Hemonto"],["হেমন্ত","Hemonto"],["শীত","Sheet"],["শীত","Sheet"],["বসন্ত","Boshonto"],["বসন্ত","Boshonto"]];
var BN_WEEKDAYS=["রবিবার","সোমবার","মঙ্গলবার","বুধবার","বৃহস্পতিবার","শুক্রবার","শনিবার"];
var EN_WEEKDAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
var EN_MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
var BN_MONTHS_GREG=["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
function isLeap(y){ return y%4===0 && (y%100!==0 || y%400===0); }
function bnYearLen(by){ return isLeap(by+594) ? 366 : 365; } /* Feb of the Bangla year falls in Gregorian by+594 */
function bnMonthLens(by){
  var l=[31,31,31,31,31,31,30,30,30,30,29,30];
  if(bnYearLen(by)===366) l[10]=30;
  return l;
}
var EPOCH=new Date(2026,3,14); /* 1 Boishakh 1433 */
function daysBetween(a,b){ return Math.round((b.getTime()-a.getTime())/86400000); }
function banglaFromGreg(d){
  var delta=daysBetween(EPOCH,new Date(d.getFullYear(),d.getMonth(),d.getDate()));
  var by=1433;
  while(delta>=bnYearLen(by)){ delta-=bnYearLen(by); by++; }
  while(delta<0){ by--; delta+=bnYearLen(by); }
  var lens=bnMonthLens(by), m=0;
  while(delta>=lens[m]){ delta-=lens[m]; m++; }
  return {y:by,m:m+1,d:delta+1};
}
function gregFromBangla(by,m,d){
  var days=0;
  for(var y=1433;y<by;y++) days+=bnYearLen(y);
  for(var y2=1433;y2>by;y2--) days-=bnYearLen(y2-1);
  var lens=bnMonthLens(by);
  for(var i=0;i<m-1;i++) days+=lens[i];
  days+=d-1;
  var g=new Date(EPOCH.getTime()+days*86400000);
  return g;
}
function bnDateStr(b){ return bn(b.d)+" "+BN_MONTHS[b.m-1][0]+" "+bn(b.y)+" বঙ্গাব্দ"; }

/* ---------- Hijri calendar (tabular / Kuwaiti algorithm) ---------- */
var HJ_MONTHS=[["মুহাররম","Muharram"],["সফর","Safar"],["রবিউল আউয়াল","Rabi al-Awwal"],["রবিউস সানি","Rabi al-Thani"],["জমাদিউল আউয়াল","Jumada al-Ula"],["জমাদিউস সানি","Jumada al-Thani"],["রজব","Rajab"],["শাবান","Shaban"],["রমজান","Ramadan"],["শাওয়াল","Shawwal"],["জিলকদ","Dhul-Qadah"],["জিলহজ","Dhul-Hijjah"]];
function gregToJd(y,m,d){
  if(m<=2){ y-=1; m+=12; }
  var a=Math.floor(y/100), b=2-a+Math.floor(a/4);
  return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+b-1524.5;
}
function islamicToJd(y,m,d){
  return d+Math.ceil(29.5*(m-1))+(y-1)*354+Math.floor((3+11*y)/30)+1948439.5-1;
}
function jdToIslamic(jd){
  jd=Math.floor(jd)+0.5;
  var y=Math.floor((30*(jd-1948439.5)+10646)/10631);
  var m=Math.min(12, Math.ceil((jd-(29+islamicToJd(y,1,1)))/29.5)+1);
  var d=jd-islamicToJd(y,m,1)+1;
  return {y:y,m:m,d:Math.floor(d)};
}
function hijriAdj(){ var v=parseInt(localStorage.getItem("spc-hijri-adj")||"0",10); return isNaN(v)?0:Math.max(-2,Math.min(2,v)); }
function hijriFromGreg(d){
  var jd=gregToJd(d.getFullYear(),d.getMonth()+1,d.getDate());
  var h=jdToIslamic(jd+hijriAdj());
  return h;
}
function hjDateStr(h){ return bn(h.d)+" "+HJ_MONTHS[h.m-1][0]+" "+bn(h.y)+" হিজরি"; }

/* ---------- shared helpers ---------- */
function holidayMap(){ /* filled by build.py per page via window.SPC_HOLIDAYS, else {} */
  return window.SPC_HOLIDAYS||{};
}
function monthGridHTML(year,month){ /* month 0-based; week starts Saturday */
  var first=new Date(year,month,1);
  var startOffset=(first.getDay()+1)%7; /* Sat=0 */
  var days=new Date(year,month+1,0).getDate();
  var today=new Date(); today=new Date(today.getFullYear(),today.getMonth(),today.getDate());
  var hol=holidayMap();
  var html='<table class="cal"><thead><tr>';
  ["শনি","রবি","সোম","মঙ্গল","বুধ","বৃহ","শুক্র"].forEach(function(w,i){ html+='<th class="'+(i===0||i===6?"we":"")+'">'+w+'</th>'; });
  html+='</tr></thead><tbody>';
  var day=1;
  for(var r=0;r<6;r++){
    html+='<tr>';
    for(var c=0;c<7;c++){
      var idx=r*7+c;
      if(idx<startOffset||day>days){
        var prev=new Date(year,month,idx<startOffset?1-(startOffset-idx):days+(idx-startOffset-days)+1);
        html+='<td class="cal-cell other"><span class="gd">'+prev.getDate()+'</span></td>';
      } else {
        var d=new Date(year,month,day);
        var b=banglaFromGreg(d), h=hijriFromGreg(d);
        var key=year+"-"+String(month+1).padStart(2,"0")+"-"+String(day).padStart(2,"0");
        var cls="cal-cell"+((c===0||c===6)?" we":"")+(d.getTime()===today.getTime()?" today":"");
        html+='<td class="'+cls+'" data-date="'+key+'" tabindex="0"><span class="gd">'+bn(day)+'</span><span class="bn">'+bn(b.d)+" "+BN_MONTHS[b.m-1][0]+'</span><span class="hj">'+bn(h.d)+" "+HJ_MONTHS[h.m-1][0]+'</span>';
        if(hol[key]) html+='<span class="hol">'+hol[key]+'</span>';
        html+='</td>';
        day++;
      }
    }
    html+='</tr>';
    if(day>days) break;
  }
  html+='</tbody></table>';
  return html;
}
function showDayDetail(dateStr){
  var p=dateStr.split("-"); var d=new Date(+p[0],+p[1]-1,+p[2]);
  var b=banglaFromGreg(d), h=hijriFromGreg(d);
  var hol=holidayMap()[dateStr];
  var doy=daysBetween(new Date(d.getFullYear(),0,1),d)+1;
  var box=$("#dayDetail");
  if(!box) return;
  box.innerHTML='<h3>'+bn(d.getDate())+" "+BN_MONTHS_GREG[d.getMonth()]+" "+bn(d.getFullYear())+" — "+BN_WEEKDAYS[d.getDay()]+'</h3>'
    +'<p><strong>বাংলা:</strong> '+bnDateStr(b)+' · ঋতু '+BN_SEASONS[b.m-1][0]+'</p>'
    +'<p><strong>হিজরি (তালিকাভিত্তিক, আনুমানিক):</strong> '+hjDateStr(h)+' — চাঁদ দেখার উপর ±১ দিন ভিন্ন হতে পারে।</p>'
    +'<p><strong>ইংরেজি:</strong> '+EN_WEEKDAYS[d.getDay()]+", "+EN_MONTHS[d.getMonth()]+" "+d.getDate()+", "+d.getFullYear()+'</p>'
    +'<p><strong>বছরের দিন:</strong> '+bn(doy)+'তম দিন / '+bn(isLeap(d.getFullYear())?366:365)+' দিনের বছর</p>'
    +(hol?'<p><span class="badge amber">ছুটি</span> '+hol+'</p>':'<p class="muted">এই দিনে কোনো সরকারি ছুটি নেই।</p>');
  box.scrollIntoView({behavior:"smooth",block:"nearest"});
}

/* ---------- live clocks & today ---------- */
function tickClock(){
  var now=new Date();
  var el=$("#liveClock");
  if(el) el.textContent=now.toLocaleTimeString("bn-BD",{timeZone:"Asia/Dhaka",hour:"2-digit",minute:"2-digit",second:"2-digit"});
  var de=$("#liveDateEn");
  if(de) de.textContent=now.toLocaleDateString("bn-BD",{timeZone:"Asia/Dhaka",weekday:"long",day:"numeric",month:"long",year:"numeric"});
  var b=banglaFromGreg(now), h=hijriFromGreg(now);
  var bb=$("#todayBangla"); if(bb) bb.textContent=bnDateStr(b);
  var hh=$("#todayHijri"); if(hh) hh.textContent=hjDateStr(h);
  var gg=$("#todayGreg"); if(gg) gg.textContent=bn(now.getDate())+" "+BN_MONTHS_GREG[now.getMonth()]+" "+bn(now.getFullYear())+" · "+BN_WEEKDAYS[now.getDay()];
  var grid=$("#homeMonthGrid");
  if(grid && !grid.dataset.rendered){
    grid.innerHTML=monthGridHTML(now.getFullYear(),now.getMonth());
    grid.dataset.rendered="1";
    bindCells(grid);
  }
  var cd=$("#countdownLive");
  if(cd && cd.dataset.target){
    var t=new Date(cd.dataset.target).getTime()-Date.now();
    if(t<0){ cd.textContent="সময় শেষ হয়েছে।"; }
    else{
      var dd=Math.floor(t/86400000), hh2=Math.floor(t%86400000/3600000), mm=Math.floor(t%3600000/60000), ss=Math.floor(t%60000/1000);
      cd.textContent=bn(dd)+" দিন "+bn(hh2)+" ঘণ্টা "+bn(mm)+" মিনিট "+bn(ss)+" সেকেন্ড";
    }
  }
  $all("[data-world-clock]").forEach(function(c){
    var tz=c.getAttribute("data-world-clock");
    try{ c.textContent=new Date().toLocaleTimeString("bn-BD",{timeZone:tz,hour:"2-digit",minute:"2-digit",second:"2-digit"}); }catch(e){}
  });
  $all("[data-world-date]").forEach(function(c){
    var tz=c.getAttribute("data-world-date");
    try{ c.textContent=new Date().toLocaleDateString("bn-BD",{timeZone:tz,weekday:"long",day:"numeric",month:"long"}); }catch(e){}
  });
}
function bindCells(root){
  $all(".cal-cell[data-date]",root||document).forEach(function(cell){
    cell.addEventListener("click",function(){ showDayDetail(cell.getAttribute("data-date")); });
    cell.addEventListener("keydown",function(e){ if(e.key==="Enter") showDayDetail(cell.getAttribute("data-date")); });
  });
}

/* ---------- converters & calculators ---------- */
function doBanglaConvert(){
  var y=parseInt($("#bgY").value,10), m=parseInt($("#bgM").value,10), d=parseInt($("#bgD").value,10);
  var out=$("#bgResult"); if(!out) return;
  if(!y||!m||!d){ out.textContent="সব ঘর পূরণ করুন।"; return; }
  var g=gregFromBangla(y,m,d);
  out.innerHTML="ইংরেজি তারিখ: <strong>"+bn(g.getDate())+" "+BN_MONTHS_GREG[g.getMonth()]+" "+bn(g.getFullYear())+" ("+BN_WEEKDAYS[g.getDay()]+")</strong>";
}
function doGregConvert(){
  var y=parseInt($("#grY").value,10), m=parseInt($("#grM").value,10), d=parseInt($("#grD").value,10);
  var out=$("#grResult"); if(!out) return;
  if(!y||!m||!d){ out.textContent="সব ঘর পূরণ করুন।"; return; }
  var b=banglaFromGreg(new Date(y,m-1,d));
  out.innerHTML="বাংলা তারিখ: <strong>"+bnDateStr(b)+"</strong> · ঋতু "+BN_SEASONS[b.m-1][0];
}
function doHijriConvert(){
  var y=parseInt($("#hjY").value,10), m=parseInt($("#hjM").value,10), d=parseInt($("#hjD").value,10);
  var out=$("#hjResult"); if(!out) return;
  if(!y||!m||!d){ out.textContent="সব ঘর পূরণ করুন।"; return; }
  var jd=islamicToJd(y,m,d);
  var g=new Date((jd-2440587.5)*86400000);
  out.innerHTML="ইংরেজি তারিখ (তালিকাভিত্তিক, আনুমানিক): <strong>"+bn(g.getUTCDate())+" "+BN_MONTHS_GREG[g.getUTCMonth()]+" "+bn(g.getUTCFullYear())+"</strong> — চাঁদ দেখার উপর ±১ দিন ভিন্ন হতে পারে।";
}
function doDateCalc(){
  var a=$("#dcA").value, b=$("#dcB").value, out=$("#dcResult");
  if(!out) return;
  if(!a||!b){ out.textContent="দুটি তারিখই দিন।"; return; }
  var d1=new Date(a), d2=new Date(b);
  var diff=Math.abs(Math.round((d2-d1)/86400000));
  var weeks=Math.floor(diff/7), rem=diff%7;
  out.innerHTML="পার্থক্য: <strong>"+bn(diff)+" দিন</strong> ("+bn(weeks)+" সপ্তাহ "+bn(rem)+" দিন)";
}
function doAddDays(){
  var a=$("#adA").value, n=parseInt($("#adN").value,10), out=$("#adResult");
  if(!out) return;
  if(!a||isNaN(n)){ out.textContent="তারিখ ও দিনের সংখ্যা দিন।"; return; }
  var d=new Date(a); d.setDate(d.getDate()+n);
  var b=banglaFromGreg(d);
  out.innerHTML="ফল: <strong>"+bn(d.getDate())+" "+BN_MONTHS_GREG[d.getMonth()]+" "+bn(d.getFullYear())+" ("+BN_WEEKDAYS[d.getDay()]+")</strong> · বাংলা: "+bnDateStr(b);
}
function doAge(){
  var a=$("#ageD").value, out=$("#ageResult");
  if(!out) return;
  if(!a){ out.textContent="জন্ম তারিখ দিন।"; return; }
  var birth=new Date(a), now=new Date();
  var y=now.getFullYear()-birth.getFullYear(), m=now.getMonth()-birth.getMonth(), d=now.getDate()-birth.getDate();
  if(d<0){ m--; d+=new Date(now.getFullYear(),now.getMonth(),0).getDate(); }
  if(m<0){ y--; m+=12; }
  var next=new Date(now.getFullYear(),birth.getMonth(),birth.getDate());
  if(next<now) next=new Date(now.getFullYear()+1,birth.getMonth(),birth.getDate());
  var daysLeft=Math.round((next-now)/86400000);
  out.innerHTML="আপনার বয়স: <strong>"+bn(y)+" বছর "+bn(m)+" মাস "+bn(d)+" দিন</strong><br>পরের জন্মদিন: "+bn(next.getDate())+" "+BN_MONTHS_GREG[next.getMonth()]+" "+bn(next.getFullYear())+" — আর "+bn(daysLeft)+" দিন বাকি।";
}

/* ---------- events & reminders (localStorage only, starts empty) ---------- */
function loadEvents(){
  var list=$("#eventList"); if(!list) return;
  var evs=[]; try{ evs=JSON.parse(localStorage.getItem("spc-events")||"[]"); }catch(e){}
  if(!evs.length){ list.innerHTML='<p class="muted">এখনো কোনো ইভেন্ট নেই — নিচের ফর্ম থেকে আপনার প্রথম ইভেন্ট যোগ করুন। ইভেন্ট শুধু এই ব্রাউজারে সংরক্ষিত হয়।</p>'; return; }
  evs.sort(function(a,b){ return a.date<b.date?-1:1; });
  list.innerHTML=evs.map(function(e,i){
    return '<li><div class="date-chip"><b>'+bn(e.date.slice(8,10))+'</b><span>'+BN_MONTHS_GREG[+e.date.slice(5,7)-1]+'</span></div><div><strong>'+e.title+'</strong><br><span class="muted">'+e.date+(e.note?" — "+e.note:"")+'</span></div><button class="btn ghost" data-del-ev="'+i+'">মুছুন</button></li>';
  }).join("");
  $all("[data-del-ev]").forEach(function(b){ b.addEventListener("click",function(){
    var evs2=JSON.parse(localStorage.getItem("spc-events")||"[]");
    evs2.splice(+b.getAttribute("data-del-ev"),1);
    localStorage.setItem("spc-events",JSON.stringify(evs2)); loadEvents();
  }); });
}
function loadReminders(){
  var list=$("#reminderList"); if(!list) return;
  var rs=[]; try{ rs=JSON.parse(localStorage.getItem("spc-reminders")||"[]"); }catch(e){}
  if(!rs.length){ list.innerHTML='<p class="muted">এখনো কোনো রিমাইন্ডার নেই। রিমাইন্ডার শুধু এই ট্যাব খোলা থাকলে কাজ করে — ট্যাব বন্ধ থাকলে কোনো নোটিফিকেশন আসবে না।</p>'; return; }
  list.innerHTML=rs.map(function(r,i){
    return '<li><div><strong>'+r.title+'</strong><br><span class="muted">'+r.when.replace("T"," ")+'</span></div><button class="btn ghost" data-del-rm="'+i+'">মুছুন</button></li>';
  }).join("");
  $all("[data-del-rm]").forEach(function(b){ b.addEventListener("click",function(){
    var rs2=JSON.parse(localStorage.getItem("spc-reminders")||"[]");
    rs2.splice(+b.getAttribute("data-del-rm"),1);
    localStorage.setItem("spc-reminders",JSON.stringify(rs2)); loadReminders();
  }); });
}

/* ---------- search ---------- */
var SEARCH_INDEX=[
  ["হোম","/","আজকের তারিখ, বাংলা, হিজরি ও ইংরেজি"],["ক্যালেন্ডার","/calendar/","মাসের ক্যালেন্ডার"],
  ["বাংলা ক্যালেন্ডার","/bangla-calendar/","বাংলা বছর, মাস, রূপান্তর"],["হিজরি ক্যালেন্ডার","/hijri-calendar/","হিজরি বছর, মাস, রূপান্তর"],
  ["ছুটির দিন ২০২৬","/holidays/","সরকারি ছুটির তালিকা"],["আন্তর্জাতিক দিবস","/international-days/","বিশ্ব দিবস"],
  ["ইভেন্ট","/events/","নিজের ইভেন্ট"],["রিমাইন্ডার","/reminders/","মনে করিয়ে দেওয়া"],
  ["তারিখ হিসাব","/date-calculator/","দুই তারিখের পার্থক্য"],["বয়স হিসাব","/age-calculator/","বয়স ও জন্মদিন"],
  ["কাউন্টডাউন","/countdown/","ঈদ, পহেলা বৈশাখ, নতুন বছর"],["বিশ্ব ঘড়ি","/world-clock/","ঢাকা, কলকাতা, লন্ডন, নিউইয়র্ক, দুবাই"],
  ["আমাদের সম্পর্কে","/about/","SP Calendar পরিচিতি"],["যোগাযোগ","/contact/","যোগাযোগ ফর্ম"],["ডেভেলপার","/developer/","SP Siam Ahmed"]
];
function doSearch(q){
  var box=$("#searchResults"); if(!box) return;
  q=(q||"").trim().toLowerCase();
  if(q.length<2){ box.style.display="none"; box.innerHTML=""; return; }
  var hits=SEARCH_INDEX.filter(function(it){ return (it[0]+it[2]).toLowerCase().indexOf(q)>-1; }).slice(0,8);
  if(!hits.length){ box.innerHTML='<a href="#">কিছু পাওয়া যায়নি</a>'; box.style.display="block"; return; }
  box.innerHTML=hits.map(function(it){ return '<a href="'+it[1]+'"><strong>'+it[0]+'</strong> <span class="muted">— '+it[2]+'</span></a>'; }).join("");
  box.style.display="block";
}

/* ---------- init ---------- */
document.addEventListener("DOMContentLoaded",function(){
  var mb=$("#menuBtn"); if(mb) mb.addEventListener("click",function(){ $("#sidebar").classList.toggle("open"); });
  var db=$("#darkBtn"); if(db) db.addEventListener("click",function(){
    document.body.classList.toggle("dark");
    localStorage.setItem("spc-dark",document.body.classList.contains("dark")?"1":"0");
  });
  if(localStorage.getItem("spc-dark")==="1") document.body.classList.add("dark");
  var si=$("#siteSearch");
  if(si){ si.addEventListener("input",function(){ doSearch(si.value); });
    si.addEventListener("keydown",function(e){ if(e.key==="Enter"){ var f=$("#searchResults a"); if(f) window.location.href=f.getAttribute("href"); } });
    document.addEventListener("click",function(e){ var b=$("#searchResults"); if(b && !e.target.closest(".search")) b.style.display="none"; });
  }
  bindCells(document);
  tickClock(); setInterval(tickClock,1000);
  var b1=$("#bgConvertBtn"); if(b1) b1.addEventListener("click",doBanglaConvert);
  var b2=$("#grConvertBtn"); if(b2) b2.addEventListener("click",doGregConvert);
  var b3=$("#hjConvertBtn"); if(b3) b3.addEventListener("click",doHijriConvert);
  var b4=$("#dcBtn"); if(b4) b4.addEventListener("click",doDateCalc);
  var b5=$("#adBtn"); if(b5) b5.addEventListener("click",doAddDays);
  var b6=$("#ageBtn"); if(b6) b6.addEventListener("click",doAge);
  var adj=$("#hijriAdj");
  if(adj){ adj.value=String(hijriAdj());
    adj.addEventListener("change",function(){ localStorage.setItem("spc-hijri-adj",adj.value); location.reload(); }); }
  var ef=$("#eventForm");
  if(ef) ef.addEventListener("submit",function(e){ e.preventDefault();
    var t=$("#evTitle").value.trim(), d=$("#evDate").value, n=$("#evNote").value.trim();
    if(!t||!d) return;
    var evs=[]; try{ evs=JSON.parse(localStorage.getItem("spc-events")||"[]"); }catch(err){}
    evs.push({title:t,date:d,note:n}); localStorage.setItem("spc-events",JSON.stringify(evs));
    ef.reset(); loadEvents();
  });
  var rf=$("#reminderForm");
  if(rf) rf.addEventListener("submit",function(e){ e.preventDefault();
    var t=$("#rmTitle").value.trim(), w=$("#rmWhen").value;
    if(!t||!w) return;
    var rs=[]; try{ rs=JSON.parse(localStorage.getItem("spc-reminders")||"[]"); }catch(err){}
    rs.push({title:t,when:w}); localStorage.setItem("spc-reminders",JSON.stringify(rs));
    rf.reset(); loadReminders();
  });
  loadEvents(); loadReminders();
  var cf=$("#contactForm");
  if(cf) cf.addEventListener("submit",function(e){ e.preventDefault();
    $("#contactMsg").innerHTML='<p class="result">ধন্যবাদ! এটি একটি ডেমো ফর্ম — বার্তা কোথাও পাঠানো হয়নি, শুধু আপনার ব্রাউজারে দেখানো হচ্ছে।</p>';
  });
  var cdBtns=$all("[data-countdown-target]");
  cdBtns.forEach(function(b){ b.addEventListener("click",function(){
    var cd=$("#countdownLive"); if(cd){ cd.dataset.target=b.getAttribute("data-countdown-target"); $("#countdownName").textContent=b.textContent; tickClock(); }
  }); });
  var custom=$("#customCountdownBtn");
  if(custom) custom.addEventListener("click",function(){
    var v=$("#customCountdownDate").value; if(!v) return;
    var cd=$("#countdownLive"); cd.dataset.target=v; $("#countdownName").textContent="আপনার নির্ধারিত সময়"; tickClock();
  });
});
})();
