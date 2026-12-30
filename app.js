async function loadProfile(){let profile;try{const response=await fetch('data/profile.json');if(!response.ok)throw new Error('Profile data unavailable');profile=await response.json()}catch(error){console.warn(error);return}
const set=(id,value)=>{const el=document.getElementById(id);if(el&&value)el.textContent=value};
set('hero-summary',profile.summary);set('identity-name',profile.name);set('identity-role',profile.role);set('identity-institution',profile.institution);set('hero-role',profile.role);set('hero-institution',profile.institution);set('about-text',profile.about);
const cv=document.getElementById('cv-link');if(profile.cvUrl){cv.href=profile.cvUrl}else{cv.hidden=true}
const research=document.getElementById('research-grid');research.innerHTML=(profile.researchAreas||[]).map((item,i)=>`<article class="research-card"><span class="card-number">0${i+1} / FOCUS</span><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.description)}</p></article>`).join('');
const pubs=document.getElementById('publication-list');pubs.innerHTML=(profile.publications||[]).map(item=>`<article class="publication-item"><span>${escapeHTML(item.year||'—')}</span><div><p>${escapeHTML(item.title)}</p>${item.url?`<a href="${safeURL(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.type||'View record')} ↗</a>`:''}</div></article>`).join('');
const awards=document.getElementById('recognition-list');if(awards)awards.innerHTML=(profile.awards||[]).map(item=>`<article class="recognition-item"><span>${escapeHTML(item.year||'')}</span><div><h4>${escapeHTML(item.title)}</h4><p>${escapeHTML(item.issuer||'')}</p></div></article>`).join('');
const appointments=document.getElementById('appointment-list');if(appointments)appointments.innerHTML=(profile.professionalRoles||[]).map(item=>`<article class="recognition-item"><span>${escapeHTML(item.period||'')}</span><div><h4>${escapeHTML(item.title)}</h4><p>${escapeHTML(item.organization||'')}</p></div></article>`).join('');
const qualifications=document.getElementById('qualification-list');if(qualifications)qualifications.innerHTML=(profile.qualifications||[]).map(item=>`<article class="qualification-item"><span>${escapeHTML(item.period||'')}</span><div><h4>${escapeHTML(item.title)}</h4><p>${escapeHTML(item.institution||'')}</p><small>${escapeHTML(item.detail||'')}</small></div></article>`).join('');
const funded=document.getElementById('funded-project-list');if(funded)funded.innerHTML=(profile.fundedProjects||[]).map(item=>`<article class="qualification-item"><span>${escapeHTML(item.period||'')}</span><div><h4>${escapeHTML(item.title)}</h4><p>${escapeHTML(item.funder||'')}</p><small>${escapeHTML(item.detail||'')}</small></div></article>`).join('');
const projects=document.getElementById('project-grid');projects.innerHTML=(profile.projects||[]).map(item=>`<article class="project-card"><small>${escapeHTML(item.type||'RESEARCH INITIATIVE')}</small><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.description)}</p></article>`).join('');
const portfolio=document.getElementById('portfolio-project-grid');if(portfolio)portfolio.innerHTML=(profile.geospatialPortfolio||[]).map(item=>`<article class="portfolio-project-card"><span class="portfolio-project-category">${escapeHTML(item.category||'GEOSPATIAL PROJECT')}</span><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.description)}</p><div class="portfolio-tags">${(item.technologies||[]).map(tag=>`<span>${escapeHTML(tag)}</span>`).join('')}</div><div class="portfolio-project-foot"><small>${escapeHTML(item.status||'')}</small>${item.url?`<a href="${safeURL(item.url)}" target="_blank" rel="noopener noreferrer">Repository ↗</a>`:''}</div></article>`).join('');
const links=document.getElementById('contact-links');if(profile.links){links.innerHTML=profile.links.map(item=>`<a href="${safeURL(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.label)} ↗</a>`).join('')}
const profileUrl=location.href.split('#')[0];
const qr=document.getElementById('profile-qr');
if(qr&&window.QRCode){qr.innerHTML='';new QRCode(qr,{text:profileUrl,width:176,height:176,colorDark:'#142b27',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M})}
const feedback=document.getElementById('identity-feedback');
const vcardButton=document.getElementById('download-vcard');
if(vcardButton)vcardButton.addEventListener('click',()=>{const escapeV=(value)=>String(value||'').replace(/\\/g,'\\\\').replace(/,/g,'\\,').replace(/;/g,'\\;').replace(/\r?\n/g,'\\n');const vcard=['BEGIN:VCARD','VERSION:3.0','FN:'+escapeV(profile.name),'TITLE:'+escapeV(profile.role),'ORG:'+escapeV(profile.institution),'URL:'+profileUrl,'NOTE:Public professional profile','END:VCARD'].join('\r\n');const blob=new Blob([vcard],{type:'text/vcard;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Narendra-Kumar.vcf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);if(feedback)feedback.textContent='Contact card downloaded.'});
const copyButton=document.getElementById('copy-profile-link');
if(copyButton)copyButton.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(profileUrl);if(feedback)feedback.textContent='Profile link copied.'}catch(error){if(feedback)feedback.textContent='Copy unavailable in this browser. Copy the address from your browser bar.'}});
const templateSelect=document.getElementById('cv-template');
if(templateSelect){renderCV(profile,templateSelect.value);templateSelect.addEventListener('change',()=>renderCV(profile,templateSelect.value))}
const printButton=document.getElementById('print-cv');if(printButton)printButton.addEventListener('click',()=>window.print());
document.title=profile.name+' | '+profile.shortTitle;document.getElementById('person-schema').textContent=JSON.stringify({"@context":"https://schema.org","@type":"Person","name":profile.name,"jobTitle":profile.role,"affiliation":{"@type":"CollegeOrUniversity","name":profile.institution},"url":location.href,"sameAs":(profile.links||[]).map(x=>x.url)});
}

function renderCV(profile,template){
 const preview=document.getElementById('cv-preview');if(!preview)return;
 preview.className='cv-document template-'+template;
 const section=(title,items,render)=>items&&items.length?'<section class="cv-doc-section"><h2>'+title+'</h2>'+items.map(render).join('')+'</section>':'';
 const experience=profile.experience||[];
 const education=profile.qualifications||[];
 const pubs=profile.publications||[];
 const awards=profile.awards||[];
 const projects=profile.fundedProjects||[];
 const portfolio=profile.geospatialPortfolio||[];
 const memberships=profile.memberships||[];
 const expHTML=section('Professional Experience',experience,item=>'<div class="cv-entry"><div class="cv-entry-head"><strong>'+escapeHTML(item.title)+'</strong><span>'+escapeHTML(item.period)+'</span></div><p>'+escapeHTML(item.organization)+'</p></div>');
 const eduHTML=section('Education & Qualifications',education,item=>'<div class="cv-entry"><div class="cv-entry-head"><strong>'+escapeHTML(item.title)+'</strong><span>'+escapeHTML(item.period)+'</span></div><p>'+escapeHTML(item.institution)+'</p>'+(item.detail?'<p class="cv-detail">'+escapeHTML(item.detail)+'</p>':'')+'</div>');
 const researchHTML=section('Funded Research & Fellowships',projects,item=>'<div class="cv-entry"><div class="cv-entry-head"><strong>'+escapeHTML(item.title)+'</strong><span>'+escapeHTML(item.period)+'</span></div><p>'+escapeHTML(item.funder)+'</p><p class="cv-detail">'+escapeHTML(item.detail)+'</p></div>');
 const pubHTML=section('Selected Publications & Books',pubs,item=>'<div class="cv-entry cv-publication"><div class="cv-entry-head"><span>'+escapeHTML(item.year)+'</span><span>'+escapeHTML(item.type)+'</span></div><p>'+escapeHTML(item.title)+'</p>'+(item.url?'<p class="cv-url">'+escapeHTML(item.url)+'</p>':'')+'</div>');
 const awardHTML=section('Awards & Fellowships',awards,item=>'<div class="cv-entry"><div class="cv-entry-head"><strong>'+escapeHTML(item.title)+'</strong><span>'+escapeHTML(item.year)+'</span></div><p>'+escapeHTML(item.issuer)+'</p></div>');
 const portfolioHTML=section('Geospatial Portfolio & Initiatives',portfolio,item=>'<div class="cv-entry"><strong>'+escapeHTML(item.title)+'</strong><p>'+escapeHTML(item.description)+'</p><p class="cv-detail">'+escapeHTML((item.technologies||[]).join(' · '))+'</p></div>');
 const researchAreas=(profile.researchAreas||[]).map(x=>escapeHTML(x.title)).join(' · ');
 const contact=(profile.links||[]).map(x=>'<span>'+escapeHTML(x.label)+': '+escapeHTML(x.url)+'</span>').join(' &nbsp; | &nbsp; ');
 let body='';
 if(template==='professional'){body=expHTML+eduHTML+researchHTML+awardHTML+pubHTML}
 else if(template==='geospatial'){body='<section class="cv-doc-section"><h2>Research Interests</h2><p>'+researchAreas+'</p></section>'+portfolioHTML+researchHTML+expHTML+eduHTML+pubHTML+awardHTML}
 else{body=eduHTML+expHTML+researchHTML+pubHTML+awardHTML+portfolioHTML+(memberships.length?'<section class="cv-doc-section"><h2>Professional Memberships</h2><p>'+memberships.map(escapeHTML).join(' · ')+'</p></section>':'')}
 preview.innerHTML='<header class="cv-doc-header"><p class="cv-doc-kicker">'+escapeHTML(profile.shortTitle||'Professional Curriculum Vitae')+'</p><h1>'+escapeHTML(profile.name)+'</h1><p class="cv-doc-role">'+escapeHTML(profile.role)+'</p><p>'+escapeHTML(profile.institution)+'</p><div class="cv-doc-contact">'+contact+'</div></header><section class="cv-doc-section cv-profile-summary"><h2>Profile</h2><p>'+escapeHTML(profile.about||profile.summary)+'</p></section>'+body+'<footer class="cv-doc-footer">Generated from the Professional Digital Identity Portal · '+escapeHTML(profile.name)+'</footer>';
}
function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
function safeURL(value){try{const url=new URL(value,location.href);return ['https:','mailto:'].includes(url.protocol)?url.href:'#'}catch{return '#'}}
const toggle=document.querySelector('.menu-toggle');const nav=document.querySelector('.main-nav');toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation')});nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}));
document.getElementById('year').textContent=new Date().getFullYear();loadProfile();