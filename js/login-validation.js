(()=>{
 'use strict';
 const form=document.querySelector('#loginForm, #adminLogin');if(!form)return;
 const password=form.querySelector('input[type="password"]');const email=form.querySelector('input[type="email"], #email');
 const msg=(input,text)=>{let target=input.closest('.field')||input.parentElement;let error=target.querySelector('.auth-error');if(!error){error=document.createElement('p');error.className='auth-error';error.setAttribute('role','alert');target.append(error)}error.textContent=text;error.classList.toggle('visible',!!text);input.classList.toggle('auth-invalid',!!text);input.setAttribute('aria-invalid',String(!!text));};
 password.removeAttribute('minlength');form.noValidate=true;password.setAttribute('aria-describedby','loginPasswordHelp');
 // Do not show validation messages while typing; validate only upon login submission.
 // No input-time messages or browser-native validation tooltips.
 form.addEventListener('submit',e=>{
  e.preventDefault();e.stopImmediatePropagation();
  const pass=password.value,mail=email?.value.trim().toLowerCase()||'';
  if(!mail){msg(email,'Email atau nomor telepon wajib diisi.');email.focus();return}
  const isEmail=mail.includes('@');if(isEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)){msg(email,'Format email tidak valid.');email.focus();return}
  if(!pass){msg(password,'Password wajib diisi.');password.focus();return}
  if(pass.length<6){msg(password,'Password harus minimal 6 karakter.');password.focus();return}
  let accounts={};try{accounts=JSON.parse(KosMateNoLocalStorage.getItem('kosmateCredentials')||'{}')}catch(_){}
  if(accounts[mail]&&accounts[mail].password!==pass){msg(password,'Password salah. Periksa kembali atau gunakan Lupa Password.');password.focus();return}
  sessionStorage.setItem('kosmateCurrentRole',form.id==='adminLogin'?'admin':document.querySelector('input[name="role"]:checked')?.value==='admin'?'owner':'user');
  sessionStorage.setItem('kosmateCurrentEmail',mail);
  if(form.id==='adminLogin')location.href='dashboard-admin.html';
  else location.href=document.querySelector('input[name="role"]:checked')?.value==='admin'?'admin/dashboard-pemilik.html':'user/dashboard.html';
 },true);
})();
