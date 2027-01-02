import { locations } from "./locations.js?v=20270102-1";
const CITY_DATA=Object.fromEntries(locations.map(c=>[c.id,{lat:c.lat,lon:c.lon,n:c.n,d:c.d,pc:c.pc,a:c.a,shared:c.shared}]));
const TXT={
 si:{search:"නගරය / ප්‍රදේශය සොයන්න",title:"දෛනික පංචාංගය",intro:"දිනය සහ උපන් ස්ථානය තෝරා එදින හිරු උදාවට අදාළ පංචාංග තොරතුරු බලන්න.",date:"දිනය",place:"ස්ථානය",choose:"නගරය තෝරන්න",button:"පංචාංගය බලන්න",loading:"පංචාංගය ගණනය කරමින්…",error:"ගණනය කළ නොහැක. දිනය සහ ස්ථානය පරීක්ෂා කර නැවත උත්සාහ කරන්න.",weekday:"වාරය",tithi:"තිථිය",nak:"නැකත",yoga:"යෝගය",karana:"කරණය",sunrise:"හිරු උදාව",sunset:"හිරු බැසීම",rahu:"රාහු කාලය",until:"අවසන් වේලාව",starts:"ආරම්භය",ends:"අවසානය",day:"දිවා කාලය",normal:"සාමාන්‍ය",noSun:"හිරු උදාවක් නොමැත",note:"ගණනය @grahan/vedic 1.0.1 (MIT), Lahiri පදනම. පංචාංග සම්ප්‍රදායන් අතර වෙනස්කම් තිබිය හැක; මෙය තවම ශ්‍රී ලංකාවේ නිල නැකැත් ප්‍රකාශන සමඟ සම්පූර්ණයෙන් සහතික කර නැත.",paksha:{shukla:"ශුක්ල පක්ෂය",krishna:"කෘෂ්ණ පක්ෂය"},week:["ඉරිදා","සඳුදා","අඟහරුවාදා","බදාදා","බ්‍රහස්පතින්දා","සිකුරාදා","සෙනසුරාදා"]},
 en:{search:"Search city / locality",title:"Daily Panchanga",intro:"Choose a date and Sri Lankan location to view the Panchanga at that day's sunrise.",date:"Date",place:"Location",choose:"Choose a city",button:"View Panchanga",loading:"Calculating Panchanga…",error:"Could not calculate. Check the date and location, then try again.",weekday:"Vara",tithi:"Tithi",nak:"Nakshatra",yoga:"Yoga",karana:"Karana",sunrise:"Sunrise",sunset:"Sunset",rahu:"Rahu Kalam",until:"Ends",starts:"Starts",ends:"Ends",day:"Daylight",normal:"Normal",noSun:"No sunrise",note:"Calculated with @grahan/vedic 1.0.1 (MIT), using its Lahiri-based Vedic calculations. Panchanga traditions can differ; this feature has not yet been fully certified against Sri Lankan official almanac publications.",paksha:{shukla:"Shukla Paksha",krishna:"Krishna Paksha"},week:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]},
 ta:{search:"நகரம் / பகுதியைத் தேடுங்கள்",title:"தினசரி பஞ்சாங்கம்",intro:"தேதியையும் இலங்கை இடத்தையும் தேர்ந்தெடுத்து அன்றைய சூரிய உதய பஞ்சாங்கத்தைப் பாருங்கள்.",date:"தேதி",place:"இடம்",choose:"நகரத்தைத் தேர்ந்தெடுக்கவும்",button:"பஞ்சாங்கத்தைப் பார்க்க",loading:"பஞ்சாங்கம் கணக்கிடப்படுகிறது…",error:"கணக்கிட முடியவில்லை. தேதியையும் இடத்தையும் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",weekday:"வாரம்",tithi:"திதி",nak:"நட்சத்திரம்",yoga:"யோகம்",karana:"கரணம்",sunrise:"சூரிய உதயம்",sunset:"சூரிய அஸ்தமனம்",rahu:"ராகு காலம்",until:"முடிவு",starts:"தொடக்கம்",ends:"முடிவு",day:"பகல் நேரம்",normal:"சாதாரணம்",noSun:"சூரிய உதயம் இல்லை",note:"@grahan/vedic 1.0.1 (MIT), லஹிரி அடிப்படையில் கணக்கிடப்பட்டது. பஞ்சாங்க மரபுகளில் வேறுபாடுகள் இருக்கலாம்; இலங்கையின் அதிகாரப்பூர்வ பஞ்சாங்கத்துடன் முழுமையாக இன்னும் சரிபார்க்கப்படவில்லை.",paksha:{shukla:"சுக்ல பக்ஷம்",krishna:"கிருஷ்ண பக்ஷம்"},week:["ஞாயிறு","திங்கள்","செவ்வாய்","புதன்","வியாழன்","வெள்ளி","சனி"]}
};
const NAMES={
 si:{
 tithi:["ප්‍රථම","ද්විතීය","තෘතීය","චතුර්ථී","පංචමී","ෂෂ්ඨී","සප්තමී","අෂ්ටමී","නවමී","දශමී","ඒකාදශී","ද්වාදශී","ත්‍රයෝදශී","චතුර්දශී","පූර්ණිමා","අමාවක"],
 nak:["අස්විද","බෙරණ","කැති","රෙහෙණ","මුවසිරස","අද","පුනාවස","පුෂ","අස්ලිස","මා","පුවපල්","උතුරුපල්","හත","සිත","සා","විසා","අනුර","දෙට","මූල","පුවසල","උතුරුසල","සුවණ","දෙනට","සියාවස","පුවපුටුප","උතුරුපුටුප","රේවතී"],
 yoga:["විෂ්කම්භ","ප්‍රීති","ආයුෂ්මාන්","සෞභාග්‍ය","ශෝභන","අතිගණ්ඩ","සුකර්ම","ධෘති","ශූල","ගණ්ඩ","වෘද්ධි","ධෘව","ව්‍යාඝාත","හර්ෂණ","වජ්‍ර","සිද්ධි","ව්‍යාතිපාත","වරියාන්","පරිඝ","ශිව","සිද්ධ","සාධ්‍ය","ශුභ","ශුක්ල","බ්‍රහ්ම","ඉන්ද්‍ර","වෛධෘති"],
 karana:["කිංස්තුඝ්න","බව","බාලව","කෞලව","තෛතිල","ගර","වණිජ","විෂ්ටි","ශකුණි","චතුෂ්පාද","නාග"]
 },
 en:{
 tithi:["Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi","Purnima","Amavasya"],
 nak:["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"],
 yoga:["Vishkambha","Priti","Ayushman","Saubhagya","Shobhana","Atiganda","Sukarma","Dhriti","Shula","Ganda","Vriddhi","Dhruva","Vyaghata","Harshana","Vajra","Siddhi","Vyatipata","Variyan","Parigha","Shiva","Siddha","Sadhya","Shubha","Shukla","Brahma","Indra","Vaidhriti"],
 karana:["Kimstughna","Bava","Balava","Kaulava","Taitila","Gara","Vanija","Vishti","Shakuni","Chatushpada","Naga"]
 },
 ta:{
 tithi:["பிரதமை","துவிதியை","திருதியை","சதுர்த்தி","பஞ்சமி","சஷ்டி","சப்தமி","அஷ்டமி","நவமி","தசமி","ஏகாதசி","துவாதசி","திரயோதசி","சதுர்த்தசி","பௌர்ணமி","அமாவாசை"],
 nak:["அசுவினி","பரணி","கார்த்திகை","ரோகிணி","மிருகசீரிடம்","திருவாதிரை","புனர்பூசம்","பூசம்","ஆயில்யம்","மகம்","பூரம்","உத்திரம்","ஹஸ்தம்","சித்திரை","சுவாதி","விசாகம்","அனுஷம்","கேட்டை","மூலம்","பூராடம்","உத்திராடம்","திருவோணம்","அவிட்டம்","சதயம்","பூரட்டாதி","உத்திரட்டாதி","ரேவதி"],
 yoga:["விஷ்கம்பம்","பிரீதி","ஆயுஷ்மான்","சௌபாக்யம்","சோபனம்","அதிகண்டம்","சுகர்மம்","திருதி","சூலம்","கண்டம்","விருத்தி","திருவம்","வியாகாதம்","ஹர்ஷணம்","வஜ்ரம்","சித்தி","வியதீபாதம்","வரீயான்","பரிகம்","சிவம்","சித்தம்","சாத்தியம்","சுபம்","சுக்லம்","பிரம்மம்","இந்திரம்","வைதிருதி"],
 karana:["கிம்ஸ்துக்னம்","பவம்","பாலவம்","கௌலவம்","தைதிலம்","கரம்","வணிஜம்","விஷ்டி","சகுனி","சதுஷ்பாதம்","நாகம்"]
 }
};
const form=document.querySelector("#panchangaForm");
if(form){
 const langSelect=document.querySelector("#lang"),dateInput=document.querySelector("#panchDate"),placeSelect=document.querySelector("#panchPlace"),placeSearch=document.querySelector("#panchPlaceSearch"),message=document.querySelector("#panchMessage"),result=document.querySelector("#panchResults");
 let lastRequest=null;
 const localDate=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Colombo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 dateInput.value=localDate();
 function localityLabel(c,v){
  const i=["si","ta","en"].indexOf(v);
  return (c.n[i]||c.n[2])+(c.d[i]?" · "+c.d[i]:"")+(c.pc?" · "+c.pc:"")+(c.a[i]?" · "+c.a[i]:"");
 }
 function renderOptions(query=placeSearch.value){
  const v=langSelect.value,chosen=placeSelect.value,t=TXT[v],needle=query.trim().toLocaleLowerCase();placeSelect.replaceChildren();
  const empty=document.createElement("option");empty.value="";empty.textContent=t.choose;placeSelect.append(empty);
  const matches=Object.entries(CITY_DATA).filter(([key,c])=>[key,...c.n,...c.d,c.pc,...(c.a||[])].filter(Boolean).join(" ").toLocaleLowerCase().includes(needle));
  matches.forEach(([key,c])=>{const o=document.createElement("option");o.value=key;o.textContent=localityLabel(c,v);placeSelect.append(o)});
  placeSelect.value=matches.some(([key])=>key===chosen)?chosen:"";
  placeSearch.placeholder=t.search;
  document.querySelectorAll("[data-pi]").forEach(el=>el.textContent=t[el.dataset.pi]);
 }
 function time(d,baseDate){if(!d)return "—";const locale=langSelect.value==="en"?"en-GB":langSelect.value==="ta"?"ta-LK":"si-LK";const clock=new Intl.DateTimeFormat(locale,{timeZone:"Asia/Colombo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(d);const localDay=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Colombo",year:"numeric",month:"2-digit",day:"2-digit"}).format(d);return baseDate&&localDay!==baseDate?localDay+" "+clock:clock;}
 function addCard(parent,label,value,sub=""){
  const card=document.createElement("article");card.className="panch-card";
  const h=document.createElement("h3");h.textContent=label;card.append(h);
  const p=document.createElement("p");p.textContent=value;card.append(p);
  if(sub){const small=document.createElement("small");small.textContent=sub;card.append(small)}
  parent.append(card);
 }
 function name(v,type,item){
  const names=NAMES[v][type];
  if(type==="tithi"){const i=item.index===14?14:item.index===29?15:item.index%15;return names[i]||item.name}
  if(type==="karana"){const i=item.index===0?0:item.index>=57?8+(item.index-57):1+((item.index-1)%7);return names[i]||item.name}
  return names[item.index]||item.name;
 }
 form.addEventListener("submit",async e=>{
  e.preventDefault();const v=langSelect.value,t=TXT[v],key=placeSelect.value,date=dateInput.value;
  if(!key||!date){message.textContent=t.error;return}
  message.textContent=t.loading;result.hidden=true;result.replaceChildren();
  try{
   const {panchangAtSunrise}=await import("https://esm.sh/@grahan/vedic@1.0.1?bundle");
   lastRequest={date,key};
   const [year,month,day]=date.split("-").map(Number),city=CITY_DATA[key];
   const p=panchangAtSunrise({year,month,day,latitude:city.lat,longitude:city.lon,timezone:"Asia/Colombo"});
   const cityIndex=["si","ta","en"].indexOf(v),heading=document.createElement("h2");heading.textContent=t.title+" · "+date+" · "+city.n[cityIndex]+(city.d[cityIndex]?" · "+city.d[cityIndex]:"")+(city.pc?" · "+city.pc:"");result.append(heading);
   const locationMeta=document.createElement("p");locationMeta.className="chart-note";locationMeta.textContent=city.lat.toFixed(5)+", "+city.lon.toFixed(5)+(city.shared?(v==="si"?" · මෙම ස්ථානය වෙනත් ප්‍රදේශ සමඟ ඛණ්ඩාංක බෙදාගනී.":v==="ta"?" · இந்த இடம் மற்ற பகுதிகளுடன் ஆயத்தொலைவுகளைப் பகிர்கிறது.":" · This locality shares coordinates with other places."):"");result.append(locationMeta);
   const grid=document.createElement("div");grid.className="panch-grid";
   addCard(grid,t.weekday,t.week[p.vaar.index]);
   const firstT=p.tithi[0];addCard(grid,t.tithi,name(v,"tithi",firstT)+" · "+t.paksha[firstT.paksha],t.until+" "+time(firstT.endsAt,date));
   const firstN=p.nakshatra[0];addCard(grid,t.nak,name(v,"nak",firstN),t.until+" "+time(firstN.endsAt,date)+" · Pada "+firstN.pada);
   const firstY=p.yoga[0];addCard(grid,t.yoga,name(v,"yoga",firstY),t.until+" "+time(firstY.endsAt,date));
   const firstK=p.karana[0];addCard(grid,t.karana,name(v,"karana",firstK),t.until+" "+time(firstK.endsAt,date));
   result.append(grid);
   const sun=document.createElement("div");sun.className="panch-times";
   addCard(sun,t.sunrise,p.sunrise?time(p.sunrise):t.noSun);
   addCard(sun,t.sunset,p.sunset?time(p.sunset):"—");
   if(p.rahuKaal)addCard(sun,t.rahu,time(p.rahuKaal.start)+" – "+time(p.rahuKaal.end));
   result.append(sun);
   const note=document.createElement("p");note.className="chart-note";note.textContent=t.note;result.append(note);
   result.hidden=false;message.textContent="";
  }catch(err){console.error("Panchanga calculation failed",err);message.textContent=t.error}
 });
 placeSearch.addEventListener("input",()=>renderOptions());
 langSelect.addEventListener("change",()=>{renderOptions();if(lastRequest){dateInput.value=lastRequest.date;placeSelect.value=lastRequest.key;form.requestSubmit()}});
 renderOptions();
}
