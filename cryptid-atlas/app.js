'use strict';
(function(){
  var db=window.CRYPTID_DATABASE||[], sections=[['encounter','The Encounter'],['roots','Historical & Cultural Roots'],['theories','Theories & Skepticism'],['footprint','Cultural Footprint']], byId={},markers={},buttons={},current=null,body=document.body;
  var $=function(id){return document.getElementById(id)};
  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
  function rich(target,text){String(text||'').split('*').forEach(function(part,i){if(!part)return;target.appendChild(i%2?el('em',null,part):document.createTextNode(part))})}
  if(!window.L){$('entryList').appendChild(el('li','fineprint','The map library could not be loaded. Check your connection.'));return}
  var map=L.map('map',{minZoom:3,zoomControl:true}).setView([47.5,-73],5);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',subdomains:'abcd',maxZoom:20}).addTo(map);
  var pins=L.featureGroup().addTo(map),list=$('entryList');
  db.forEach(function(d){if(!d||!d.id||!d.coords)return;byId[d.id]=d;
    var icon=L.divIcon({className:'pin',html:'<span></span>',iconSize:[26,26],iconAnchor:[13,13]});
    var marker=L.marker(d.coords,{icon:icon,title:d.name,alt:d.name,keyboard:true}).addTo(pins);
    marker.on('click',function(){openEntry(d.id,true)});markers[d.id]=marker;
    var b=el('button','entry');b.type='button';b.appendChild(el('span','entry-name',d.name));b.appendChild(el('span','entry-meta',d.category+', '+d.region));
    b.addEventListener('click',function(){body.classList.remove('listing');$('listToggle').setAttribute('aria-expanded','false');openEntry(d.id,true)});
    var li=el('li');li.appendChild(b);list.appendChild(li);buttons[d.id]=b;
  });
  if(pins.getLayers().length)map.fitBounds(pins.getBounds().pad(.25),{maxZoom:6});else list.appendChild(el('li','fineprint','No entries loaded.'));
  function render(d){var root=$('readerBody');root.textContent='';var fig=el('figure','portrait'),plate=el('div','plate',d.name);
    if(d.imageUrl){var img=new Image();img.alt='Archival illustration of '+d.name;img.onerror=function(){if(img.parentNode)img.remove();if(!fig.contains(plate))fig.appendChild(plate)};img.src=d.imageUrl;fig.appendChild(img)}else fig.appendChild(plate);root.appendChild(fig);
    root.appendChild(el('p','kicker',d.category+', '+d.region));root.appendChild(el('h2',null,d.name));root.appendChild(el('p','status',d.status));root.appendChild(el('p','lede',d.summary));
    var tabs=el('div','tabs');tabs.setAttribute('role','tablist');var panel=el('div','panel');panel.setAttribute('role','tabpanel');var tabEls=[];
    function show(id,focus){tabEls.forEach(function(t){var selected=t.dataset.id===id;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;if(selected&&focus)t.focus()});panel.textContent='';var p=el('p');rich(p,d.sections&&d.sections[id]||'No text recorded for this section yet.');panel.appendChild(p)}
    sections.forEach(function(s){var t=el('button','tab',s[1]);t.type='button';t.dataset.id=s[0];t.setAttribute('role','tab');t.addEventListener('click',function(){show(s[0],false)});t.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var i=tabEls.indexOf(t),next=tabEls[(i+(e.key==='ArrowRight'?1:tabEls.length-1))%tabEls.length];show(next.dataset.id,true)}});tabs.appendChild(t);tabEls.push(t)});
    root.appendChild(tabs);root.appendChild(panel);show(sections[0][0],false);
    if(d.note)root.appendChild(el('p','note',d.note));if(d.links&&d.links.length){var ul=el('ul','links');d.links.forEach(function(link){var li=el('li'),a=el('a',null,link.label);a.href=link.url;a.target='_blank';a.rel='noopener noreferrer';li.appendChild(a);ul.appendChild(li)});root.appendChild(ul)}
  }
  function setActive(id){Object.keys(markers).forEach(function(k){var node=markers[k].getElement();if(node)node.classList.toggle('active',k===id);buttons[k].classList.toggle('active',k===id)})}
  function openEntry(id,fly){var d=byId[id];if(!d)return;current=id;render(d);$('reader').setAttribute('aria-hidden','false');$('reader').scrollTop=0;body.classList.add('reading');setActive(id);if(fly)map.flyTo(d.coords,Math.max(map.getZoom(),7),{duration:.8});try{history.replaceState(null,'','?cryptid='+encodeURIComponent(id))}catch(e){}}
  function closeEntry(){if(!current)return;current=null;body.classList.remove('reading');$('reader').setAttribute('aria-hidden','true');setActive(null);try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}}
  $('closeReader').addEventListener('click',closeEntry);document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(current)closeEntry();if(body.classList.contains('listing')){body.classList.remove('listing');$('listToggle').setAttribute('aria-expanded','false')}}});
  $('listToggle').addEventListener('click',function(){var on=body.classList.toggle('listing');this.setAttribute('aria-expanded',String(on))});
  var wanted=new URLSearchParams(location.search).get('cryptid');if(wanted&&byId[wanted])openEntry(wanted,true);
})();
