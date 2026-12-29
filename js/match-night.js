/* Karmi match nights: shows the next night in the visitor's own time. Ends by itself after END; delete this file and the elements with data-mn to take it off. */
(function(){
  var H=36e5, W=168*H, LEN=2*H, END=Date.UTC(2027,1,1), FIRST=Date.UTC(2027,0,10,19);
  var now=Date.now(), t=/[?&]mn=(\d{12})/.exec(location.search);
  if(t){t=t[1];now=Date.UTC(+t.slice(0,4),t.slice(4,6)-1,+t.slice(6,8),+t.slice(8,10),+t.slice(10,12));}
  var s=FIRST; while(s+LEN<=now)s+=W;
  var l=document.documentElement.lang||"en"; if(l==="ar")l="ar-u-nu-latn";
  function show(){
    document.querySelectorAll("[data-mn]").forEach(function(el){
      if(s>=END)return;
      if(s<=now&&el.getAttribute("data-mn-now")){el.textContent=el.getAttribute("data-mn-now");return;}
      try{el.textContent=new Intl.DateTimeFormat(l,{weekday:el.hasAttribute("data-mn-long")?"long":"short",day:"numeric",month:el.hasAttribute("data-mn-long")?"long":"short",hour:"numeric",minute:"2-digit"}).format(s);}catch(e){}
    });
    document.querySelectorAll("[data-mn-wrap]").forEach(function(el){el.hidden=s>=END;});
    document.querySelectorAll("[data-mn-local]").forEach(function(el){el.hidden=s>=END;});
  }
  show();
  document.querySelectorAll("[data-mn-ics]").forEach(function(a){a.addEventListener("click",function(e){
    e.preventDefault();
    function z(d){return new Date(d).toISOString().replace(/[-:]|\.\d+/g,"");}
    var u=a.getAttribute("data-url"), x=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Karmi Game//Match nights//EN"];
    x.push("BEGIN:VEVENT","UID:karmi-match-night@karmi-game","DTSTAMP:"+z(now),"DTSTART:"+z(s),"DTEND:"+z(s+LEN),"RRULE:FREQ=WEEKLY;UNTIL="+z(END-1000),"SUMMARY:"+a.getAttribute("data-name"),"URL:"+u,"DESCRIPTION:"+u,"END:VEVENT");
    x.push("END:VCALENDAR");
    var b=URL.createObjectURL(new Blob([x.join("\r\n")+"\r\n"],{type:"text/calendar"})), d=document.createElement("a");
    d.href=b;d.download="karmi-match-nights.ics";document.body.appendChild(d);d.click();d.remove();setTimeout(function(){URL.revokeObjectURL(b);},2e4);
  });});
})();
