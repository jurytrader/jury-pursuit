// for the suites that are about something other than teams: every player gets a colour of their own at once, and a team nobody has renamed shows its player's name
module.exports=(f,b)=>{if(f!=='/index.html')return b;const cut=(s,x,y)=>{if(s.split(x).length!==2)throw Error('solo.js: not found once: '+x);return s.replace(x,()=>y)};
 let s=cut(String(b),"g.pl[k]?.[5]||plain(col(k));","g.pl[k]?.[5]||(j=>j?pn(j,g):plain(col(k)))(Object.keys(g.pl).find(j=>g.pl[j][4]===k));");
 return cut(s,"let seen='',","setInterval(()=>{$('opts').open=true;if(!S.code)return;const free=[0,1,2,3,4,5].find(i=>!members(TID(i)).length),t=side(S.pid),m=members(t);if($('td').open&&!side(tdK))seat(tdK,free);else if(t&&m.length>1&&m[0]!==S.pid)seat(S.pid,free);if($('td').open)$('td').close()},25);let seen='',")};
