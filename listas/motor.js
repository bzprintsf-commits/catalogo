/* Motor del cotizador de listas: lee el texto y elige los productos. Sin IA y sin costo. Se usa en la página y en pruebas/probar.js */
(function(G){
var TIPOS=[],BYT={},BYC={},REG=[],VOC=null;
function norm(t){return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[“”"«»´`]/g,'').replace(/\bn(ro|um|umero)?\s*[°ºª.*'”]*\s*(?=\d)/g,'n ').replace(/\s+/g,' ').trim();}

/* ---------- catálogo ---------- */
function iniciar(t,p){
  var EX=new Set(t.excluir||[]); BYT={}; BYC={};
  var P=p.filter(function(x){return !x.sinStock&&x.price>0&&x.category!=='Juguetes'&&!EX.has(String(x.code))}); P.forEach(function(x){BYC[x.code]=x});
  REG=t.reglas.map(function(r){return [new RegExp('^(?:'+r[0]+')'),r[1]]}); TIPOS=t.tipos;
  TIPOS.forEach(function(ti){ var inc=new RegExp(ti.inc,'i'),exc=ti.exc?new RegExp(ti.exc,'i'):null,max=ti.max||1e12;
    ti.c=P.filter(function(x){return inc.test(x.name)&&!(exc&&exc.test(x.name))&&!(ti.uni&&x.unitsPerPack>1)&&x.price<=max}).sort(function(a,b){return a.price-b.price});
    BYT[ti.id]=ti; });
  return G.Motor;
}
var ME={u:/x ?(\d{1,3}) ?(?:u|L|Largas|Largos|Cortos|Cortas|Colores|\(|$|#|\+| )/i,h:/x? ?(\d{2,3}) ?(?:h|hjs)\b/i,cm:/(\d{2}) ?cm/i,gr:/(\d{2,4}) ?gr/i,ml:/(\d{2,4}) ?(?:ml|gr)/i,n:/N° ?0?(\d{1,2})\b/i};
function medida(p,m){ var k=p.name.match(ME[m]); return k?+k[1]:0; }
function piezas(ti,p){ if(ti.pz) for(var i=0;i<ti.pz.length;i++) if(new RegExp(ti.pz[i][0],'i').test(p.name)) return ti.pz[i][1]; return p.unitsPerPack>1?p.unitsPerPack:1; }

/* [lo que dice la lista, cómo figura en el producto, se evita si no lo piden] */
var ATR=[[/zurd/,/ZURD/i,1],[/grues|jumbo|gord/,/JUMBO|GORDO|TRIANG/i,1],[/cort[oa]s/,/CORT[OA]S/i,1],[/triangular/,/TRIANG/i,0],[/acuarelable/,/ACUAREL/i,1],
 [/fluo|fluorescente/,/FLUO|NEON/i,1],[/pastel/,/PASTEL/i,1],[/metaliz/,/METAL(?! C)/i,1],[/brillo|brillant|glitter/,/GLITTER|BRILL/i,1],[/acrilic/,/ACRIL/i,0],
 [/\bnegr[oa]s?\b/,/NEGRO/i,1],[/blanc[oa]s?\b/,/BLANC/i,0],[/\bcolou?r(es)?\b/,/\bCOLOR\b/i,0],
 [/cuadric/,/###/,1],[/rayad|renglon/,/===/,0],[/\blis[oa]s?\b/,/LISO/i,1],
 [/\babc\b/,/ABC/,0],[/n ?3\b|19 ?x ?2[34]/,/N.?.?3\b|^REP 3|19x2[34]|16x23|ESCOLAR|3A/i,0],[/n ?5\b/,/N.?.?5\b|REP 5|35x50/i,0],[/\ba4\b/,/A4/,0],[/oficio/,/OF\b|OFICIO|LEGAL/i,0],
 [/anillo|3a\b|aros/,/ 3A /,0],[/cordon/,/CORDON/i,0],[/cierre/,/CIERRE/i,1],[/solapa/,/SOL/i,0],[/deposito/,/C\/DEP/i,0],[/redond/,/REDOND/i,0],[/chat[oa]/,/CHAT/i,0],
 [/ingles/,/ESP\/ING/i,1],[/sinonim/,/SIN\/|SINON/i,1],[/politic/,/POLITICO/i,0],[/fisic/,/FIS/i,0],[/contorno|mudo/,/CONTORNO|MUDO/i,1],[/embalar|ancha/,/PACK|48x|36x/i,1],[/45/,/45/,0],[/60/,/60/,0],[/360/,/360/,0],[/tinta/,/TINTA|DUO/i,0],[/madera/,/MISIONERO|MADERA/i,0]];
var MARCAS=[[/rivadavia/,/\bRIV/i],[/\bexito/,/EXITO/i],[/triunfante/,/TRIUNF/i],[/ledesma/,/LED/i],[/gloria/,/GLORIA/i],[/husares/,/HUSARES/i],[/\bavon/,/AVON/i],[/potosi/,/POTOSI/i],[/faber/,/FABER/i],[/maped/,/MAPED/i],[/filgo/,/FILGO/i],[/\bbic\b/,/\bBIC\b/i],[/simball/,/SIMB/i],[/pelikan/,/PELIKAN/i],[/pizzini/,/PIZZINI/i],[/edding/,/EDDING/i],[/sharpie/,/SHARPIE/i],[/staedtler/,/STAEDTLER|NORIS/i],[/casio/,/CASIO/i],[/\balba\b/,/\bALBA/i],[/carioca/,/CARIOCA/i],[/playcolor/,/PLAYCOLOR/i],[/autor/,/AUTOR/i],[/boreal/,/BOREAL/i],[/estrada/,/ESTRADA/i],[/giotto/,/GIOTTO/i],[/liquid paper/,/LIQUID/i]];

/* unidades a comprar de un producto para lo que pide la lista */
function uds(it,p){ var ti=BYT[it.tipo]; if(!ti||!p) return it.cant;
  if(ti.suelto&&!it.pack) return Math.ceil(it.cant/piezas(ti,p));
  if(ti.mult&&it.sz&&it.sz.h){ var s=medida(p,'h'); if(s&&s<it.sz.h*.85) return it.cant*Math.round(it.sz.h/s); }
  return it.cant; }
function costo(it,p){return p.price*uds(it,p);}
/* productos que responden a lo que pide la lista (tamaño, tipo, marca), del más barato al más caro */
function cands(it){
  var ti=BYT[it.tipo]; if(!ti) return []; if(it._k===it.tipo+'|'+it.cant+'|'+it.ref) return it._c;
  var c=ti.c,T=norm(it.ref||''),f;
  function q(fn){ f=c.filter(fn); if(f.length) c=f; return f.length; }
  q(function(x){return !(x.availability==='local'&&x.localStock>0&&uds(it,x)>x.localStock)});
  var mk=MARCAS.filter(function(m){return m[0].test(T)}), suave=/\btipo\b|suger|simil|ejemplo|\bej\b/.test(T);
  var atr=function(a){ var nom=function(x){return a[1].test(x.name)};
    if(ti.ign&&new RegExp(ti.ign).test(a[1].source)) return; if(a[0].test(T)) q(nom); else if(a[2]) q(function(x){return !nom(x)}); };
  ATR.forEach(atr); if(ti.pref&&!/n ?\d|\ba4\b|oficio/.test(T)){ var pf=new RegExp(ti.pref,'i'); q(function(x){return pf.test(x.name)}); }
  if(!ti.conf) q(function(x){return !duda(it,x)});
  if(ti.m){ var M=it.sz&&it.sz[ti.m]||(ti.m==='ml'||ti.m==='gr')&&it.sz&&(it.sz.ml||it.sz.gr)||ti.def, lg=function(x){var s=medida(x,ti.m); return s?Math.abs(Math.log(s/M)):9;};
    var mn=Math.min.apply(null,c.map(lg)); if(mn<9) c=c.filter(function(x){return lg(x)<=Math.max(mn,Math.log(ti.tol||1.05))+1e-9}); }
  it._m=null; if(mk.length){ var s=c.filter(function(x){return mk.some(function(m){return m[1].test(x.name)})}); if(s.length){ if(suave) it._m=s; else c=s; } }
  c=c.slice().sort(function(a,b){return costo(it,a)-costo(it,b)});
  it._k=it.tipo+'|'+it.cant+'|'+it.ref; it._c=c; return c;
}
function elegir(it){ // {eco,med,alta}
  var c=cands(it),ti=BYT[it.tipo]; if(!c.length) return {};
  var por=function(re,minimo){ if(!re) return null; var l=re.split('|'); for(var i=0;i<l.length;i++){ var r=new RegExp(l[i],'i'),m=c.filter(function(x){return r.test(x.name)&&costo(it,x)>=minimo}); if(m.length) return m[0]; } return null; };
  var pc=function(k){return c[Math.min(c.length-1,Math.floor((c.length-1)*k))]}, P=ti.p||[.4,.75];
  var e=c[0], ce=costo(it,e), m=(it._m&&it._m.slice().sort(function(a,b){return a.price-b.price})[0])||por(ti.med,ce+1)||pc(P[0]), cm=costo(it,m);
  var a=por(ti.alta,cm+1)||pc(P[1]); if(costo(it,a)<cm) a=m;
  return {eco:e,med:m,alta:a};
}
/* motivo por el que un útil no se suma solo (se ofrece igual, con un toque) */
function duda(it,p){ var ti=BYT[it.tipo]; if(!ti||!p) return ''; if(ti.conf) return ti.conf;
  var z=piezas(ti,p); return ti.suelto&&!it.pack&&z>1&&it.cant/z<=.2&&p.price>3300?'Se vende por paquete de '+z+'.':''; }
function prod(it,niv){ if(it.code&&BYC[it.code]) return BYC[it.code]; var p=elegir(it)[niv]; return p&&!duda(it,p)?p:null; }

/* ---------- nombres que se entienden ---------- */
var PRI=[[/^LAPIZ\/COLOR/i,'Lápices de colores'],[/^LAPIZ\/PASTA/i,'Crayones'],[/^LAPIZ GRAFITO/i,'Lápiz negro'],[/^(CUADERNO|CUA) T\/D/i,'Cuaderno tapa dura'],[/^CUA T\/B/i,'Cuaderno tapa blanda'],[/^CUA T\/E/i,'Cuaderno con espiral'],[/^CUA /i,'Cuaderno '],[/^ADH VINIL\. COLOR PLASTICOLA/i,'Plasticola de color'],[/^ADH VINIL\. FLUO PLASTICOLA/i,'Plasticola flúo'],[/^ADH VINIL\. PLASTICOLA/i,'Plasticola'],[/^ADH VINIL\./i,'Adhesivo vinílico'],[/^ADH EN BARRA/i,'Adhesivo en barra'],[/^ADH SINTETICO/i,'Adhesivo'],[/^ADH GLITTER/i,'Adhesivo con brillos'],[/^ADH /i,'Adhesivo '],[/^MARC /i,'Marcador '],[/^BOLIG RETR\./i,'Birome retráctil'],[/^BOLIG /i,'Birome '],[/^SACAP\./i,'Sacapuntas'],[/^TRANSP /i,'Transportador '],[/^ESCUA /i,'Escuadra '],[/^RESALT\./i,'Resaltador'],[/^CARP\*? N3/i,'Carpeta N°3'],[/^CARP\*? 3A/i,'Carpeta 3 anillos'],[/^CARP\*? 2A/i,'Carpeta 2 anillos'],[/^CARP\*? /i,'Carpeta '],[/^REP (N3|3) /i,'Hojas N°3 '],[/^REP (\d) /i,'Hojas N°$1 '],[/^REP AP /i,'Hojas AP '],[/^REP /i,'Hojas '],[/^BLOCK 5/i,'Block N°5'],[/^GOMA-EVA/i,'Goma eva'],[/^CAN /i,'Cartuchera '],[/^MOC /i,'Mochila '],[/^CINTA\/ADH\./i,'Cinta'],[/^ART /i,''],[/^CARATULA N3/i,'Carátulas N°3'],[/^CALCULADORA CIENT\./i,'Calculadora científica'],[/^SEÑAL-AD/i,'Señaladores'],[/^NOTA-AD/i,'Notas adhesivas'],[/^MAPAS N.?.?(\d)/i,'Mapa N°$1'],[/^PAPEL E\./i,'Papel ']];
function nombre(p){ var n=p.name.replace(/^\*/,''); for(var i=0;i<PRI.length;i++) if(PRI[i][0].test(n)){n=n.replace(PRI[i][0],PRI[i][1]);break;}
  n=n.replace(/\([^)]*\)?/g,' ').replace(/===/g,' rayado ').replace(/###/g,' cuadriculado ').replace(/#|\s=\s/g,' ').replace(/Col(or)?\.\.+/gi,' ').replace(/\bA\/+R\/V\b|\bAz\/Ro(\/Ve)?\b|\bA\/+N\b/g,' ').replace(/\bS\/Forrar\b/i,'sin forrar').replace(/\bC\/E\b/g,'con espiral').replace(/\bTRIUNF\./gi,'Triunfante').replace(/\bP\.P\./gi,' ').replace(/\bC\//gi,'con ').replace(/\bP\//gi,'para ')
    .replace(/\bFORR\.?/gi,'forrado').replace(/\bFSIA\.?|\bFANT\.?(?!A)/gi,'fantasía').replace(/\bRIV\./gi,'Rivadavia').replace(/\bSurt\.?\b/gi,'surtido').replace(/\bDEP\./gi,'depósito').replace(/\bCORD\./gi,'cordura').replace(/\bCARTONE\b/gi,'cartoné').replace(/\bx (\d)/g,'x$1').replace(/(^|[^\d])x(\d+) ?(hjs|h)\b\.?/gi,'$1$2 hojas').replace(/(\d)x(\d+)h\b\.?/gi,'$1 x $2 hojas').replace(/(\d)(cm|gr|ml)\b\.?/gi,'$1 $2').replace(/\bPERM\./gi,'permanente').replace(/\bx ?Unidad\b/gi,' ').replace(/\bS\.\d+\b/g,' ').replace(/\bECON\b/gi,'económica').replace(/\bPOLIPROP\w*\.?/gi,'polipropileno').replace(/\s+/g,' ').trim();
  var ti=p._ti; if(p.unitsPerPack===undefined||p.unitsPerPack<=1) if(ti&&(ti.uni||ti.suelto)&&piezas(ti,p)===1) n=n.replace(/ ?x ?\d+u\b\.?/i,'');
  n=n.toLowerCase().replace(/(^|\s|\/|-)([a-záéíóúñ])/g,function(m,a,b){return a+b.toUpperCase()}).replace(/ (Con|Para|De|Del|Y|En|La|El|Sin|Tapa|Dura|Blanda|Espiral|Rayado|Cuadriculado|Liso|Hojas|Cm|Gr|Ml|Forrado|Fantasía|Surtido|Cartoné|Colores|Largos|Largas|Cortos|Negro|Color|Anillos|Depósito|Polipropileno|Permanente|Adhesiva?s?|X\d+u?\.?)(?= |$)/g,function(m){return m.toLowerCase()});
  n=n.replace(/\b(afa|bic|abc|lsd|fw|brw|hb|uhu|sta|a4|pvc|ibi|mp|cbx|ad|igc)\b/gi,function(m){return m.toUpperCase()}).replace(/x(\d+)u\b\.?/gi,'x$1').replace(/Lapices/g,'Lápices').replace(/\b(Tempera|Compas|Portamina|Economico|Plastico|Fantasia|Lapiz|Caratula|Liquida|Tecnica|Politico|Musica|Comunicacion|Moviles|Metalico|Elastico)\b/g,function(w){return {Tempera:'Témpera',Compas:'Compás',Portamina:'Portaminas',Economico:'Económico',Plastico:'Plástico',Fantasia:'fantasía',Lapiz:'Lápiz',Caratula:'Carátula',Liquida:'Líquida',Tecnica:'Técnica',Politico:'Político',Musica:'Música',Comunicacion:'Comunicación',Moviles:'Móviles',Metalico:'Metálico',Elastico:'Elástico'}[w]}).replace(/[\s.·-]+$/,'');
  return n.charAt(0).toUpperCase()+n.slice(1); }
/* cómo se vende: «caja x12», «paquete x10», «por unidad» */
function venta(it,p){ var ti=BYT[it.tipo]||{}, z=piezas(ti,p); if(z>1) return 'el paquete x'+z; if(ti.uni||ti.suelto) return 'c/u';
  var h=medida(p,'h'),u=medida(p,'u'); if(ti.m==='u') return u?'la caja x'+u:'la caja'; if(ti.mult||/^(hojas|block)/.test(it.tipo)) return (ti.mult||/^hojas/.test(it.tipo)?'el paquete':'el block')+(h?' de '+h+' hojas':''); return 'c/u'; }

/* ---------- lector ---------- */
var NUMS={un:1,una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,doce:12};
var BUL=/^[\s]*(?:[-*–—>●•·▪■□☐✓✔➢❖◦○♦]+|[oO](?=\s+\d))\s*/;
var ENV=/^(?:(?:cajas?|cajitas?|paquetes?|paq|pack|sobres?|rollos?|rollitos?|bolsas?|bolsitas?|sets?|juegos?|unidad(?:es)?|pares?|planchas?|frascos?|potes?|pomos?|envases?|barras?|blister|tubos?|estuches?|tiras?|laminas?|pliegos?|masos?|taquitos?)\b(?:\s+(?:chic[oa]s?|grandes?|median[oa]s?))?\s*(?:x ?\d+\s*)?(?:de |con )\s*)(?!manila|calcar)/;
var ADJ=/^(?:de |del |la |el |los |las |un |una |buena |calidad )+/;
var VERBO=/^(?:traer|agregar|colocar|incluir|contener|ademas|tambien|con|para usar|atras de todo|en la carpeta)\b[:,]?\s*/;
var AVISO=/\b(debe|deben|debera|deberan|deberia|tendra|recorda|recuerd|solicita|ruega|importante|prohib|no se |no traer|comunicarse|consultar|aclar|reunion|horario|inicio de clases|whatsapp|telefono|mail|@|www|retirar|abonar|cuota|uniforme|con nombre y apellido)/;
var LIBRO=/\b(editorial|edit|ed|isbn|autora?|coleccion|edicion|paginas|bibliograf)\b|\blibros?\b|\bnovela|\bcuento|\bmanual\b|\brevista/;
function tipoDe(n){ for(var i=0;i<REG.length;i++) if(REG[i][0].test(n)) return REG[i][1]; return ''; }
function pelar(n){ // saca envase, artículos y verbos del comienzo
  var env='',a; do{ a=n; n=n.replace(VERBO,'').replace(ADJ,''); var e=n.match(ENV); if(e&&!/^sobres? (de )?(manila|papel madera)/.test(n)){env=e[0];n=n.slice(e[0].length);} }while(n!==a); return {n:n,env:env.trim()}; }
function cantidad(n){ // {c, n sin la cantidad}
  var m=n.match(/^(\d{1,3})(?![\d.,]*\d)(?!\s*(?:[°ºª%:\/]|(?:er|ro|do|to|ta|vo|mo|no|cm|hs)\b))\s*(?:\((?:un|una|dos|tres|cuatro|cinco|seis)\)\s*)?(?:x\s+|-\s*)?/);
  if(m&&+m[1]>0) return {c:+m[1],n:n.slice(m[0].length).trim(),ok:1};
  m=n.match(/^(un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce)\b(?:\s*\(\d+\))?\s*/); if(m) return {c:NUMS[m[1]],n:n.slice(m[0].length).trim(),ok:1};
  m=n.match(/^(?:l|i|\|)\s+(?=[a-z]{4})/); if(m) return {c:1,n:n.slice(m[0].length),ok:1}; // «1» mal leído en una foto
  return {c:1,n:n,ok:0}; }
function medidas(n){ var s={},m;
  if(m=n.match(/(\d{2,3}) ?(?:hojas|hjs|hs|h)\b/)) s.h=+m[1]; if(m=n.match(/(\d{1,3})(?:[.,]\d)? ?(?:cm|centim)/)) s.cm=+m[1]; if(m=n.match(/(\d{2,4}) ?(?:grs?|gramos|g)\b/)) s.gr=+m[1]; if(m=n.match(/(\d{2,4}) ?(?:ml|cc|cm3)\b/)) s.ml=+m[1];
  if(m=n.match(/x ?(\d{1,3})\b(?! ?(?:h|cm|g|ml|cc|x|m\b))/)||n.match(/(\d{1,2}) (?:colores|unidades|barras|u\b)/)) s.u=+m[1]; if(m=n.match(/\bn ?(\d{1,2})\b/)) s.n=+m[1]; if(!s.h&&(m=n.match(/x ?(48|50|80|96|100)\b/))) s.h=+m[1]; return s; }
/* corrige letras mal leídas en fotos: «cuademo» → «cuaderno» */
function vocab(){ if(VOC) return VOC; VOC='cuaderno cuadernos carpeta carpetas lapiz lapices colores crayones fibras marcador marcadores indeleble goma borrar sacapuntas regla tijera plasticola voligoma adhesivo adhesivos barra birome biromes boligrafo lapicera corrector resaltador escuadra transportador compas calculadora cientifica diccionario mapas mapa planisferio hojas rayadas cuadriculadas rayado cuadriculado repuesto block dibujo blanco papel glace glase afiche cartulina crepe folios caratulas temperas acuarelas pincel pinceles plastilina plastilinas cinta cartuchera mochila etiquetas palitos helado pintorcito delantal panuelos silicona brillantina resma anotador anillos tapa dura espiral paquete caja sobre punta redondeada'.split(' '); return VOC; }
function dist(a,b){ var d=[],i,j; for(i=0;i<=a.length;i++) d[i]=[i]; for(j=0;j<=b.length;j++) d[0][j]=j; for(i=1;i<=a.length;i++) for(j=1;j<=b.length;j++) d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); return d[a.length][b.length]; }
function corregir(l){ return l.replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ|0-9]{5,}/g,function(w){ var n=norm(w); if(/^\d+$/.test(w)||vocab().indexOf(n)>=0) return w; var mejor=null,md=9; for(var i=0;i<VOC.length;i++){ var v=VOC[i]; if(Math.abs(v.length-n.length)>2||v.length<5) continue; var d=dist(n,v); if(d<md){md=d;mejor=v;} } return md<=(n.length>6?2:1)?mejor:w; }); }

/* renglones cortados por el ancho de la hoja: se vuelven a unir */
function unir(ls){ var out=[]; ls.forEach(function(l){ var t=l.replace(/\s+/g,' ').trim().replace(/^[lI|]\s+(?=[a-záéíóú]{4})/,'1 ').replace(/\bde c\/u\b/gi,''); if(!t){ out.push(''); return; }
    if(out.length>1&&!out[out.length-1]&&/^(de|del|con|y|para) /.test(t)&&!/[.;:!?]$/.test(out[out.length-2])) out.pop();
    var p=out[out.length-1]; if(p&&!/[.;:!?]$/.test(p)&&!BUL.test(t)&&(/^[a-záéíóúñü(“"]/.test(t)||/[,\-–(]$|\b(de|con|y|o|para|tipo|tamaño|n°|nº|en|la|el|los|las|del)$/i.test(p)||(/\([^)]*$/.test(p)&&/\)/.test(t)))) out[out.length-1]=p+' '+t; else out.push(t); });
  return out.filter(Boolean); }

function leer(txt,o){ o=o||{};
  var curso='',colegio='',items=[],no=[];
  var ls=unir(String(txt).replace(/\r/g,'').split(/\n|[●•▪■☐❖➢]/).reduce(function(a,l,i){a.push(l);return a},[]));
  if(/[●•▪■☐❖➢]/.test(txt)) ls=unir(String(txt).replace(/\r/g,'').replace(/[●•▪■☐❖➢]/g,'\n● ').split('\n'));
  ls=ls.reduce(function(a,l){return a.concat(l.split(/;\s*/).filter(Boolean))},[]);
  if(o.ocr) ls=ls.map(function(l){ return corregir(l).replace(/\bN[*'"]\s?(?=\d)/g,'N°').replace(/\bSto (?=grado|año)/i,'5to ').replace(/^(\s*)[47](?=\s+(?:cuaderno|caja|carpeta|goma|l[aá]piz|tijera|regla|paquete|sobre|plasticola|birome|cartuchera|cartulina|rollo|repuesto|pincel|diccionario)\b)/i,'$1'+'1'); }); // «1» leído como 4 o 7 con la palabra en singular
  var enu=ls.filter(function(l){return /^\d{1,2}\s?[.)]-?\s+\S/.test(l)}).length>=3&&/^1\s?[.)]/m.test(ls.join('\n'))&&/^2\s?[.)]/m.test(ls.join('\n'))&&/^3\s?[.)]/m.test(ls.join('\n'));
  var m=norm(txt).match(/\bsala (?:de )?\d\b|\b\d{1,2} ?(?:°|º|\.?er|ro|do|to|vo|no|mo|a)? ?(?:grado|ano)\b/)||norm(txt).match(/\b\d{1,2}\.? ?[°º] ?(?:grado|ano)\b/); if(m) curso=m[0].replace(/ano$/,'año').replace(/\./,'');
  ls.forEach(function(l){
    var bul=BUL.test(l), raw=l.replace(BUL,'').trim(); if(enu) raw=raw.replace(/^\d{1,2}\s?[.)]-?\s+/,''); if(!raw) return;
    var n=norm(raw);
    if(!colegio&&/\b(escuela|colegio|jardin|instituto|liceo)\b/.test(n)&&!cantidad(n).ok&&n.length<120){ colegio=raw.split(/\s[-–—|]\s?/)[0].trim().slice(0,80); return; }
    if(n.length<3||/^[\d\s.,:\/\-]+$/.test(n)) return;
    var traeCant=cantidad(n).ok, agregados=0;
    // libros y avisos: se descartan enteros, salvo que el renglón arranque con un útil
    var ini=pelar(cantidad(n).n).n, tIni=tipoDe(ini);
    if((LIBRO.test(n)&&!tIni)||(AVISO.test(n)&&!traeCant&&!bul&&!(tIni&&n.length<70&&!/\b(debe|deben|debera|deberan)\b/.test(n)))){ no.push({t:raw,q:traeCant&&!LIBRO.test(n)}); return; }
    if(/:$/.test(raw)&&!traeCant){ no.push({t:raw,q:false}); return; } // encabezado
    // oraciones y partes del renglón
    var sin=raw.replace(/\((?:no |sin |opcional)[^)]*\)/gi,' ');
    var partes=[]; sin.split(/;|\.\s+(?=[A-ZÁÉÍÓÚ¿(])|:(?!\d)/).forEach(function(s){ partes=partes.concat(trozos(s)); });
    partes.forEach(function(s){ var it=item(s.t,s.h); if(it&&it.tipo!=='otro'){ items.push(it); agregados++; } else if(it||(partes.length>1&&cantidad(norm(s.t)).ok&&!LIBRO.test(norm(s.t)))){ no.push({t:s.t,q:true}); agregados++; } });
    if(!agregados) no.push({t:raw,q:traeCant||bul});
  });
  return {colegio:colegio,curso:curso,items:items.slice(0,150),no:no.filter(function(x){return !/^(lista|listado|materiales|utiles)\b/.test(norm(x.t))})};
}
/* parte «lápiz negro, goma y regla» en tres; deja junto lo que describe al mismo útil */
function trozos(s){
  var r=[],prof=0,act='',i,sep=/^(?:,|\s+y\s+|\s+e\s+|\s*\+\s*|\s+m[aá]s\s+|\s+\/\s+)/i;
  for(i=0;i<s.length;){ var ch=s[i]; if(ch==='(') prof++; if(ch===')') prof=Math.max(0,prof-1);
    var m=!prof&&s.slice(i).match(sep); if(m){ r.push(act); act=''; i+=m[0].length; } else { act+=ch; i++; } }
  r.push(act);
  var out=[]; r.forEach(function(p){ p=p.trim(); if(!p) return; var q=cantidad(norm(p)), b=pelar(q.n.replace(/\([^)]*\)/g,' ').replace(/\s+/g,' ').trim()).n, t=tipoDe(b), u=out[out.length-1];
    if(!u){ out.push({t:p}); return; }
    var ub=u.h||pelar(cantidad(norm(u.t)).n).n, ut=tipoDe(ub);
    if(t&&!(ut===t&&!q.ok&&/^(?:papel|lapi)/.test(b))) { out.push({t:p}); return; }
    // «pinceles N°4 y N°8», «hojas rayadas y cuadriculadas», «birome azul y negra»
    if(ut){ var nucleo=ub.split(' ')[0];
      if(ut==='pincel'&&/^n ?\d/.test(b)||/^(?:repuesto|hojas|cuaderno)/.test(ut.replace('repuesto','repuesto'))&&/^(?:cuadric|rayad|lis[oa]s?\b|blanc|de color|color\b|negras?\b)/.test(b)){ out.push({t:(q.ok?q.c+' ':'')+nucleo+' '+(/\b(dibujo|canson)\b/.test(ub)&&!/dibujo|canson/.test(b)?'canson ':'')+b+((ub.match(/\b(n ?\d|a4)\b/)&&!/\bn ?\d|a4/.test(b))?' '+ub.match(/\b(n ?\d|a4)\b/)[0]:''),h:nucleo+' '+b}); return; }
      if(ut==='boligrafo'&&/^(?:azul|negr|roj|verde)/.test(b)){ out.push({t:(q.ok?q.c+' ':'')+nucleo+' '+b}); return; } }
    u.t+=', '+p; });
  return out; }
function item(raw){
  var full=norm(raw).replace(/^[-.,\s]+|[.,\s]+$/g,''), q=cantidad(full), b=pelar(q.n.replace(/\([^)]*\)/g,' ').replace(/\s+/g,' ').trim());
  var q2=!q.ok?cantidad(b.n):null; if(q2&&q2.ok){ q=q2; b=pelar(q.n.replace(/\([^)]*\)/g,' ').trim()); }
  b.n=b.n.replace(/^de c\/u (de )?/,''); var t=tipoDe(b.n); if(!t) return null; var ti=BYT[t]||{};
  var cant=q.c, sz=medidas(full);
  if(!q.ok&&ti.pl&&/s\b/.test(b.n.split(' ')[0])) cant=ti.pl; // «folios N°3», sin cantidad: un paquete
  if(!q.ok){ var f=full.match(/\((\d{1,2})\)|(?:^|[^\w])[x×] ?(\d{1,2})$|[:\-] ?(\d{1,2})$/); if(f){ var v=+(f[1]||f[2]||f[3]); if(ti.caja||ti.m==='u'&&v>=6) sz.u=sz.u||v; else { cant=v; if(sz.u===v) delete sz.u; } } }
  else if(ti.caja&&!b.env&&cant>=4){ sz.u=cant; cant=1; }   // «12 lápices de colores» = una caja x12
  else if(ti.mult&&!b.env&&cant>=10){ sz.h=cant; cant=1; }   // «50 hojas rayadas»
  if(t==='papel_glace'){ var g=0; (full.match(/\d+(?= sobres?| metaliz| fluo| opac| lustre)/g)||[]).forEach(function(x){g+=+x}); if(g) cant=g; }
  var tx=raw.replace(/^[\s,.\-:]+/,'').replace(/^(?:atr[aá]s de todo\s+)?(?:colocar|traer|agregar|incluir)\s+/i,'').replace(/^(?:\d{1,3}(?=[a-zñ\s])|(?:un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce)\b)(?:\s*\(\d+\))?\s*/i,'').trim()||raw;
  return {texto:(tx.charAt(0).toUpperCase()+tx.slice(1)).slice(0,110),ref:full.slice(0,220),cant:Math.min(Math.max(1,cant),200),tipo:t,sz:sz,pack:/^(caja|paq|pack|set|bolsa|block|blister|estuche)/.test(b.env)?1:0,code:null};
}
G.Motor={iniciar:iniciar,leer:leer,item:item,cands:cands,elegir:elegir,prod:prod,duda:duda,uds:uds,costo:costo,piezas:piezas,venta:venta,nombre:function(p,it){p._ti=it&&BYT[it.tipo];return nombre(p)},norm:norm,tipos:function(){return TIPOS},tipo:function(id){return BYT[id]},producto:function(c){return BYC[c]}};
if(typeof module!=='undefined') module.exports=G.Motor;
})(typeof window!=='undefined'?window:globalThis);
