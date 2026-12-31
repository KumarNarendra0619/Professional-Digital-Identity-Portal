(function(){
  const config=window.PORTAL_SUPABASE_CONFIG||{};
  const $=id=>document.getElementById(id);
  const authPanel=$('auth-panel'),recoveryScreen=$('recovery-screen'),recoveryMessage=$('recovery-message'),workspace=$('workspace'),loginForm=$('login-form'),authMessage=$('auth-message'),workspaceMessage=$('workspace-message'),editor=$('profile-json'),versionList=$('version-list'),auditList=$('audit-list'),saveButton=$('save-draft'),publishButton=$('publish-draft'),validateButton=$('validate-json'),validationResult=$('validation-result'),draftState=$('draft-state');
  const scalarFields=['name','shortTitle','role','institution','summary','about','cvUrl'];
  const listFields=['researchAreas','publications','awards'];
  let client=null,user=null,selectedVersion=null,versions=[],baseContent={};
  function message(text,error){workspaceMessage.textContent=text;workspaceMessage.classList.toggle('error',!!error)}
  function setBusy(busy){[saveButton,publishButton,validateButton].forEach(button=>{button.disabled=busy||(button===publishButton&&!(selectedVersion&&selectedVersion.status==='draft'))})}
  function parseEditor(){const value=JSON.parse(editor.value);if(!value||Array.isArray(value)||typeof value!=='object')throw new Error('Profile must be a JSON object.');if(typeof value.name!=='string'||typeof value.role!=='string'||typeof value.institution!=='string')throw new Error('Required fields: name, role and institution.');return value}
  function pretty(value){editor.value=JSON.stringify(value,null,2)}
  function fillForm(value){baseContent=JSON.parse(JSON.stringify(value||{}));scalarFields.forEach(key=>$( 'field-'+key).value=value[key]||'');listFields.forEach(key=>$( 'field-'+key).value=JSON.stringify(Array.isArray(value[key])?value[key]:[],null,2));pretty(value)}
  function collectForm(){const value=JSON.parse(JSON.stringify(baseContent||{}));scalarFields.forEach(key=>{const input=$('field-'+key);if(input.value.trim()!==''||['name','role','institution'].includes(key))value[key]=input.value.trim();else delete value[key]});listFields.forEach(key=>{let parsed;try{parsed=JSON.parse($('field-'+key).value||'[]')}catch(error){throw new Error(key+': valid JSON required.')}if(!Array.isArray(parsed))throw new Error(key+' must be a JSON array.');value[key]=parsed});if(!value.name||!value.role||!value.institution)throw new Error('Name, designation and institution are required.');return value}
  function formatDate(value){return value?new Date(value).toLocaleString():'Date unavailable'}
  function escapeText(value){return String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function showWorkspace(){authPanel.hidden=true;workspace.hidden=false;$('session-label').textContent='Signed in as '+user.email}
  function showAuth(){workspace.hidden=true;recoveryScreen.hidden=true;authPanel.hidden=false}
  function showRecovery(){authPanel.hidden=true;workspace.hidden=true;recoveryScreen.hidden=false}
  function setSelection(version){selectedVersion=version;fillForm(version.content);draftState.textContent=version.status.toUpperCase()+' · '+version.id.slice(0,8);publishButton.disabled=version.status!=='draft';validationResult.textContent=''}
  async function loadVersions(){
    const result=await client.from('profile_versions').select('id,status,created_at,updated_at,published_at,content').order('created_at',{ascending:false}).limit(30);
    if(result.error)throw result.error;versions=result.data||[];
    versionList.innerHTML=versions.length?versions.map(v=>'<li><button class="version-button '+(selectedVersion&&selectedVersion.id===v.id?'selected':'')+'" data-version="'+escapeText(v.id)+'"><strong>'+escapeText(v.status.toUpperCase())+' · '+escapeText(v.id.slice(0,8))+'</strong><span>Updated '+escapeText(formatDate(v.updated_at))+'</span></button></li>').join(''):'<li>No versions yet. Load the current website profile to begin.</li>';
    versionList.querySelectorAll('[data-version]').forEach(button=>button.addEventListener('click',()=>{const v=versions.find(item=>item.id===button.dataset.version);if(v)setSelection(v);versionList.querySelectorAll('button').forEach(item=>item.classList.toggle('selected',item===button))}));
    if(selectedVersion){const current=versions.find(v=>v.id===selectedVersion.id);if(current)selectedVersion=current;else selectedVersion=null}
    if(!selectedVersion){const published=versions.find(v=>v.status==='published');if(published)setSelection(published)}
    publishButton.disabled=!(selectedVersion&&selectedVersion.status==='draft');
  }
  async function loadAudit(){const result=await client.from('profile_audit_log').select('action,occurred_at,actor_id,version_id').order('occurred_at',{ascending:false}).limit(15);if(result.error)throw result.error;auditList.innerHTML=(result.data||[]).map(item=>'<li><strong>'+escapeText(item.action.replace(/_/g,' '))+'</strong><br><small>'+escapeText(formatDate(item.occurred_at))+' · '+escapeText(item.actor_id||'system')+'</small></li>').join('')||'<li>No audit events yet.</li>'}
  async function refresh(){await loadVersions();await loadAudit()}
  async function requireAdmin(){const result=await client.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();if(result.error)throw result.error;if(!result.data)throw new Error('This account is authenticated but is not an approved portal administrator.')}
  async function startSession(currentUser){user=currentUser;try{await requireAdmin();showWorkspace();message('Connected. Drafts and published versions are loaded from Supabase.');await refresh()}catch(error){message(error.message||'Admin access check failed.',true);await client.auth.signOut();user=null;showAuth()}}
  async function saveDraft(){let content;try{content=collectForm();pretty(content)}catch(error){validationResult.textContent=error.message;return}setBusy(true);try{let result;if(selectedVersion&&selectedVersion.status==='draft'){result=await client.from('profile_versions').update({content:content}).eq('id',selectedVersion.id).eq('status','draft').select('id,status,created_at,updated_at,published_at,content').single()}else{result=await client.from('profile_versions').insert({content:content,status:'draft'}).select('id,status,created_at,updated_at,published_at,content').single()}if(result.error)throw result.error;selectedVersion=result.data;setSelection(selectedVersion);await refresh();message('Draft saved. It is not public until you publish it.')}catch(error){message(error.message||'Draft could not be saved.',true)}finally{setBusy(false)}}
  async function publishDraft(){if(!selectedVersion||selectedVersion.status!=='draft')return;if(!window.confirm('Publish this profile version? It will replace the currently published profile.'))return;setBusy(true);try{const result=await client.rpc('publish_profile_version',{p_version_id:selectedVersion.id});if(result.error)throw result.error;selectedVersion=null;await refresh();message('Profile published. The public portal will now read this published version.')}catch(error){message(error.message||'Publishing failed. The previous published profile remains unchanged.',true)}finally{setBusy(false)}}
  async function loadLocalProfile(){try{const response=await fetch('../data/profile.json',{cache:'no-store'});if(!response.ok)throw new Error('Could not load data/profile.json');const data=await response.json();fillForm(data);selectedVersion=null;draftState.textContent='WEBSITE PROFILE LOADED';publishButton.disabled=true;validationResult.textContent='Website profile loaded. Save it as a draft before publishing.';message('Current website profile loaded into the form.')}catch(error){message(error.message,true)}}
  async function init(){
    if(!config.url||!config.anonKey||!window.supabase){authMessage.textContent='Supabase is not configured. Set the project URL and publishable/anon key in supabase-config.js.';loginForm.querySelector('button').disabled=true;return}
    client=window.supabase.createClient(config.url,config.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});

    // Animate the small character as the user moves through the sign-in steps.
    const guide=$('login-illustration'),caption=$('character-caption');
    $('email').addEventListener('focus',()=>{guide.classList.remove('password-focus','login-success-state');guide.classList.add('email-focus','lamp-on');caption.textContent='A warm light is guiding your sign-in…'});
    $('email').addEventListener('blur',()=>guide.classList.remove('email-focus'));
    $('password').addEventListener('focus',()=>{guide.classList.remove('email-focus','login-success-state');guide.classList.add('password-focus','lamp-on');caption.textContent='Private mode on — your password stays hidden.'});
    $('password').addEventListener('blur',()=>guide.classList.remove('password-focus'));
    loginForm.addEventListener('submit',()=>{guide.classList.remove('email-focus','password-focus');guide.classList.add('lamp-on','login-success-state');caption.textContent='Lighting the way to your secure workspace…'});
    loginForm.addEventListener('submit',async event=>{event.preventDefault();authMessage.textContent='Signing in…';const result=await client.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});if(result.error){authMessage.textContent=result.error.message;return}await startSession(result.data.user)});
    $('github-login').addEventListener('click',async()=>{authMessage.textContent='Redirecting to GitHub…';const result=await client.auth.signInWithOAuth({provider:'github',options:{redirectTo:window.location.origin+window.location.pathname}});if(result.error)authMessage.textContent=result.error.message});
    $('forgot-password').addEventListener('click',async()=>{
      const email=$('email').value.trim();
      if(!email){authMessage.textContent='Enter your account email address first.';return}
      authMessage.textContent='Sending password recovery email…';
      const result=await client.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+window.location.pathname});
      authMessage.textContent=result.error?result.error.message:'If this email belongs to an account, a password reset link has been sent. Check your inbox and spam folder.';
    });
    $('recovery-form').addEventListener('submit',async event=>{
      event.preventDefault();
      const password=$('new-password').value,confirmPassword=$('confirm-password').value;
      if(password.length<8){recoveryMessage.textContent='Use at least 8 characters for the new password.';return}
      if(password!==confirmPassword){recoveryMessage.textContent='The passwords do not match. Please check both fields.';return}
      const submit=$('recovery-form').querySelector('button[type="submit"]');
      submit.disabled=true;recoveryMessage.textContent='Updating your password securely…';
      const result=await client.auth.updateUser({password});
      if(result.error){recoveryMessage.textContent=result.error.message;submit.disabled=false;return}
      $('new-password').value='';$('confirm-password').value='';
      window.history.replaceState({},document.title,window.location.pathname);
      await client.auth.signOut();
      showAuth();
      authMessage.textContent='Password updated successfully. Sign in with your new password.';
    });
    // Explicitly establish the Supabase recovery session before allowing a password update.
    async function prepareRecoverySession(){
      const query=new URLSearchParams(window.location.search);
      const hash=new URLSearchParams(window.location.hash.slice(1));
      const code=query.get('code');
      const tokenHash=query.get('token_hash');
      const accessToken=hash.get('access_token');
      const refreshToken=hash.get('refresh_token');
      const isRecovery=query.get('type')==='recovery'||hash.get('type')==='recovery';
      let result=null;
      if(code){
        result=await client.auth.exchangeCodeForSession(code);
      }else if(tokenHash&&isRecovery){
        result=await client.auth.verifyOtp({token_hash:tokenHash,type:'recovery'});
      }else if(accessToken&&refreshToken){
        result=await client.auth.setSession({access_token:accessToken,refresh_token:refreshToken});
      }
      if(result&&result.error){
        authMessage.textContent='Recovery link could not be verified: '+result.error.message+'. Request a fresh password reset link.';
        return;
      }
      const sessionResult=await client.auth.getSession();
      if(sessionResult.data.session&&isRecovery||sessionResult.data.session&&code||sessionResult.data.session&&tokenHash){
        showRecovery();
        recoveryMessage.textContent='Recovery link verified. Choose a new password to continue.';
        return;
      }
      if(isRecovery||code||tokenHash){
        authMessage.textContent='Recovery session was not established. Request a new reset link and open it in the same browser.';
      }
    }
    await prepareRecoverySession();
    $('sign-out').addEventListener('click',async()=>{await client.auth.signOut();user=null;selectedVersion=null;showAuth();authMessage.textContent='Signed out.'});
    $('load-local').addEventListener('click',loadLocalProfile);
    $('new-draft').addEventListener('click',()=>{selectedVersion=null;draftState.textContent='NEW DRAFT';publishButton.disabled=true;validationResult.textContent='Save to create a new private draft.'});
    saveButton.addEventListener('click',saveDraft);publishButton.addEventListener('click',publishDraft);
    validateButton.addEventListener('click',()=>{try{const value=collectForm();pretty(value);validationResult.textContent='Profile fields and JSON lists are valid.'}catch(error){validationResult.textContent=error.message}});
    $('apply-json').addEventListener('click',()=>{try{const value=parseEditor();fillForm(value);validationResult.textContent='JSON applied to the profile form. Save draft to store it.'}catch(error){validationResult.textContent=error.message}});
    const session=await client.auth.getSession();if(session.error){authMessage.textContent=session.error.message;return}if(session.data.session)await startSession(session.data.session.user);
    client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){user=null;selectedVersion=null;showAuth()}});
  }
  init();
})();