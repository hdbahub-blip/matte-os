/* Matte OS · audited deterministic question variants for all 63 published math skills.
 * Same skill/method, new quantities. Key 'v<index>' regenerates identical data after rendering.
 * Deliberately separate from existing lesson examples, historical keys and answer history.
 * No generated prompt calls remote APIs or consumes learner text. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.MO_QUESTION_VARIANTS=api;})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const round=(x,d=2)=>Math.round((x+Number.EPSILON)*10**d)/10**d;
const sv=x=>String(x).replace('.',',');
const normalize=i=>Number.isSafeInteger(i)&&i>=0&&i<=1000000?i:0;
const qtext=x=>String(x||'');
const num=(q,calc,answer,options={})=>({
 type:'num',q:qtext(q),a:options.dec==null?answer:round(answer,options.dec),
 calc, given:options.given||[qtext(q)],find:options.find||'det sökta värdet',
 start:options.start||'Välj rätt formel eller räknesätt och sätt in värdena.',
 sol:options.sol||[options.start||'Skriv upp sambandet och sätt in de givna värdena.', 'Svar: '+(options.mustFraction?options.mustFraction.join('/'):(options.radical?(options.radical[0]===1?'':String(options.radical[0]))+'√'+options.radical[1]:sv(options.dec==null?answer:round(answer,options.dec))))+(options.u?' '+options.u:'')+'.'],
 ...(options.u?{u:options.u}:{}),...(options.dec!=null?{dec:options.dec}:{}),
 ...(options.mustFraction?{mustFraction:options.mustFraction}:{}),
 ...(options.radical?{radical:options.radical}:{}),
 ...(options.vis?{vis:options.vis}:{}),
 ...(options.form?{form:options.form}:{}),
 ...(options.unitSkill?{unitSkill:true}:{}),
 ...(options.answerHint?{answerHint:options.answerHint}:{})
});
const choice=(q,options,answer,why='Jämför uttrycken steg för steg.')=>({
 type:'choice',q:qtext(q),opts:options,a:answer,sol:[why,'Rätt svar: '+answer]
});
const expr=(q,a,form='expanded',hint='Börja med att samla liknande termer.')=>({
 type:'expr',q:qtext(q),a,form,given:[qtext(q)],find:'ett likvärdigt förenklat uttryck',start:hint,
 sol:[hint,'Ett korrekt uttryck är '+a.replace(/\*/g,' · ')+'.']
});
const sci=(q,m,e)=>({type:'sci',q,a:[m,e],given:[q],find:'grundpotensform',start:'Flytta kommatecknet så att talet framför potensen är minst 1 och mindre än 10.',sol:['Normalisera talet och räkna förflyttningarna.','Svar: '+sv(m)+' · 10^'+e]});
const roots=(q,r)=>({type:'roots',q,a:[-r,r],given:[q],find:'båda lösningarna',start:'Ta kvadratroten och glöm inte både plus och minus.',sol:['x = ±√'+(r*r),'Svar: x = '+r+' eller x = '+(-r)]});
const pick=(i,arr)=>arr[i%arr.length];
const frac=(a,b)=>a+'/'+b;
function make(id,index){
 const i=normalize(index),v=i%4,p=3+(i%191),k=2+(i*7%17),m=3+(i*11%13);
 const n=2+(i%31),d=2+(i*5%29),a=2+(i%19),b=3+(i*7%23);
 const f=(a,b)=>frac(a,b);
 let x=null;
 switch(id){
 case 'f8-fractions-compare':{
  const den=8+Math.floor(i/2),top=1+((i*3+1)%(den-1)),dec=round(top/den+((i%2)?0.04:-0.04),2),fracName=f(top,den);
  const win=(top/den)>dec?fracName:sv(dec);
  x=choice('Vilket tal är störst: '+fracName+' eller '+sv(dec)+'?',[fracName,sv(dec)],win,'Skriv bråket som ett decimaltal och jämför med '+sv(dec)+'.');break;
 }
 case 'f8-fractions-add':{
  const den=5+Math.floor(i/2),an=1+(i%Math.max(1,den-1)),bn=1+((i*3)%Math.max(1,den-1));
  if(v<2)x=num('Beräkna '+f(an,den)+' + '+f(bn,den)+'.','('+an+'+'+bn+')/'+den,(an+bn)/den,{start:'Lika nämnare: lägg ihop täljarna och behåll nämnaren.'});
  else x=num('Beräkna '+f(an+bn,den)+' − '+f(bn,den)+'.','('+((an+bn)-bn)+')/'+den,an/den,{start:'Lika nämnare: subtrahera bara täljarna.'});break;
 }
 case 'f8-fractions-multiply':{
  const an=2+i%13,ad=3+(i*3)%17,bn=2+(i*5)%11,bd=4+(i*7)%19;
  x=num('Beräkna '+f(an,ad)+' · '+f(bn,bd)+'.','('+an+'*'+bn+')/('+ad+'*'+bd+')',(an*bn)/(ad*bd),{start:'Multiplicera täljare med täljare och nämnare med nämnare.'});break;
 }
 case 'f8-fractions-divide':{
  const an=2+i%13,ad=3+(i*3)%17,bn=1+(i*5)%11,bd=2+(i*7)%13;
  x=num('Beräkna '+f(an,ad)+' ÷ '+f(bn,bd)+'.','('+an+'/'+ad+')/('+bn+'/'+bd+')',(an/ad)/(bn/bd),{start:'Multiplicera med det andra bråkets omvända tal.'});break;
 }
 case 'f8-decimals':{
  const aa=round((p+4)/10,1),bb=round((k+2)/10,1);
  if(v===0)x=num('Beräkna '+sv(aa)+' + '+sv(bb)+'.','('+aa+'+'+bb+')',round(aa+bb,2),{start:'Ställ kommatecknen under varandra.'});
  else if(v===1)x=num('Beräkna '+sv(aa)+' − '+sv(bb)+'.','('+aa+'-'+bb+')',round(aa-bb,2),{start:'Ställ kommatecknen under varandra.'});
  else if(v===2)x=num('Beräkna '+sv(aa)+' · '+sv(bb)+'.','('+aa+'*'+bb+')',round(aa*bb,2),{start:'Multiplicera och kontrollera antal decimaler.'});
  else x=num('Beräkna '+sv(round(aa*bb,2))+' ÷ '+sv(bb)+'.','('+round(aa*bb,2)+'/'+bb+')',round(aa,2),{start:'Gör om divisorn till ett heltal genom samma multiplikation i båda talen.'});break;
 }
 case 'f8-powers':{
  const base=2+i%19,exp=2+(Math.floor(i/19)%6);
  if(v===0)x=num('Beräkna '+base+'^'+exp+'.','('+base+'**'+exp+')',base**exp,{start:'Multiplicera basen med sig själv exponenten antal gånger.'});
  else x=num('Beräkna '+base+'² + '+(2+(i*7)%83)+'².','('+base+'**2+'+(2+(i*7)%83)+'**2)',base*base+(2+(i*7)%83)**2,{start:'Räkna potenserna före additionen.'});break;
 }
 case 'f8-negative':{
  const z=4+i%113,t=2+i%17;
  if(v===0)x=num('Beräkna −'+z+' · '+t+'.','(-'+z+'*'+t+')',-z*t,{start:'Olika tecken ger negativ produkt.'});
  else if(v===1)x=num('Beräkna −'+(z*t)+' ÷ (−'+t+').','(-'+(z*t)+'/-'+t+')',z,{start:'Minus delat med minus blir plus.'});
  else if(v===2)x=num('Beräkna −'+z+' + '+t+'.','(-'+z+'+'+t+')',-z+t,{start:'Använd tallinjen eller jämför beloppen.'});
  else x=num('Beräkna '+t+' − '+z+'.','('+t+'-'+z+')',t-z,{start:'Subtraktion kan flytta talet åt vänster på tallinjen.'});break;
 }
 case 'f8-simplify-fraction':{
  const primes=[3,5,7,11,13,17,19,23],den=pick(i,primes),top=1+(i%den),base=1+(i*3)%17,den2=den*base+top;
  const factor=2+(i%17),gcd=(a,b)=>b?gcd(b,a%b):a,gg=gcd(top,den2),aa=top/gg,dd=den2/gg;
  x=num('Förkorta '+f(top*factor,den2*factor)+' så långt som möjligt. Svara som a/b.',top+'/'+den2,top/den2,{mustFraction:[aa,dd],given:[f(top*factor,den2*factor)],start:'Dela täljare och nämnare med en gemensam faktor.',answerHint:'T.ex. 2/3'});break;
 }
 case 'f8-units':{
  const z=round((p+7)/10,1);
  if(v===0)x=num('Omvandla '+sv(z)+' meter till centimeter.','('+z+'*100)',z*100,{u:'cm',unitSkill:true,start:'Meter till centimeter är gånger 100.'});
  else if(v===1)x=num('Omvandla '+p+' dm³ till cm³.','('+p+'*1000)',p*1000,{u:'cm³',unitSkill:true,start:'En kubisk enhet i nästa steg är gånger 1000.'});
  else if(v===2)x=num('Omvandla '+p+' m² till cm².','('+p+'*10000)',p*10000,{u:'cm²',unitSkill:true,start:'Två längdsteg på area ger gånger 10 000.'});
  else x=num('Omvandla '+p*1000+' ml till liter.','('+(p*1000)+'/1000)',p,{u:'l',unitSkill:true,start:'1000 ml är en liter.'});break;
 }
 case 'f8-perimeter':{
  if(v===0)x=num('En kvadrat har sidan '+p+' cm. Bestäm omkretsen.','(4*'+p+')',4*p,{u:'cm',vis:{t:'perim',shape:'square',side:p},start:'En kvadrat har fyra lika långa sidor.'});
  else if(v===1)x=num('En rektangel har sidorna '+p+' cm och '+k+' cm. Bestäm omkretsen.','(2*('+p+'+'+k+'))',2*(p+k),{u:'cm',start:'Lägg ihop alla fyra sidorna.'});
  else x=num('En liksidig triangel har sidan '+p+' cm. Bestäm omkretsen.','(3*'+p+')',3*p,{u:'cm',start:'Tre lika långa sidor.'});break;
 }
 case 'f8-area':{
  if(v===0)x=num('Bestäm arean av en rektangel med längden '+p+' cm och bredden '+k+' cm.','('+p+'*'+k+')',p*k,{u:'cm²',vis:{t:'area',shape:'rect',b:p,h:k},start:'Area = längd gånger bredd.'});
  else if(v===1)x=num('En triangel har basen '+p+' cm och höjden '+k+' cm. Bestäm arean.','('+p+'*'+k+'/2)',p*k/2,{u:'cm²',start:'Triangelns area = bas gånger höjd delat med 2.'});
  else x=num('En parallellogram har basen '+p+' cm och höjden '+k+' cm. Bestäm arean.','('+p+'*'+k+')',p*k,{u:'cm²',start:'Parallellogrammens area = bas gånger vinkelrät höjd.'});break;
 }
 case 'f8-circle-circ':{
  const dia=3+(i%181),value=Math.PI*dia;
  x=num('En cirkel har diametern '+dia+' cm. Bestäm omkretsen. Avrunda till två decimaler.','(Math.PI*'+dia+')',value,{u:'cm',dec:2,vis:{t:'circle',d:dia,show:'O'},start:'Omkretsen = π gånger diametern.'});break;
 }
 case 'f8-circle-area':{
  const rad=2+i%141,area=Math.PI*rad*rad;
  x=num('En cirkel har radien '+rad+' cm. Bestäm arean. Avrunda till två decimaler.','(Math.PI*'+rad+'**2)',area,{u:'cm²',dec:2,vis:{t:'circle',d:2*rad,show:'A'},start:'Arean = π gånger radien i kvadrat.'});break;
 }
 case 'f8-sector':{
  const rad=3+(i%83),ang=pick(i,[30,45,60,90,120,150,180,270]);
  if(v%2===0)x=num('En cirkelbåge har radien '+rad+' cm och medelpunktsvinkeln '+ang+'°. Bestäm bågens längd. Avrunda till två decimaler.','(2*Math.PI*'+rad+'*'+ang+'/360)',2*Math.PI*rad*ang/360,{u:'cm',dec:2,vis:{t:'sector',v:ang,r:rad,show:'arc'},start:'Ta medelpunktsvinkelns andel av hela omkretsen.'});
  else x=num('En cirkelsektor har radien '+rad+' cm och vinkeln '+ang+'°. Bestäm sektorns area. Avrunda till två decimaler.','(Math.PI*'+rad+'**2*'+ang+'/360)',Math.PI*rad*rad*ang/360,{u:'cm²',dec:2,vis:{t:'sector',v:ang,r:rad,show:'area'},start:'Ta medelpunktsvinkelns andel av cirkelns hela area.'});break;
 }
 case 'f8-volume-units':{
  const side=3+i%55;
  if(v%2===0)x=num('En kub har sidan '+side+' cm. Bestäm volymen.','('+side+'**3)',side**3,{u:'cm³',vis:{t:'cuboid',l:side,b:side,h:side,cube:true},start:'Volymen = sida gånger sida gånger sida.'});
  else x=num('Ett rätblock är '+side+' cm långt, '+k+' cm brett och '+m+' cm högt. Bestäm volymen.','('+side+'*'+k+'*'+m+')',side*k*m,{u:'cm³',vis:{t:'cuboid',l:side,b:k,h:m},start:'Volymen = längd gånger bredd gånger höjd.'});break;
 }
 case 'f8-cylinder':{
  const rad=2+i%57,h=3+(i*7)%31;
  x=num('En cylinder har radien '+rad+' cm och höjden '+h+' cm. Bestäm volymen. Avrunda till två decimaler.','(Math.PI*'+rad+'**2*'+h+')',Math.PI*rad*rad*h,{u:'cm³',dec:2,vis:{t:'cylinder',d:2*rad,h},start:'Volymen = π · r² · h.'});break;
 }
 case 'f8-pyramid':{
  const side=2+i%71,h=3+(i*7)%29;
  x=num('En pyramid med kvadratisk bas har bassidan '+side+' cm och höjden '+h+' cm. Bestäm volymen.','('+side+'**2*'+h+'/3)',side*side*h/3,{u:'cm³',vis:{t:'pyramid',s:side,h},start:'Basarea gånger höjd, sedan delat med 3.'});break;
 }
 case 'f8-cone':{
  const rad=2+i%71,h=3+(i*7)%29;
  x=num('En kon har radien '+rad+' cm och höjden '+h+' cm. Bestäm volymen. Avrunda till två decimaler.','(Math.PI*'+rad+'**2*'+h+'/3)',Math.PI*rad*rad*h/3,{u:'cm³',dec:2,vis:{t:'cone',d:2*rad,h},start:'Volymen = π · r² · h / 3.'});break;
 }
 case 'f8-sphere':{
  const rad=2+i%193;
  x=num('Ett klot har radien '+rad+' cm. Bestäm volymen. Avrunda till två decimaler.','(4*Math.PI*'+rad+'**3/3)',4*Math.PI*rad**3/3,{u:'cm³',dec:2,vis:{t:'sphere',d:2*rad},start:'Volymen = 4 · π · r³ / 3.'});break;
 }
 case 'f8-surface-area':{
  const side=3+i%193,h=2+(i*7)%37;
  if(v===0)x=num('En kub har sidan '+side+' cm. Bestäm begränsningsarean.','(6*'+side+'**2)',6*side*side,{u:'cm²',start:'En kub har sex lika stora kvadratiska sidor.'});
  else if(v===1)x=num('Ett rätblock har måtten '+side+' cm, '+k+' cm och '+h+' cm. Bestäm begränsningsarean.','(2*('+side+'*'+k+'+'+side+'*'+h+'+'+k+'*'+h+'))',2*(side*k+side*h+k*h),{u:'cm²',start:'Räkna de tre olika sidytorna och multiplicera summan med 2.'});
  else x=num('Ett klot har radien '+side+' cm. Bestäm begränsningsarean. Avrunda till två decimaler.','(4*Math.PI*'+side+'**2)',4*Math.PI*side*side,{u:'cm²',dec:2,start:'Klotets area = 4 · π · r².'});break;
 }
 case 'f8-density':{
  const den=2+i%51,people=den*(100+i%71);
  x=num('En kommun har '+people+' invånare och arean '+den+' km². Vad är befolkningstätheten?','('+people+'/'+den+')',people/den,{u:'inv/km²',start:'Dela invånarantalet med arean i kvadratkilometer.'});break;
 }
 case 'f8-expressions':{
  const aa=2+i%91,bb=2+(i*3)%19,cc=1+(i*7)%23,dd=1+(i*11)%17;
  if(v%2===0)x=expr('Förenkla '+(aa+bb)+'x − '+bb+'x + '+(cc+dd)+' − '+dd+'.',aa+'x+'+cc);
  else x=expr('Förenkla '+aa+'x + '+bb+' + '+cc+'x − '+dd+'.',(aa+cc)+'x'+(bb>=dd?'+':'')+(bb-dd));break;
 }
 case 'f8-equations':{
  const solution=2+i%71,mul=2+(i*3)%12,constant=3+(i*7)%28;
  if(v===0)x=num('Lös '+mul+'x + '+constant+' = '+(mul*solution+constant)+'.','(('+ (mul*solution+constant) +'-'+constant+')/'+mul+')',solution,{start:'Subtrahera konstanten, dela sedan med koefficienten.'});
  else if(v===1)x=num('Lös '+mul+'x − '+constant+' = '+(mul*solution-constant)+'.','(('+ (mul*solution-constant) +'+'+constant+')/'+mul+')',solution,{start:'Addera konstanten i båda leden, dela sedan.'});
  else x=num('Lös '+mul+'(x + '+constant+') = '+(mul*(solution+constant))+'.','('+mul+'*('+(solution+constant)+')/'+mul+'-'+constant+')',solution,{start:'Dela båda sidor med faktorn framför parentesen.'});break;
 }
 case 'f8-x-both-sides':{
  const solution=2+i%61,left=5+i%13,right=2+i%3,c=2+(i*7)%21,target=(left-right)*solution-c;
  x=num('Lös '+left+'x − '+c+' = '+right+'x + '+target+'.','(('+target+'+'+c+')/('+left+'-'+right+'))',solution,{start:'Samla x-termerna på samma sida och vanliga tal på den andra.'});break;
 }
 case 'f8-parentheses-add':{
  const aa=2+i%71,bb=1+(i*3)%23,cc=1+(i*7)%17;
  if(v%2===0)x=expr('Förenkla '+aa+'x + ('+bb+'x − '+cc+').',(aa+bb)+'x-'+cc);
  else x=expr('Förenkla '+aa+'x − ('+bb+'x − '+cc+').',(aa-bb)+'x+'+cc);break;
 }
 case 'f8-parentheses-multiply':{
  const aa=2+i%19,bb=1+(i*3)%13,cc=1+(i*7)%15;
  if(v%2===0)x=expr('Multiplicera in: '+aa+'('+bb+'x + '+cc+').',(aa*bb)+'x+'+(aa*cc));
  else x=expr('Multiplicera in: '+aa+'('+bb+'x − '+cc+').',(aa*bb)+'x-'+(aa*cc));break;
 }
 case 'f8-equation-problems':{
  const sol=3+i%93,mul=2+(i*3)%9,sub=2+(i*7)%29,target=mul*sol-sub;
  if(v%2===0)x=num('Ett tal multipliceras med '+mul+' och minskas med '+sub+'. Resultatet blir '+target+'. Vilket är talet?','(('+target+'+'+sub+')/'+mul+')',sol,{start:'Skriv en ekvation med x som det okända talet.'});
  else x=num('En biobiljett kostar '+mul+' kr. '+sol+' biljetter och en serviceavgift på '+sub+' kr kostar totalt '+(mul*sol+sub)+' kr. Hur många biljetter köptes?','(('+ (mul*sol+sub) +'-'+sub+')/'+mul+')',sol,{start:'Ta bort avgiften och dela sedan med priset per biljett.'});break;
 }
 case 'f8-conjugate':{
  const aa=1+i%19,bb=1+(i*7)%23;
  x=expr('Förenkla ('+aa+'x + '+bb+')('+aa+'x − '+bb+').',(aa*aa)+'x^2-'+(bb*bb),'expanded','Använd konjugatregeln: (a+b)(a−b)=a²−b².');break;
 }
 case 'f8-factor':{
  const factor=2+i%19,aa=2+(i*3)%15,gcd=(a,b)=>b?gcd(b,a%b):a;
  let bb=1+(i*7)%17;while(gcd(aa,bb)>1)bb++;
  if(v%2===0)x=expr('Faktorisera '+(factor*aa)+'x + '+(factor*bb)+' fullständigt.',factor+'('+aa+'x+'+bb+')','factored','Bryt ut den största gemensamma faktorn.');
  else x=expr('Faktorisera '+(factor*aa)+'x − '+(factor*bb)+' fullständigt.',factor+'('+aa+'x-'+bb+')','factored','Bryt ut den största gemensamma faktorn.');break;
 }
 case 'f8-powers-ten':{
  const exponent=1+i%5,coefficient=1+(Math.floor(i/5)%97);
  if(v%2===0)x=num('Skriv '+coefficient+' · 10^'+exponent+' som ett vanligt heltal.','('+coefficient+'*10**'+exponent+')',coefficient*10**exponent,{start:'Multiplicera koefficienten med en tiopotens.'});
  else x=num('Skriv '+coefficient+' · 10^(−'+exponent+') som decimaltal.','('+coefficient+'*10**(-'+exponent+'))',coefficient*10**(-exponent),{start:'En negativ tiopotens flyttar kommatecknet åt vänster.'});break;
 }
 case 'f8-primes':{
  const primes=[2,3,5,7,11,13,17,19,23,29,31],prime=pick(i,primes);
  const largerPrimes=[37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223];
  if(v%2===0){const value=prime*prime*pick(Math.floor(i/2),largerPrimes);
   x=num('Vilket är det minsta primtalet som delar '+value+'?','('+prime+')',prime,{start:'Pröva delbarhet med primtalen i stigande ordning.'});}
  else {const pa=i+11,pb=i+13,val=pa*pb;x=choice('Är '+val+' ett primtal?',['ja','nej'],'nej','Talet '+val+' = '+pa+' · '+pb+', alltså har det fler än två delare.');}break;
 }
 case 'f8-order':{
  const aa=3+i%83,bb=2+(i*3)%21,cc=2+(i*7)%13;
  if(v%2===0)x=num('Beräkna '+aa+' + '+bb+' · '+cc+'.','('+aa+'+'+bb+'*'+cc+')',aa+bb*cc,{start:'Multiplikation går före addition.'});
  else x=num('Beräkna ('+aa+' + '+bb+') · '+cc+'.','(('+aa+'+'+bb+')*'+cc+')',(aa+bb)*cc,{start:'Räkna parentesen först.'});break;
 }
 case 'f8-large-area':{
  const val=2+i%171;
  if(v%2===0)x=num('Hur många m² är '+val+' hektar?','('+val+'*10000)',val*10000,{u:'m²',unitSkill:true,start:'1 hektar = 10 000 m².'});
  else x=num('Hur många hektar är '+(val*10000)+' m²?','('+(val*10000)+'/10000)',val,{u:'ha',unitSkill:true,start:'Dela med 10 000.'});break;
 }
 case 'f8-area-more':{
  const aa=3+i%89,bb=2+(i*7)%59,hh=2+(i*11)%23;
  x=num('Ett trapets har parallella sidor '+aa+' cm och '+bb+' cm samt höjden '+hh+' cm. Bestäm arean.','(('+aa+'+'+bb+')*'+hh+'/2)',(aa+bb)*hh/2,{u:'cm²',vis:{t:'trapezoid',a:aa,b:bb,h:hh},start:'Addera parallella sidorna, multiplicera med höjden och dela med två.'});break;
 }
 case 'f8-equations-more':{
  const sol=2+i%71,left=3+(i*3)%11,right=1+(i*5)%2,shift=1+(i*7)%23;
  const rhs=(left-right)*sol+left*shift;
  x=num('Lös '+left+'(x + '+shift+') = '+right+'x + '+rhs+'.','(('+rhs+'-'+left+'*'+shift+')/('+left+'-'+right+'))',sol,{start:'Multiplicera in parentesen och samla x på ena sidan.'});break;
 }
 case 'f8-formulas':{
  const aa=3+i%91,bb=2+(i*7)%33;
  if(v%2===0)x=num('En triangel har basen '+aa+' cm och höjden '+bb+' cm. Använd A = b · h / 2. Bestäm arean.','('+aa+'*'+bb+'/2)',aa*bb/2,{u:'cm²',start:'Sätt in b och h i formeln.'});
  else x=num('En rektangel har arean '+(aa*bb)+' cm² och bredden '+bb+' cm. Använd A = l · b. Bestäm längden.','('+(aa*bb)+'/'+bb+')',aa,{u:'cm',start:'Lös ut längden genom att dela arean med bredden.'});break;
 }
 case 's9-prefix':{
  const val=round((p+9)/10,1);
  if(v%2===0)x=num('Skriv '+sv(val)+' kilometer i meter.','('+val+'*1000)',val*1000,{u:'m',unitSkill:true,start:'Kilo betyder tusen.'});
  else x=num('Skriv '+sv(val)+' meter i millimeter.','('+val+'*1000)',val*1000,{u:'mm',unitSkill:true,start:'Milli betyder en tusendel meter.'});break;
 }
 case 's9-scientific':{
  const m=round(1+(i%73)/10,1),e=3+(i*7)%9;
  if(v%2===0)x=sci('Skriv talet '+Math.round(m*10**e)+' i grundpotensform.',m,e);
  else x=sci('Skriv '+(m*10**(-e)).toFixed(e+1).replace(/0+$/,'').replace(/\.$/,'').replace('.',',')+' i grundpotensform.',m,-e);break;
 }
 case 's9-powers':{
  const base=2+i%13,exp=2+i%5;
  if(v%2===0)x=num('Beräkna '+base+'^'+(exp+3)+' ÷ '+base+'³.','('+base+'**'+(exp+3)+'/'+base+'**3)',base**exp,{start:'Vid division med samma bas: subtrahera exponenterna.'});
  else x=num('Beräkna ('+base+'²)^'+exp+'.','('+base+'**(2*'+exp+'))',base**(2*exp),{start:'När en potens upphöjs till en potens multipliceras exponenterna.'});break;
 }
 case 's9-sqrt':{
  const side=2+i%193;
  x=num('Beräkna √'+side*side+'.','Math.sqrt('+side*side+')',side,{start:'Vilket positivt tal i kvadrat blir talet under roten?'});break;
 }
 case 's9-number-sets':{
  const val=2+i%171;
  if(v===0)x=choice('Vilken minsta talmängd innehåller −'+val+'?',['naturliga tal','heltal','rationella tal','irrationella tal'],'heltal','Ett negativt heltal tillhör heltalen och också större mängder.');
  else if(v===1)x=choice('Vilken minsta talmängd innehåller bråket '+val+'/'+(val+1)+'?',['naturliga tal','heltal','rationella tal','irrationella tal'],'rationella tal','Ett bråk med heltal som täljare och nämnare är rationellt.');
  else if(v===2)x=choice('Vilken minsta talmängd innehåller '+val+'?',['naturliga tal','heltal','rationella tal','irrationella tal'],'naturliga tal','Ett positivt heltal är naturligt.');
  else x=choice('Vilken typ av tal är √'+(val*val*2)+'?',['heltal','rationella tal','irrationella tal'],'irrationella tal','En rot ur två gånger en jämn kvadrat innehåller √2 och är irrationell.');break;
 }
 case 's9-angles':{
  const first=20+i%67,second=30+(i*3)%60,third=180-first-second;
  x=num('En triangel har vinklarna '+first+'° och '+second+'°. Hur stor är den tredje vinkeln?','(180-'+first+'-'+second+')',third,{u:'°',vis:{t:'triAngles',a:first,b:second,c:'?'},start:'Vinkelsumman i en triangel är 180°.'});break;
 }
 case 's9-pythagoras':{
  const times=1+i%49,tri=pick(i,[[3,4,5],[5,12,13],[8,15,17],[7,24,25]]);
  const aa=tri[0]*times,bb=tri[1]*times,cc=tri[2]*times;
  x=num('En rätvinklig triangel har kateterna '+aa+' cm och '+bb+' cm. Bestäm hypotenusan.','Math.sqrt('+aa+'**2+'+bb+'**2)',cc,{u:'cm',vis:{t:'rightTri',a:aa,b:bb,c:'?'},start:'Pythagoras: a² + b² = c².'});break;
 }
 case 's9-length-scale':{
  const ratio=pick(i,[100,200,500,1000,2000,5000,10000]),len=2+i%27;
  x=num('En ritning har skalan 1:'+ratio+'. En sträcka är '+len+' cm på ritningen. Hur lång är den i verkligheten i meter?','('+len+'*'+ratio+'/100)',len*ratio/100,{u:'m',unitSkill:true,start:'Multiplicera ritningens längd med skalan och omvandla centimeter till meter.'});break;
 }
 case 's9-area-scale':{
  const factor=2+i%151;
  x=num('Längdskalan är 1:'+factor+'. Vilket tal står efter kolon i areaskalan 1:n?','('+factor+'**2)',factor*factor,{start:'Areaskalan är längdskalan upphöjd till 2.'});break;
 }
 case 's9-volume-scale':{
  const factor=2+i%151;
  x=num('Längdskalan är 1:'+factor+'. Vilket tal står efter kolon i volymskalan 1:n?','('+factor+'**3)',factor**3,{start:'Volymskalan är längdskalan upphöjd till 3.'});break;
 }
 case 's9-similarity':{
  const side=3+i%103,factor=pick(i,[1.5,2,2.5,3,4,0.5]);
  x=num('Två figurer är likformiga. En sida är '+side+' cm och förstoras med faktor '+sv(factor)+'. Hur lång blir sidan?','('+side+'*'+factor+')',side*factor,{u:'cm',start:'Multiplicera ursprunglig längd med längdfaktorn.'});break;
 }
 case 's9-symmetry':{
  const sides=3+i%97;
  if(v%2===0)x=num('Hur många symmetrilinjer har en regelbunden '+sides+'-hörning?','('+sides+')',sides,{start:'För en regelbunden n-hörning finns n symmetrilinjer.'});
  else x=num('Hur många gånger sammanfaller en regelbunden '+sides+'-hörning med sig själv under ett helt varv?','('+sides+')',sides,{start:'Det är figurens rotationsordning.'});break;
 }
 case 's9-space-diagonal':{
  const scale=1+Math.floor(i/3)%80,tri=pick(i,[[3,4,12,13],[2,3,6,7],[1,2,2,3]]),aa=tri[0]*scale,bb=tri[1]*scale,cc=tri[2]*scale,dd=tri[3]*scale;
  x=num('Ett rätblock har sidmåtten '+aa+' cm, '+bb+' cm och '+cc+' cm. Bestäm rymddiagonalen.','Math.sqrt('+aa+'**2+'+bb+'**2+'+cc+'**2)',dd,{u:'cm',vis:{t:'spaceDiag',l:aa,b:bb,h:cc},start:'Använd d² = längd² + bredd² + höjd².'});break;
 }
 case 's9-percent-share':{
  const total=10*(2+i%77),pct=pick(i,[5,10,20,25,30,40,50,60,70,75,80,90]),part=total*pct/100;
  x=num(part+' av '+total+' är hur många procent?','('+part+'/'+total+'*100)',pct,{u:'%',start:'Delen delat med det hela gånger hundra.'});break;
 }
 case 's9-percent-part':{
  const total=20*(2+i%87),pct=pick(i,[5,10,15,20,25,30,40,50,60,75]),part=total*pct/100;
  x=num('Hur mycket är '+pct+' % av '+total+'?','('+pct+'/100*'+total+')',part,{start:'Skriv procenten som decimaltal och multiplicera med det hela.'});break;
 }
 case 's9-percent-whole':{
  const whole=20*(2+i%193),pct=pick(i,[5,10,20,25,40,50,60,75,80]),part=whole*pct/100;
  x=num(part+' är '+pct+' % av vilket tal?','('+part+'/('+pct+'/100))',whole,{start:'Dela delen med procentandelen i decimalform.'});break;
 }
 case 's9-change-factor':{
  const price=100*(2+i%89),pct=pick(i,[5,10,15,20,25,30,40,50]),reduce=v%2===0,factor=reduce?1-pct/100:1+pct/100;
  x=num('Ett pris på '+price+' kr '+(reduce?'minskar':'ökar')+' med '+pct+' %. Vad blir det nya priset?','('+price+'*'+factor+')',price*factor,{u:'kr',start:'Använd förändringsfaktorn '+sv(factor)+'.'});break;
 }
 case 's9-repeated-change':{
  const price=100*(2+i%71),pct=pick(i,[5,10,15,20,25]),period=2+(i%3),reduce=v%2===0,factor=reduce?1-pct/100:1+pct/100;
  x=num('Ett värde på '+price+' '+(reduce?'minskar':'ökar')+' med '+pct+' % under '+period+' på varandra följande steg. Vad blir slutvärdet? Avrunda till två decimaler.','('+price+'*'+factor+'**'+period+')',price*factor**period,{dec:2,start:'Använd samma förändringsfaktor för varje steg.'});break;
 }
 case 's9-percentage-points':{
  const old=20+(i%67),diff=1+(i*7)%Math.min(15,old),down=v%2===0,changed=down?old-diff:old+diff;
  x=num('Andelen '+(down?'sjunker':'stiger')+' från '+old+' % till '+changed+' %. Hur många procentenheter är förändringen?','Math.abs('+old+'-'+changed+')',diff,{u:'procentenheter',start:'Procentenheter är skillnaden mellan procenttalen.'});break;
 }
 case 's9-percent-problem':{
  const whole=100*(2+i%131),pct=pick(i,[10,20,25,30,40,50]),newPrice=whole*(1-pct/100);
  if(v%2===0)x=num('Efter '+pct+' % rabatt kostar en vara '+newPrice+' kr. Vad kostade den före rabatten?','('+newPrice+'/(1-'+pct+'/100))',whole,{u:'kr',start:'Efter rabatten betalas 100 − '+pct+' procent av ursprungspriset.'});
  else x=num('En vara kostar '+whole+' kr. Priset ökar med '+pct+' %. Hur många kronor kostar den sedan?','('+whole+'*(1+'+pct+'/100))',whole*(1+pct/100),{u:'kr',start:'Använd ökande förändringsfaktor.'});break;
 }
 case 's9-names':{
  const millions=2+i%151;
  if(v%2===0)x=num('Hur många tusen är '+millions+' miljoner?','('+millions+'*1000)',millions*1000,{start:'En miljon är tusen tusen.'});
  else x=num('Hur många miljoner är '+millions+' miljarder?','('+millions+'*1000)',millions*1000,{start:'En miljard är tusen miljoner.'});break;
 }
 case 's9-sci-calc':{
  const aa=2+i%7,bb=2+(i*3)%4,e1=2+(i%7),e2=2+(i*3)%5,mant=aa*bb,shift=mant>=10?1:0;
  if(v%2===0)x=sci('Beräkna ('+aa+' · 10^'+e1+') · ('+bb+' · 10^'+e2+'). Svara i grundpotensform.',mant/10**shift,e1+e2+shift);
  else {const mant2=aa*bb; x=sci('Beräkna ('+mant2+' · 10^'+(e1+e2)+') ÷ ('+bb+' · 10^'+e2+'). Svara i grundpotensform.',aa,e1);}break;
 }
 case 's9-sqrt-more':{
  const coeff=2+i%19,rad=pick(i,[2,3,5,6,7,10,11,13,17]);
  x=num('Förenkla √'+(coeff*coeff*rad)+'. Svara på formen a√b.','('+coeff+'*Math.sqrt('+rad+'))',coeff*Math.sqrt(rad),{radical:[coeff,rad],start:'Dra ut största möjliga kvadrat ur rottecknet.'});break;
 }
 case 's9-sqrt-div':{
  const square=2+i%111,den=pick(i,[2,3,5,7,11]);
  x=num('Beräkna √'+(square*square*den)+' ÷ √'+den+'.','(Math.sqrt('+square*square*den+')/Math.sqrt('+den+'))',square,{start:'Dela under rottecknet först: √a / √b = √(a/b).'});break;
 }
 case 's9-quadratic':{
  const r=2+i%131;
  x=roots('Lös ekvationen x² = '+r*r+'. Ange båda reella lösningarna.',r);break;
 }
 case 's9-angles-more':{
  const angle=25+i%141,comp=180-angle;
  if(v%2===0)x=num('Två räta linjer skär varandra. En vinkel är '+angle+'°. Hur stor är vertikalvinkeln?','('+angle+')',angle,{u:'°',start:'Vertikalvinklar är lika stora.'});
  else x=num('En vinkel är '+angle+'°. Hur stor är vinkeln som ligger intill på en rak linje?','(180-'+angle+')',comp,{u:'°',start:'Sidovinklar på en rak linje är tillsammans 180°.'});break;
 }
 case 's9-pyth-more':{
  const times=1+i%61,tri=pick(i,[[3,4,5],[5,12,13],[8,15,17],[7,24,25]]),yes=v%2===0;
  const aa=tri[0]*times,bb=tri[1]*times,cc=tri[2]*times+(yes?0:1);
  x=choice('En triangel har sidlängderna '+aa+', '+bb+' och '+cc+'. Är triangeln rätvinklig?',['ja','nej'],yes?'ja':'nej','Kontrollera om summan av kvadraterna på de två kortaste sidorna är den längsta sidans kvadrat.');break;
 }
 default:return null;
 }
 if(!x||!x.q||!x.type)return null;
 return Object.freeze({...x,key:'v'+i,variantIndex:i,skillId:id,lv:pick(i,['A','B','C','D','F']),generated:true});
}
const ids=Object.freeze([
'f8-fractions-compare','f8-fractions-add','f8-fractions-multiply','f8-fractions-divide','f8-decimals','f8-powers','f8-negative','f8-simplify-fraction','f8-units','f8-perimeter','f8-area','f8-circle-circ','f8-circle-area','f8-sector','f8-volume-units','f8-cylinder','f8-pyramid','f8-cone','f8-sphere','f8-surface-area','f8-density','f8-expressions','f8-equations','f8-x-both-sides','f8-parentheses-add','f8-parentheses-multiply','f8-equation-problems','f8-conjugate','f8-factor','f8-powers-ten','f8-primes','f8-order','f8-large-area','f8-area-more','f8-equations-more','f8-formulas',
's9-prefix','s9-scientific','s9-powers','s9-sqrt','s9-number-sets','s9-angles','s9-pythagoras','s9-length-scale','s9-area-scale','s9-volume-scale','s9-similarity','s9-symmetry','s9-space-diagonal','s9-percent-share','s9-percent-part','s9-percent-whole','s9-change-factor','s9-repeated-change','s9-percentage-points','s9-percent-problem','s9-names','s9-sci-calc','s9-sqrt-more','s9-sqrt-div','s9-quadratic','s9-angles-more','s9-pyth-more']);
const supports=id=>ids.includes(id);
/* "b" keys use the new bank; legacy "v" keys are intentionally immutable
   so a saved result or mentor replay never points to a different question. */
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const term=(a,v='x')=>a===1?v:a===-1?'−'+v:String(a).replace('-','−')+v;
const signed=(a,abs=String(Math.abs(a)))=>a<0?' − '+abs:' + '+abs;
function freshAlgebra(id,i){
 // Offset each task family inside the number grid so adjacent questions do not reuse the same pair.
 const mode=i%6,j=(Math.floor(i/6)+mode*37)%221,a=2+(j%17),b=3+Math.floor(j/17)%13,
  c=2+(a*3+b*5)%14,d=3+(a*5+b*7)%17,t=1+(a*3+b*11)%16;
 const X=term(a),Y=term(b), sum=a+b, product=a*b;
 // The difficulty changes the kind of thinking, not just how big the numbers get.
 switch(id){
 case 'f8-formulas':
  if(mode===0)return num('En cykeluthyrning använder K = '+(15+a*5)+' + '+(2+b)+'t, där t är tiden i timmar. Vad kostar '+(a+b)+' timmar?','('+(15+a*5)+'+'+(2+b)+'*'+(a+b)+')',(15+a*5)+(2+b)*(a+b),{u:'kr',find:'kostnaden i kronor',start:'Byt ut t mot antalet timmar. Räkna multiplikationen innan du lägger till startavgiften.'});
  if(mode===1)return num('Använd s = v · t. En cyklist håller '+(10+a)+' km/h under '+b+' timmar. Hur långt cyklar hon?','('+(10+a)+'*'+b+')',(10+a)*b,{u:'km',start:'Sätt in hastigheten för v och tiden för t.'});
  if(mode===2)return num('En buss åker '+(20+a)*b+' km. Använd s = v · t. Med medelhastigheten '+(20+a)+' km/h, hur många timmar tar det?','('+(20+a)*b+'/'+(20+a)+')',b,{u:'h',start:'I s = v · t är tiden det saknade talet. Dela sträckan med hastigheten.'});
  if(mode===3)return expr('Ett skåp kostar '+(50+a*10)+' kr i startavgift och '+(7+b)+' kr per dag. Skriv en formel för totalkostnaden som ett uttryck i x, där x är antal dagar.',(7+b)+'x+'+(50+a*10),'expanded','Det fasta priset betalas en gång. Dagspriset multipliceras med x.');
  if(mode===4)return num('Använd O = 2l + 2b. En rektangel har längden '+(a+12)+' cm och omkretsen '+2*(a+b+12)+' cm. Vilken är dess bredd?','(('+2*(a+b+12)+'-2*'+(a+12)+')/2)',b,{u:'cm',start:'Dra bort två gånger längden; kvar är två gånger bredden.'});
  return num('En mätare följer sambandet y = '+a+'x + '+b+'. Vilket värde på x ger y = '+(a*(a+b)+b)+'?','(('+(a*(a+b)+b)+'-'+b+')/'+a+')',a+b,{start:'Ta bort den fasta delen på båda sidor innan du delar med talet framför x.'});
 case 'f8-conjugate':
  if(mode===0)return expr('Multiplicera och förenkla ('+X+' + '+b+')('+X+' − '+b+').',a*a+'x^2-'+b*b,'expanded','Kvadrera den första termen och dra bort kvadraten av den andra.');
  if(mode===1)return expr('Utveckla ('+a+' + '+Y+')('+a+' − '+Y+'). Skriv utan parenteser.',a*a+'-'+b*b+'x^2','expanded','I det här fallet är talet första term. Kvadrera i samma ordning.');
  if(mode===2){const target=25+a*b;return num('Räkna ('+target+' + '+b+')('+target+' − '+b+') med konjugatregeln.','('+target+'**2-'+b+'**2)',target*target-b*b,{start:'Båda parenteserna har samma mittental. Därför räcker det att ta skillnaden mellan två kvadrater.'});}
  if(mode===3)return num('Vilken konstantterm får du när ('+X+' + '+(b+1)+')('+X+' − '+(b+1)+') utvecklas?','(-('+ (b+1)+'**2))',-((b+1)**2),{start:'Mittenprodukterna tar ut varandra. Den konstanta delen kommer från talet gånger dess motsats.'});
  if(mode===4)return choice('Vilket av uttrycken är en produkt av konjugat?', ['('+X+' + '+b+')('+X+' − '+b+')','('+X+' + '+b+')('+X+' + '+b+')','('+X+' + '+b+')('+X+' − '+(b+1)+')'],'('+X+' + '+b+')('+X+' − '+b+')','Samma två termer ska finnas i båda parenteserna. Tecknet mellan dem växlar.');
  return expr('Förenkla '+a+'('+Y+' + '+(a+2)+')('+Y+' − '+(a+2)+').',a*b*b+'x^2-'+a*(a+2)**2,'expanded','Använd konjugatregeln på parenteserna först. Multiplicera sedan båda termerna med faktorn utanför.');
 case 'f8-factor':{
  const c0=b+a,t1=2+(a%5);
  let u=b;while(gcd(a,u)>1)u++;
  if(mode===0)return {...expr('Faktorisera '+term(a*b)+' + '+(b*u)+' fullständigt.',b+'('+a+'x+'+u+')','factored','Leta efter det största tal som delar båda koefficienterna.'),gcf:b};
  if(mode===1)return {...expr('Faktorisera '+term(a*b,'x²')+' − '+term(b*u)+' fullständigt.',b+'x('+a+'x-'+u+')','factored','Båda termerna innehåller både ett tal och x. Ta ut det som finns i båda.'),gcf:b};
  if(mode===2)return {...expr('Faktorisera '+term(a,'x²')+' + '+term(a*c0)+' fullständigt.',a+'x(x+'+c0+')','factored','Börja med den gemensamma faktorn a gånger x, där a är koefficienten för x².'),gcf:a};
  if(mode===3)return num('Bestäm största gemensamma talfaktorn för '+term(a*b)+' och '+(b*u)+'.','('+b+')',b,{start:'Vilket är det största heltal som båda koefficienterna kan delas med utan rest?'});
  if(mode===4)return choice('Vilket uttryck är '+term(a*b)+' − '+(b*u)+' skrivet som produkt?', [b+'('+a+'x − '+u+')',b+'('+a+'x + '+u+')',b+'('+a+'x − '+(u+1)+')'],b+'('+a+'x − '+u+')','Gå baklänges: multiplicera in faktorn i båda termerna.');
  return {...expr('Gör klart faktoriseringen av '+term(a*b*t1,'x²')+' + '+term(b*t1*u)+'. Bryt ut största gemensamma faktorn.',b*t1+'x('+a+'x+'+u+')','factored','Bryt ut både talfaktorn och x. Kontrollera att inga fler gemensamma faktorer finns i parentesen.'),gcf:b*t1};
 }
 case 'f8-expressions':
  if(mode===0)return expr('Förenkla '+X+' + '+b+' + '+Y+' − '+c+'.',sum+'x'+(b>=c?'+':'')+(b-c));
  if(mode===1)return expr('Samla x-termerna i '+(sum+c)+'x − '+a+'x − '+b+'x.',c+'x');
  if(mode===2)return num('Beräkna värdet av '+X+' − '+b+' när x = '+(a+b)+'.','('+a+'*'+(a+b)+'-'+b+')',a*(a+b)-b,{start:'Byt x mot det givna talet innan du räknar.'});
  if(mode===3)return expr('Ett tal x ökas med '+a+'. Sedan läggs '+b+' gånger samma ursprungliga tal till. Skriv ett förenklat uttryck.',(b+1)+'x+'+a,'expanded','Skriv först x, lägg till det fasta talet och samla x-termerna.');
  if(mode===4)return expr('Förenkla '+X+' + '+Y+' + '+c+' − '+X+'.',b+'x+'+c);
  return choice('Vilken term kan du slå samman med '+term(a,'x²')+'?', [term(b,'x²'),term(b),String(a*b)],term(b,'x²'),'Samma bokstav måste ha samma exponent.');
 case 'f8-equations':{
  const sol=a+b;
  if(mode===0)return num('Lös '+X+' + '+b+' = '+(a*sol+b)+'.','(('+ (a*sol+b) +'-'+b+')/'+a+')',sol,{start:'Ta bort det som adderas först. Dela sedan båda sidor med talet framför x.'});
  if(mode===1)return num('Lös x − '+(a*b)+' = −'+b+'.','('+a*b+'-'+b+')',a*b-b,{start:'Addera samma tal i båda leden för att få x ensamt.'});
  if(mode===2)return num('Lös '+a+'(x + '+b+') = '+(a*(sol+b))+'.','('+a*(sol+b)+'/'+a+'-'+b+')',sol,{start:'Dela båda sidor med faktorn framför parentesen. Lös sedan det som blir kvar.'});
  if(mode===3)return num('Lös x / '+b+' − '+a+' = '+sum+'.','(('+sum+'+'+a+')*'+b+')',(sum+a)*b,{start:'Addera först, multiplicera sedan båda sidor med nämnaren.'});
  if(mode===4)return num('Vilket värde på x uppfyller '+(a*sol-b)+' = '+X+' − '+b+'?','(('+ (a*sol-b) +'+'+b+')/'+a+')',sol,{start:'Höger och vänster får byta plats. Samma omvända steg gäller.'});
  return num('Lös −'+X+' + '+b+' = '+(a*sol+b)+'.','(('+ (a*sol+b) +'-'+b+')/(-'+a+'))',-sol,{start:'När du delat bort konstanten, dela med hela den negativa koefficienten.'});
 }
 case 'f8-equation-problems':{
  const sol=sum,step=a+3;
  const contexts=[['En biograf tar '+step+' kr per biljett och '+b+' kr i bokningsavgift. Totalt betalar ni '+(step*sol+b)+' kr. Hur många biljetter köptes?','biljetter'],
   ['Ett startbelopp på '+b+' kr växer med '+step+' kr i veckan. Efter hur många veckor är summan '+(step*sol+b)+' kr?','veckor'],
   ['I en låda finns '+(step*sol+b)+' pennor. '+b+' pennor tas först undan. Resten delas i paket med '+step+' pennor i varje. Hur många paket blir det?','paket'],
   ['Du sparar '+step+' kr per dag. Efter att ha gett bort '+b+' kr har du '+(step*sol-b)+' kr kvar. Hur många dagar sparade du?','dagar'],
   ['Ett växtstöd har en startdel på '+b+' cm. Sedan läggs '+step+' cm till per del. Stödet blir '+(step*sol+b)+' cm. Hur många lika delar lades till?','delar'],
   ['Dela '+(step*sol+b)+' kort mellan personer som får '+step+' kort var. Det blir '+b+' kort över. Hur många personer får kort?','personer']];
  const [prompt,unit]=contexts[mode];
  return num(prompt,mode===3?'(('+ (step*sol-b) +'+'+b+')/'+step+')':'(('+ (step*sol+b) +'-'+b+')/'+step+')',sol,{find:'antal '+unit,start:'Kalla det okända för x. Håll isär det som händer en gång och det som upprepas.'});
 }
 case 'f8-order':{
  const boxes=[
   [a+' + '+b+' · '+c,a+'+'+b+'*'+c,a+b*c,'Gånger räknas före plus.'],
   ['('+a+' + '+b+') · '+c,'('+a+'+'+b+')*'+c,(a+b)*c,'Parentesen räknas först.'],
   [a+'² − '+b+' · '+c,a+'**2-'+b+'*'+c,a*a-b*c,'Gör potens och multiplikation innan subtraktionen.'],
   [a*b+' ÷ '+b+' + '+c,a*b+'/'+b+'+'+c,a+c,'Dela först, addera sedan.'],
   [a*b*c+' ÷ '+b+' ÷ '+c,a*b*c+'/'+b+'/'+c,a,'Två divisioner på samma nivå räknas från vänster till höger.'],
   [a+' − ('+b+' − '+c+')²',a+'-('+b+'-'+c+')**2',a-(b-c)**2,'Börja inuti parentesen, kvadrera sedan hela resultatet.']
  ];
  const [q,calc,ans,hint]=boxes[mode];return num('Beräkna '+q+'.',calc,ans,{start:hint});
 }
 default:return null;
 }
}
function bank(id,index){
 if(!supports(id)||!Number.isSafeInteger(index)||index<0||index>=4096)return null;
 const fresh=freshAlgebra(id,index);
 const x=fresh||make(id,index);
 if(fresh?.type==='choice'&&x.opts.length>2){const n=Math.floor(index/6)%x.opts.length;x.opts=[...x.opts.slice(n),...x.opts.slice(0,n)];}
 return x?Object.freeze({...x,key:'b'+index,variantIndex:index,skillId:id,lv:pick(index,['A','B','C','D','F']),generated:true}):null;
}
function fingerprint(q){
 const p=String(q?.q||'').replace(/²/g,'^2').replace(/³/g,'^3').replace(/[‐−–—]/g,'-').replace(/\\(?:cdot|times)/g,'*').replace(/\\div/g,'/').replace(/[·×⋅]/g,'*').replace(/÷/g,'/').normalize('NFKC').toLowerCase()
   .replace(/[\$]/g,'').trim()
   .replace(/^(?:räkna ut|räkna|beräkna|förenkla|lös(?: ekvationen)?)[\s:]+/,'')
   .replace(/\s+/g,'').replace(/[.?!:]+$/,'');
 if(!p)return '';
 let a=2166136261,b=2654435761;
 const opts=q?.type==='choice'?(q.opts||[]).map(t=>String(t).normalize('NFKC').toLowerCase().replace(/\s+/g,'')).sort().join('/') : '';
 const s=(q?.type||'num')+'|'+(q?.form||'')+'|'+p+'|'+opts;
 for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b^s.charCodeAt(i),2246822519);}
 return (a>>>0).toString(36).padStart(7,'0')+(b>>>0).toString(36).padStart(7,'0');
}

return Object.freeze({make,bank,fingerprint,supports,ids});
});
