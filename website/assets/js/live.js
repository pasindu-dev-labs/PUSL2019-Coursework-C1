(() => {
  const $ = selector => document.querySelector(selector);
  const page = location.pathname.split('/').pop();
  const params = new URLSearchParams(location.search);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const money = value => 'LKR ' + Number(value || 0).toLocaleString('en-LK', {minimumFractionDigits:2});
  const input = (name,label,type='text',attrs='required') =>
    '<label class="form-group"><span class="form-label">'+label+'</span><input class="form-control" name="'+name+'" type="'+type+'" '+attrs+'></label>';
  const area = (name,label,attrs='required') =>
    '<label class="form-group"><span class="form-label">'+label+'</span><textarea class="form-control" name="'+name+'" rows="3" '+attrs+'></textarea></label>';
  const button = label => '<button class="btn btn-primary" type="submit">'+label+'</button>';
  const card = (title, body) => '<section class="panel-card live-panel"><h2>'+title+'</h2>'+body+'</section>';
  const status = text => '<span class="badge badge-blue">'+escape(text)+'</span>';
  const empty = text => '<p class="live-empty">'+escape(text)+'</p>';
  const route = (endpoint,id) => endpoint+'?id='+encodeURIComponent(id);
  const form = (id,fields,label) => '<form id="'+id+'" class="live-form">'+fields+button(label)+'</form>';

  function apiUrl(endpoint) {
    const [route, query] = endpoint.split('?', 2);
    const params = new URLSearchParams(query);
    params.set('route', route);
    return '../php/api.php?' + params;
  }

  async function api(url, body) {
    const response = await fetch(apiUrl(url),body===undefined ? {} : {
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
    });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.error),{status:response.status});
    return data;
  }
  function error(error) {
    window.AIHubUI.showToast(error.message || 'Could not load database data.');
  }
  function bind(selector, handler) {
    const el = $(selector);
    if (!el) return;
    el.addEventListener('submit',async event => {
      event.preventDefault();
      const submit = event.submitter || el.querySelector('[type=submit]');
      if (submit) submit.disabled=true;
      try { await handler(Object.fromEntries(new FormData(el)), event); }
      catch (failure) { error(failure); }
      finally { if (submit) submit.disabled=false; }
    });
  }
  const live = () => $('.workspace-content') || $('main');
  const heading = (title, body='') => '<div class="workspace-header"><h1>'+title+'</h1>'+body+'</div>';
  function profileImage(account) {
    if (Number(account.has_public_photo) === 1) {
      return apiUrl(route('talent/photo', account.account_id));
    }
    const initials=account.display_name.split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#3545ab"/><text x="32" y="40" text-anchor="middle" fill="white" font-size="23" font-family="sans-serif">'+escape(initials)+'</text></svg>';
    return account.has_photo ? apiUrl('profile/photo') : 'data:image/svg+xml,'+encodeURIComponent(svg);
  }
  function profileLink(target) {
    if (!target) return;
    let link=target.matches('a') ? target : null;
    if (!link) {
      link=document.createElement('a');
      if (target.matches('img')) {
        target.replaceWith(link);
        link.append(target);
      } else {
        for (const {name,value} of target.attributes) link.setAttribute(name,value);
        link.append(...target.childNodes);
        target.replaceWith(link);
      }
    }
    link.href='account-profile.html';
    link.classList.add('profile-link');
    link.setAttribute('aria-label','Edit your profile');
    link.title='Edit your profile';
  }
  function workspace(account) {
    return account.admin || account.manager?'admin-reports.html':
      account.client?'client-dashboard.html':'freelancer-dashboard.html';
  }
  function addLogout(container) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-ghost btn-sm';
    button.textContent = 'Log out';
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        await api('logout', {});
        location.replace('login.html');
      } catch (failure) {
        error(failure);
        button.disabled = false;
      }
    });
    container.append(button);
  }
  function hydrateUser(account) {
    const staff=account.admin || account.manager;
    const role=account.admin?'Admin':account.manager?'Manager':account.client?'Client':'Freelancer';
    const switcher=$('.switcher-menu-wrap');
    if (switcher) switcher.innerHTML='<a class="workspace-switcher" href="'+workspace(account)+'">'+role+' workspace</a>';
    const nav=$('.sidebar-nav');
    if (nav) {
      const links=staff ? [['admin-reports.html',account.admin?'Administration':'Executive reports']] :
        account.client ? [['client-dashboard.html','Overview'],['post-project.html','Post project'],['talent.html','Find talent']] :
        [['freelancer-dashboard.html','Overview'],['projects.html','Explore projects'],['freelancer-proposals.html','My proposals']];
      if (!staff) links.push(['messages.html','Messages'],['payments.html','Payments']);
      links.push(['account-profile.html','My profile']);
      const existing = [...nav.querySelectorAll('.sidebar-link')];
      nav.replaceChildren(...links.map(([href,label]) => {
        const link = existing.find(candidate => candidate.getAttribute('href') === href) || document.createElement('a');
        if (!link.textContent.trim()) link.textContent = label;
        link.href = href;
        link.classList.add('sidebar-link');
        link.classList.toggle('active',page === href);
        return link;
      }));
    }
    if ($('.sidebar-user strong')) $('.sidebar-user strong').textContent=account.display_name;
    if ($('.sidebar-user span')) $('.sidebar-user span').textContent=account.admin?'Admin':account.manager?'Manager':account.client?'Client':'Freelancer';
    const sidebar=$('.sidebar-user');
    const avatar=$('.topbar-right img.avatar');
    const src=profileImage(account);
    for (const image of [sidebar?.querySelector('img'),avatar].filter(Boolean)) {
      image.removeAttribute('data-avatar');
      image.src=src;
      image.alt='';
    }
    profileLink(sidebar);
    const top=$('.topbar-right');
    if (top) {
      if (avatar) {
        const group=avatar.parentElement;
        profileLink(group!==top && group.children.length<=2 ? group : avatar);
      } else {
        const link=document.createElement('a');
        link.className='btn btn-ghost btn-sm profile-link';
        link.href='account-profile.html';
        link.textContent='Edit profile';
        top.append(link);
      }
      addLogout(top);
    }
  }
  async function requireAccount(role) {
    const account = await api('session');
    if (!account) { location.replace('login.html'); return null; }
    hydrateUser(account);
    if (role && !account[role]) {
      live().innerHTML=heading('Workspace unavailable')+empty('Sign in with the role for this workspace.');
      return null;
    }
    return account;
  }
  function redirect(account) {
    location.href=workspace(account);
  }
  async function accountProfile() {
    const account=await requireAccount();
    if (!account) return;
    const details=await api('profile');
    $('#profile-back').href=workspace(account);
    $('#profile-preview').src=profileImage(account);
    $('#profile-name').value=details.display_name;
    $('#profile-description').value=details.description || '';
    $('#profile-location').value=details.location || '';
    $('#profile-fields').disabled=false;
    const file=$('#profile-photo');
    const remove=$('#profile-remove');
    let photo;
    let selection=0;
    remove.hidden=!details.has_photo;
    file.addEventListener('change',async()=>{
      const version=++selection;
      photo=undefined;
      $('#profile-preview').src=profileImage(details);
      remove.hidden=!details.has_photo;
      const image=file.files[0];
      if (!image) return;
      try {
        if (!['image/jpeg','image/png','image/webp'].includes(image.type) || image.size>1024*1024) {
          throw new Error('Choose a JPG, PNG, or WebP image up to 1 MB.');
        }
        const data=await new Promise((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result);
          reader.onerror=()=>reject(new Error('Could not read that image.'));
          reader.readAsDataURL(image);
        });
        const preview=new Image();
        preview.src=data;
        await preview.decode();
        if (version!==selection) return;
        photo=data;
        $('#profile-preview').src=data;
        remove.hidden=false;
      } catch (failure) {
        if (version!==selection) return;
        file.value='';
        error(failure);
      }
    });
    remove.addEventListener('click',()=>{
      ++selection;
      file.value='';
      photo=null;
      $('#profile-preview').src=profileImage({...details,has_photo:false});
      remove.hidden=true;
    });
    bind('#profile-edit-form',async fields=>{
      if (file.files.length && !photo) throw new Error('Wait for the photo to finish loading.');
      await api('profile',{...fields,photo});
      $('#profile-saved').textContent='Profile saved.';
      location.href=workspace(account);
    });
  }
  function togglePassword(buttonId,inputId) {
    $(buttonId)?.addEventListener('click',()=>{const field=$(inputId);field.type=field.type==='password'?'text':'password';});
  }
  async function login() {
    const current = await api('session');
    if (current) { location.replace(workspace(current)); return; }
    $('#login-password').value='';
    $('#google-login-btn')?.remove();
    togglePassword('#toggle-pw','#login-password');
    bind('#login-form',async()=>redirect(await api('login',{
      login:$('#login-email').value,password:$('#login-password').value
    })));
  }
  async function signup() {
    const current = await api('session');
    if (current) { location.replace(workspace(current)); return; }
    $('#google-signup-btn')?.remove();
    togglePassword('#toggle-signup-pw','#signup-password');
    const username = $('#signup-username');
    const usernameError = $('#signup-username-error');
    function validateUsername() {
      const message = /\s/u.test(username.value) ? 'Spaces are not allowed in the username.' : '';
      username.setCustomValidity(message);
      usernameError.textContent = message;
      if (message) username.setAttribute('aria-invalid', 'true');
      else username.removeAttribute('aria-invalid');
      return !message;
    }
    username.addEventListener('input', validateUsername);
    const extra=document.createElement('div');
    extra.id='signup-role-fields';
    const cards=[...document.querySelectorAll('.role-card')];
    $('#role-selector').parentElement.after(extra);
    function choose(role) {
      cards.forEach(item=>item.classList.toggle('active',item.dataset.role===role));
      extra.innerHTML=role==='client'?
        input('givenName','Given name')+input('familyName','Family name')+input('billing','Billing address'):
        input('headline','Professional headline')+input('rate','Hourly rate (LKR)','number','min="0" step="0.01" required');
    }
    cards.forEach(item=>item.addEventListener('click',()=>choose(item.dataset.role)));
    choose('freelancer');
    bind('#signup-form',async fields=>{
      if (!validateUsername()) {
        username.focus();
        return;
      }
      const result=await api('signup',{...fields,role:$('.role-card.active').dataset.role,
        name:$('#signup-name').value,username:$('#signup-username').value,
        email:$('#signup-email').value,password:$('#signup-password').value});
      redirect({[result.role]:true});
    });
  }

  function tags(values) {
    return values.map(value => '<span class="skill-tag">' + escape(value) + '</span>').join('');
  }
  const splitValues = value => (value || '').split(', ').filter(Boolean);
  const dateLabel = value => value ? String(value).slice(0, 10) : '—';
  const setText = (selector, value) => { $(selector).textContent = value; };

  function browse(items, {search, list, count, sort, showing, reset, filters, match, order, render, noun}) {
    const field = $(search);
    const results = $(list);
    const pages = $(showing).parentElement.querySelector('.pagination-pills');
    const pageSize = 3;
    let selectedPage = 0;
    field.value = params.get('q') || '';
    const selected = selector => [...document.querySelectorAll(selector + ':checked')].map(input => input.value);
    const update = () => {
      const term = field.value.trim().toLowerCase();
      const filtered = items.filter(item => match(item, term, selected));
      order(filtered, $(sort).value);
      const countPages = Math.ceil(filtered.length / pageSize);
      selectedPage = Math.min(selectedPage, Math.max(countPages - 1, 0));
      const offset = selectedPage * pageSize;
      const current = filtered.slice(offset, offset + pageSize);
      setText(count, filtered.length + ' ' + noun);
      setText(showing, current.length
        ? 'Showing ' + (offset + 1) + '–' + (offset + current.length) + ' of ' + filtered.length + ' ' + noun
        : '0 ' + noun);
      results.innerHTML = current.map(render).join('') || card('No matching ' + noun, empty('Try clearing your filters.'));
      pages.replaceChildren();
      for (let index = 0; index < countPages; index++) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'page-btn' + (index === selectedPage ? ' active' : '');
        button.textContent = index + 1;
        if (index === selectedPage) button.setAttribute('aria-current', 'page');
        button.addEventListener('click', () => { selectedPage = index; update(); });
        pages.append(button);
      }
    };
    const refilter = () => { selectedPage = 0; update(); };
    field.addEventListener('input', refilter);
    field.form.addEventListener('submit', event => { event.preventDefault(); refilter(); });
    $(sort).addEventListener('change', refilter);
    const controls = [...document.querySelectorAll(filters)];
    controls.forEach(control => control.addEventListener('input', refilter));
    $(reset).addEventListener('click', () => {
      field.value = '';
      controls.forEach(control => { if (control.type === 'checkbox') control.checked = false; });
      const slider = controls.find(control => control.type === 'range');
      if (slider) slider.value = slider.max;
      $(sort).selectedIndex = 0;
      refilter();
    });
    update();
  }

  function checkboxOptions(container, className, values, current) {
    container.innerHTML = values.map(value =>
      '<label class="checkbox-label"><input type="checkbox" class="' + className + '" value="' +
      escape(value) + '"' + (value.toLowerCase() === current ? ' checked' : '') + '> ' + escape(value) + '</label>'
    ).join('');
  }

  function requestedCategory() {
    const requested = (params.get('category') || '').toLowerCase();
    return ({'nlp & language':'language processing','data science':'data analytics','automation':'mlops',
      'ai automation':'mlops'})[requested] || requested;
  }

  function projectCard(project) {
    const id = String(project.project_id);
    const saved = AIHubUI.getSavedProjects().includes(id);
    return `<article class="listing-card">
      <div class="listing-main">
        <span class="badge badge-blue">${escape(splitValues(project.categories)[0] || 'AI project')}</span>
        ${project.status === 'completed' ? '<span class="badge badge-green">Completed</span>' : ''}
        <a href="${route('project-details.html',id)}" class="listing-title">${escape(project.title)}</a>
        <div class="listing-meta">${escape(project.client_name)}</div>
        <p class="listing-desc">${escape(project.brief)}</p>
        <div class="tags-row">${tags(splitValues(project.skills_summary))}</div>
      </div>
      <div class="listing-aside">
        <div class="listing-aside-top">
          <span>${escape(dateLabel(project.posted_at))}</span>
          <button type="button" class="save-heart-btn${saved ? ' saved' : ''}" data-save-id="${escape(id)}"
            aria-label="Save project" aria-pressed="${saved}">${saved ? '♥' : '♡'}</button>
        </div>
        <div>
          <div class="listing-budget">${money(project.budget)}</div>
          <div class="listing-submeta">Fixed price${project.levels ? ' · ' + escape(project.levels) : ''}</div>
          <div class="listing-submeta">${Number(project.proposal_count)} proposals</div>
        </div>
      </div>
    </article>`;
  }

  async function projects() {
    const items = await api('projects?include_completed=1');
    const categories = [...new Set(items.flatMap(item => splitValues(item.categories)))].sort();
    checkboxOptions($('.cat-filter').closest('.filter-options'), 'cat-filter', categories, requestedCategory());
    const ranges = {'under-1k': [0,1000], '1k-5k': [1000,5000], '5k-10k': [5000,10000], '10k+': [10000,Infinity]};
    document.querySelectorAll('.budget-filter, .exp-filter').forEach(input => { input.checked = false; });
    document.querySelectorAll('.budget-filter').forEach(input => {
      const label = input.parentElement;
      label.lastChild.textContent = label.lastChild.textContent.replaceAll('$','LKR ');
    });
    checkboxOptions($('.exp-filter').closest('.filter-options'), 'exp-filter',
      [...new Set(items.flatMap(item => splitValues(item.levels)))].sort(), '');
    browse(items, {
      search:'#project-search-input',list:'#projects-list',count:'#projects-count',sort:'#projects-sort',
      showing:'#showing-label',reset:'#reset-filters',filters:'.cat-filter, .budget-filter, .exp-filter',noun:'projects',
      match(p,q,selected) {
        const categories = selected('.cat-filter'), budgets = selected('.budget-filter'), levels = selected('.exp-filter');
        return [p.title,p.brief,p.client_name,p.skills_summary].join(' ').toLowerCase().includes(q)
          && (!categories.length || categories.some(category => splitValues(p.categories).includes(category)))
          && (!levels.length || levels.some(level => splitValues(p.levels).includes(level)))
          && (!budgets.length || budgets.some(budget => {
            const [min,max] = ranges[budget];
            return Number(p.budget) >= min && Number(p.budget) < max;
          }));
      },
      order(rows,sort) {
        if (sort === 'budget-high') rows.sort((a,b) => b.budget - a.budget);
        if (sort === 'newest') rows.sort((a,b) => String(b.posted_at).localeCompare(String(a.posted_at)));
      },
      render:projectCard
    });
    $('#projects-list').addEventListener('click', event => {
      const button = event.target.closest('[data-save-id]');
      if (!button) return;
      const saved = AIHubUI.toggleSavedProject(button.dataset.saveId);
      button.classList.toggle('saved', saved);
      button.setAttribute('aria-pressed', saved);
      button.textContent = saved ? '♥' : '♡';
    });
  }

  function talentCard(person) {
    const href = route('freelancer-profile.html',person.account_id);
    return `<article class="listing-card">
      <div class="listing-main" style="display:flex;gap:18px;align-items:flex-start">
        <img class="avatar avatar-md" src="${escape(profileImage(person))}" alt="">
        <div>
          <a class="listing-title" href="${href}">${escape(person.display_name)}</a>
          <div class="listing-meta">${escape(person.headline)}</div>
          <div class="listing-meta">${person.average_client_rating == null ? 'No ratings yet' : '★ ' + Number(person.average_client_rating).toFixed(1)}</div>
          <p class="listing-desc">${escape(person.bio)}</p>
          <div class="tags-row">${tags(splitValues(person.skills).slice(0,3))}</div>
        </div>
      </div>
      <div class="listing-aside">
        <div class="listing-budget">${money(person.hourly_rate)}/hr</div>
        <a class="btn btn-outline btn-sm" href="${href}">View profile →</a>
      </div>
    </article>`;
  }

  async function talent() {
    const items = await api('talent');
    checkboxOptions($('.t-cat-filter').closest('.filter-options'), 't-cat-filter',
      [...new Set(items.flatMap(item => splitValues(item.categories)))].sort(), requestedCategory());
    checkboxOptions($('.t-exp-filter').closest('.filter-options'), 't-exp-filter',
      [...new Set(items.flatMap(item => splitValues(item.levels)))].sort(), '');
    $('.t-avail-filter').closest('.filter-group').hidden = true;
    const slider = $('#rate-range');
    slider.min = 0;
    slider.max = Math.max(1000, ...items.map(person => Math.ceil(person.hourly_rate)));
    slider.step = 1;
    slider.value = slider.max;
    browse(items, {
      search:'#talent-search-input',list:'#talent-list',count:'#talent-count',sort:'#talent-sort',
      showing:'#talent-showing',reset:'#reset-talent-filters',filters:'.t-cat-filter,.t-exp-filter,#rate-range',noun:'specialists',
      match(person,q,selected) {
        const categories = selected('.t-cat-filter'), levels = selected('.t-exp-filter');
        return [person.display_name,person.headline,person.skills,person.bio].join(' ').toLowerCase().includes(q)
          && (!categories.length || categories.some(category => splitValues(person.categories).includes(category)))
          && (!levels.length || levels.some(level => splitValues(person.levels).includes(level)))
          && Number(person.hourly_rate) <= Number(slider.value);
      },
      order(rows,sort) {
        setText('#rate-label', money(slider.value));
        if (sort === 'rate-low') rows.sort((a,b) => a.hourly_rate-b.hourly_rate);
        if (sort === 'rate-high') rows.sort((a,b) => b.hourly_rate-a.hourly_rate);
        if (sort === 'rating') rows.sort((a,b) => (b.average_client_rating || 0)-(a.average_client_rating || 0));
      },
      render:talentCard
    });
  }



  async function profile() {
    const user = await api('session');
    const id = params.get('id') || (user?.freelancer ? String(user.account_id) : '');
    if (!/^[1-9]\d{0,18}$/.test(id)) {
      $('main').innerHTML = card('Freelancer not found', '<a href="talent.html">Browse talent</a>');
      return;
    }
    const person = await api(route('talent',id));
    const ratings = person.client_ratings;
    const own = user && String(user.account_id) === id;
    const avatar = $('#prof-avatar');
    avatar.removeAttribute('data-avatar');
    avatar.src = profileImage(own ? {...person,has_photo:user.has_photo} : person);
    const category = splitValues(person.categories)[0] || 'Talent';
    setText('#crumb-cat',category);
    $('#crumb-cat').href = 'talent.html?category=' + encodeURIComponent(category);
    setText('#crumb-name',person.display_name);
    setText('#prof-name',person.display_name);
    setText('#prof-role',person.headline);
    setText('#prof-meta',person.location || '');
    const average = ratings.length
      ? (ratings.reduce((sum, review) => sum + Number(review.rating),0) / ratings.length).toFixed(1) + '/5'
      : 'Unrated';
    const ratingCount = ratings.length + (ratings.length === 1 ? ' client rating' : ' client ratings');
    setText('#prof-rating',average);
    setText('#prof-reviews','(' + ratingCount + ')');
    $('#prof-badge').remove();
    $('#prof-success').previousElementSibling.remove();
    $('#prof-success').remove();
    for (const selector of ['#glance-earned','#glance-delivered','#glance-exp']) $(selector).closest('.glance-row').remove();
    $('#prof-skills').innerHTML = tags(splitValues(person.skills));
    $('#prof-rate').parentElement.firstChild.textContent = '';
    setText('#prof-rate',money(person.hourly_rate));
    setText('#tab-overview h2','About');
    setText('#prof-bio-1',person.bio || 'No profile summary yet.');
    $('#prof-bio-1').nextElementSibling.remove();
    $('#tab-overview h3').remove();
    $('#tab-overview .selected-work-grid').remove();
    $('#tab-portfolio').textContent = 'No portfolio items listed.';
    setText('#tab-reviews-btn','Client ratings (' + ratings.length + ')');
    $('#reviews-container').innerHTML = ratings.length
      ? '<strong>' + escape(average) + ' average from ' + escape(ratingCount) + '</strong>' +
        ratings.map(review => '<div class="live-row"><strong>★ ' + Number(review.rating) +
          '/5</strong> <span class="listing-meta">' + escape(dateLabel(review.rated_on)) + '</span></div>').join('')
      : empty('No client ratings yet.');
    $('aside .cred-list')?.parentElement.remove();
    for (const button of document.querySelectorAll('#profile-tabs button')) {
      button.addEventListener('click', () => {
        document.querySelectorAll('#profile-tabs button').forEach(tab => tab.classList.toggle('active',tab === button));
        document.querySelectorAll('.tab-panel').forEach(panel => {
          panel.style.display = panel.id === 'tab-' + button.dataset.tab ? '' : 'none';
        });
      });
    }
    if (own) $('#change-avatar-btn').addEventListener('click', () => { location.href = 'account-profile.html'; });
    else $('#change-avatar-btn').style.display = 'none';
    $('[data-modal-open="invite-modal"]').remove();
    const message = $('[data-modal-open="message-modal"]');
    message.removeAttribute('data-modal-open');
    message.addEventListener('click', () => { location.href = user ? 'messages.html' : 'login.html'; });
  }

  async function services() {
    const {services: catalogue,categories} = await api('catalogue');
    const pills = $('#service-pills');
    const grid = $('#services-grid');
    const options = [{category_id:'',category_name:'All services'},...categories];
    pills.innerHTML = options.map(category =>
      '<button type="button" class="category-pill" data-id="' + escape(category.category_id) + '">' +
      escape(category.category_name) + '</button>'
    ).join('');
    function render(category) {
      const items = catalogue.filter(service => !category || String(service.category_id) === category);
      for (const button of pills.children) {
        button.classList.toggle('active',button.dataset.id === category);
        button.setAttribute('aria-pressed',button.dataset.id === category);
      }
      setText('#services-count',items.length + ' curated services');
      grid.innerHTML = items.map((service,index) => `<article class="service-card">
        <div class="service-graphic theme-${['navy','cyan','blue'][index % 3]}">
          <div class="service-graphic-eyebrow">${escape(service.category_name)}</div>
          <h3>${escape(service.service_name)}</h3>
          <div class="service-flow-boxes"><div class="service-flow-step">Input</div>
            <div class="service-flow-step">Intelligence</div><div class="service-flow-step">Outcome</div></div>
        </div>
        <div class="service-card-body">
          <h4>${escape(service.service_name)}</h4><p>${escape(service.description)}</p>
          <div class="service-footer"><button type="button" class="btn btn-outline btn-sm"
            data-service="${escape(service.service_id)}">View service →</button></div>
        </div>
      </article>`).join('') || empty('No services in this category.');
    }
    pills.addEventListener('click', event => {
      const button = event.target.closest('[data-id]');
      if (button) render(button.dataset.id);
    });
    grid.addEventListener('click', event => {
      const button = event.target.closest('[data-service]');
      if (!button) return;
      const service = catalogue.find(item => String(item.service_id) === button.dataset.service);
      setText('#srv-modal-title',service.service_name);
      setText('#srv-modal-desc',service.description);
      const deliverables = $('#srv-modal-meta').previousElementSibling;
      if (deliverables) deliverables.remove();
      setText('#srv-modal-meta',service.category_name);
      $('#service-modal a').href = 'post-project.html?service=' + encodeURIComponent(service.service_id);
      $('#service-modal').classList.add('open');
    }, false);
    render('');
  }

  async function postProject() {
    if (!await requireAccount('client')) return;
    const {categories,skills,services} = await api('catalogue');
    const category = $('#pp-category');
    const skill = document.createElement('select');
    skill.className = 'form-control';
    skill.setAttribute('aria-label','Required skill');
    $('#skills-box').replaceChildren(skill);
    const service = document.createElement('select');
    service.className = 'form-control';
    service.setAttribute('aria-label','Requested service');
    const requirements = area('requirements','Requirements, one per line','');
    $('#file-dropzone').outerHTML = requirements;
    $('#pp-duration').closest('.form-group').replaceChildren(Object.assign(document.createElement('span'),
      {className:'form-label',textContent:'Requested service'}),service);
    const option = (value,label) => new Option(label,value);
    category.replaceChildren(option('','All AI categories'),...categories.map(c => option(c.category_id,c.category_name)));
    $('#pp-exp').replaceChildren(...['beginner','intermediate','advanced','expert'].map(level => option(level,level)));
    function options() {
      const inCategory = row => !category.value || String(row.category_id) === category.value;
      skill.replaceChildren(option('','Select a skill'),...skills.filter(inCategory).map(row => option(row.skill_id,row.skill_name)));
      service.replaceChildren(option('','Select a service'),...services.filter(inCategory).map(row => option(row.service_id,row.service_name)));
    }
    category.addEventListener('change',options);
    const requested = services.find(row => String(row.service_id) === params.get('service'));
    if (requested) category.value = requested.category_id;
    options();
    if (requested) service.value = requested.service_id;
    $('#pp-desc').required = true;
    const draft = $('#save-draft-btn');
    draft.type = 'submit';
    draft.setAttribute('form','post-project-form');
    bind('#post-project-form',async (fields,event) => {
      const result = await api('projects',{
        title:$('#pp-title').value, brief:$('#pp-desc').value, budget:$('#pp-budget').value,
        requirements:fields.requirements.split('\n').map(value => value.trim()).filter(Boolean),
        skill:skill.value, service:service.value, level:$('#pp-exp').value, draft:event.submitter === draft
      });
      location.href = route('project-details.html',result.project_id);
    });
  }



  async function project() {
    const projectId = params.get('id');
    if (!projectId) { location.replace('projects.html'); return; }
    const [p,user] = await Promise.all([api(route('project',projectId)),api('session')]);
    const category = splitValues(p.categories)[0] || 'All projects';
    setText('#pd-cat',category);
    $('#pd-cat').href = 'projects.html?category=' + encodeURIComponent(category);
    setText('#pd-title',p.title);
    setText('#pd-meta',p.client_name + ' · ' + dateLabel(p.posted_at));
    $('#pd-meta').nextElementSibling.textContent = p.status;
    setText('#pd-overview',p.brief);
    const requirements = $('main .cred-list');
    requirements.innerHTML = p.requirements.map(r => '<li>✓ ' + escape(r.description) + '</li>').join('') || '<li>No additional requirements listed.</li>';
    const expertise = requirements.nextElementSibling.nextElementSibling;
    expertise.remove();
    $('#pd-skills').innerHTML = tags(p.skills.map(skill => skill.skill_name));
    setText('#pd-exp',p.levels || 'Any level');
    $('#pd-duration').parentElement.hidden = true;
    setText('#pd-contract','Fixed price');
    setText('#pd-budget',money(p.budget));
    setText('#pd-proposals-count',p.proposal_count + ' proposals received');
    $('#pd-shortlist').remove();
    setText('#pd-client',p.client_name);
    while ($('#pd-client').nextElementSibling) $('#pd-client').nextElementSibling.remove();
    const bookmark = $('#pd-save-btn');
    function updateBookmark(saved) {
      bookmark.setAttribute('aria-pressed',saved);
      bookmark.textContent = saved ? '♥ Saved project' : '♡ Save project';
    }
    updateBookmark(AIHubUI.getSavedProjects().includes(projectId));
    bookmark.addEventListener('click', () => updateBookmark(AIHubUI.toggleSavedProject(projectId)));

    const submit = $('[data-modal-open="proposal-modal"]');
    if (user?.freelancer && ['open','active'].includes(p.status)) {
      bind('#proposal-submit-form',async () => {
        await api('proposals',{project:projectId,amount:$('#prop-bid-input').value,
          days:$('#prop-days-input').value,note:$('#prop-note-input').value});
        location.href = 'freelancer-proposals.html';
      });
    } else if (!user && ['open','active'].includes(p.status)) {
      submit.removeAttribute('data-modal-open');
      submit.textContent = 'Log in to submit a proposal';
      submit.addEventListener('click', () => { location.href = 'login.html'; });
    } else submit.remove();
    $('[data-modal-open="question-modal"]').remove();


    if (!user?.client) return;
    const proposals=await api(route('client/proposals',projectId));
    const own=(await api('client/projects')).some(x=>String(x.project_id)===projectId);
    if (!own) return;
    if (p.status==='draft') {
      $('main').insertAdjacentHTML('beforeend',form('publish-draft','','Submit draft for approval'));
      bind('#publish-draft',async()=>{await api('project/publish',{project:projectId});location.reload();});
    }
    $('main').insertAdjacentHTML('beforeend',card('Proposals',proposals.map(b=>
      '<article class="live-row"><strong>'+escape(b.freelancer_name)+'</strong> · '+money(b.bid_amount)+' · '+status(b.status)+
      '<p>'+escape(b.cover_letter)+'</p>'+(
        b.status==='submitted' && ['open','active'].includes(p.status) ?
        '<button class="btn btn-primary award-btn" data-id="'+escape(b.proposal_id)+'">Award proposal</button>':''
      )+'</article>').join('') || empty('No proposals yet.')));
    document.querySelectorAll('.award-btn').forEach(el=>el.addEventListener('click',async()=>{
      if (!confirm('Award this proposal and create an assignment?')) return;
      el.disabled=true;
      try {const a=await api('award',{proposal:el.dataset.id});location.href=route('payments.html',a.assignment_id);}
      catch(failure){error(failure);el.disabled=false;}
    }));
  }
  function assignmentList(items,account) {
    return items.map(a => {
      const href = route('payments.html',a.assignment_id);
      const canRate = String(a.client_id) === String(account.account_id) && a.status === 'completed' && Number(a.client_reviewed) === 0;
      return '<article class="live-row"><a href="' + href + '"><strong>' + escape(a.title) +
        '</strong></a> · ' + status(a.status) + ' <span>Balance ' + money(a.balance_lkr) + '</span>' +
        (canRate ? '<p><a class="btn btn-outline btn-sm" href="' + href +
          '#assignment-ratings">Rate ' + escape(a.freelancer_name) + '</a></p>' : '') + '</article>';
    }).join('') || empty('No assignments yet.');
  }
  async function dashboard(role) {
    const account = await requireAccount(role);
    if (!account) return;
    const items = await api('assignments');
    const client = role === 'client';
    if (client) {
      const projects = await api('client/projects');
      live().innerHTML = heading('Client dashboard','<a class="btn btn-primary" href="post-project.html">Post a project</a>') +
        card('Your projects',projects.map(p=>'<article class="live-row"><a href="'+route('project-details.html',p.project_id)+'"><strong>'+
          escape(p.title)+'</strong></a> · '+status(p.status)+' <span>Paid '+money(p.paid_lkr)+'</span></article>').join('') || empty('No projects yet.'))+
        card('Assignments',assignmentList(items,account));
    } else {
      await freelancerDashboard(account,items);
    }
    const info=await api('notice');
    if (info.notice) live().insertAdjacentHTML('afterbegin',card('Platform notice',escape(info.notice)));
    if (!client) {
      const [{skills,services},profile]=await Promise.all([api('catalogue'),api('freelancer/settings')]);
      const options=(name,records)=>'<label class="form-group"><span class="form-label">Add '+name+
        '</span><select class="form-control" name="'+name+'"><option value="">Select</option>'+
        records.map(row=>'<option value="'+escape(row[name+'_id'])+'">'+escape(row[name+'_name'])+'</option>').join('')+'</select></label>';
      live().insertAdjacentHTML('beforeend',card('Freelancer profile',form('profile-edit',
        input('headline','Professional headline')+
        input('rate','Hourly rate (LKR)','number','min="0" step="0.01" required')+
        options('skill',skills)+options('service',services),'Save profile')));
      const fields=$('#profile-edit').elements;
      fields.headline.value=profile.headline;
      fields.rate.value=profile.hourly_rate;
      bind('#profile-edit',async b=>{await api('freelancer/settings',b);window.AIHubUI.showToast('Profile saved.');});
    }
  }

  async function freelancerDashboard(account,items) {
    const [bids,payments] = await Promise.all([api('freelancer/proposals'),api('payments')]);
    const paid = payments.filter(row => row.status === 'paid');
    const active = items.filter(row => row.status === 'active').sort((a,b) => String(a.due_date).localeCompare(String(b.due_date)));
    setText('.workspace-header h1','Good morning, ' + account.display_name.split(/\s+/)[0]);
    const values = [money(paid.reduce((sum,row) => sum+Number(row.amount),0)),active.length,bids.length,
      items.filter(row => row.status === 'completed').length];
    document.querySelectorAll('.kpi-value').forEach((node,index) => { node.textContent = values[index]; });
    document.querySelectorAll('.kpi-delta').forEach(node => node.remove());
    setText('.kpi-card:last-child .kpi-label','Completed projects');
    const upcoming = $('.dashboard-split .panel-card:nth-child(2)');
    upcoming.innerHTML = '<div class="panel-head"><h2>Up next</h2></div>' + (active.length
      ? '<div><span class="badge badge-amber">Due ' + escape(dateLabel(active[0].due_date)) + '</span><h3>' +
        escape(active[0].title) + '</h3><div class="up-next-price">' + money(active[0].agreed_fee) +
        '</div><a class="btn btn-primary btn-block" href="' +
        route('payments.html',active[0].assignment_id) + '">Open workspace →</a></div>'
      : empty('No upcoming assignment deadlines.'));
    $('#fl-active-projects').innerHTML = active.map(row =>
      '<tr><td><a href="' + route('payments.html',row.assignment_id) + '">' + escape(row.title) +
      '</a></td><td>' + status(row.status) + '</td><td>' + money(row.balance_lkr) +
      '</td><td>' + escape(dateLabel(row.due_date)) + '</td></tr>'
    ).join('') || '<tr><td colspan="4">No active projects.</td></tr>';
    const header = $('#fl-active-projects').closest('table').querySelector('th:nth-child(3)');
    header.textContent = 'Balance';
    $('.activity-list').innerHTML = bids.slice(0,3).map(row =>
      '<div class="activity-item"><span class="activity-dot blue"></span><div><strong>' +
      escape(row.title) + '</strong><span>' + escape(row.status) + ' · ' +
      escape(dateLabel(row.submitted_at)) + '</span></div></div>'
    ).join('') || empty('No recent proposals.');
    setText('.dashboard-split .panel-head p','Confirmed payments in LKR');
    function chart() {
      const period = $('#earnings-range').value === '12m' ? 12 : 6;
      const months = Array.from({length:period},(_,index) => {
        const date = new Date();
        date.setDate(1);
        date.setMonth(date.getMonth() - period + index + 1);
        return date;
      });
      const labels = months.map(date => date.toLocaleString('en',{month:'short'}));
      const values = months.map(date => {
        const key = date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0');
        return paid.filter(row => String(row.paid_at).startsWith(key))
          .reduce((sum,row) => sum+Number(row.amount)/1000,0);
      });
      AIHubUI.renderAreaChart('earnings-chart',values,labels,'LKR ');
    }
    $('#earnings-range').addEventListener('change',chart);
    chart();
  }

  async function proposals() {
    if (!await requireAccount('freelancer')) return;
    const rows = await api('freelancer/proposals');
    const archived = row => ['withdrawn','rejected'].includes(row.status);
    const filters = {
      all:() => true, accepted:row => row.status === 'accepted',
      submitted:row => row.status === 'submitted', archived
    };
    const names = {all:'All proposals',accepted:'Accepted',submitted:'Submitted',archived:'Archived'};
    const tabs = [...document.querySelectorAll('#proposal-tabs button')];
    tabs.forEach((tab,index) => {
      const key = Object.keys(filters)[index];
      tab.dataset.filter = key;
      tab.textContent = names[key] + ' (' + rows.filter(filters[key]).length + ')';
    });
    const metrics = ['all','submitted','accepted','archived'];
    document.querySelectorAll('.kpi-card').forEach((node,index) => {
      node.querySelector('.kpi-label').textContent = names[metrics[index]];
      node.querySelector('.kpi-value').textContent = rows.filter(filters[metrics[index]]).length;
    });
    const search = $('#proposal-search');
    const tbody = $('#proposals-tbody');
    function render(key) {
      tabs.forEach(tab => tab.classList.toggle('active',tab.dataset.filter === key));
      const matches = rows.filter(row => filters[key](row) && row.title.toLowerCase().includes(search.value.trim().toLowerCase()));
      tbody.innerHTML = matches.map(row => `<tr><td><a href="${route('project-details.html',row.project_id)}">${escape(row.title)}</a></td>
        <td>${money(row.bid_amount)}</td><td>${escape(dateLabel(row.submitted_at))}</td>
        <td>${status(row.status)}</td><td><button class="btn btn-ghost btn-sm" type="button"
        data-proposal="${escape(row.proposal_id)}">View →</button></td></tr>`).join('') ||
        '<tr><td colspan="5">No matching proposals.</td></tr>';
    }
    tabs.forEach(tab => tab.addEventListener('click',() => render(tab.dataset.filter)));
    search.addEventListener('input',() => render(tabs.find(tab => tab.classList.contains('active')).dataset.filter));
    tbody.addEventListener('click',event => {
      const button = event.target.closest('[data-proposal]');
      if (!button) return;
      const row = rows.find(item => String(item.proposal_id) === button.dataset.proposal);
      setText('#vp-title',row.title);
      setText('#vp-meta',money(row.bid_amount) + ' · ' + row.status);
      setText('#vp-note',row.cover_letter);
      $('#view-proposal-modal').classList.add('open');
    });
    render('all');
  }

  function paymentLedger(ledger,items,user) {
    const total = state => ledger.filter(row => row.status === state)
      .reduce((sum,row) => sum+Number(row.amount),0);
    const values = [money(total('paid')),money(total('processing')),money(total('pending')),
      money(items.reduce((sum,row) => sum+Number(row.balance_lkr),0))];
    const names = ['Total settled','Processing','Pending payment','Outstanding balance'];
    document.querySelectorAll('.kpi-card').forEach((node,index) => {
      node.querySelector('.kpi-label').textContent = names[index];
      node.querySelector('.kpi-value').textContent = values[index];
      node.querySelector('.kpi-delta').remove();
    });
    setText('.workspace-header p','Track submitted payments, confirmed installments, and assignment balances.');
    $('#payments-tbody').innerHTML = ledger.map(row => `<tr><td>${escape(row.payment_id)}</td>
      <td>${escape(row.title)}</td><td>${escape(row.counterparty)}</td>
      <td>${escape(dateLabel(row.paid_at || row.created_at))}</td><td>${money(row.amount)}</td><td>${status(row.status)}</td>
      <td><a class="section-link" href="${route('payments.html',row.assignment_id)}#assignment-details">View →</a></td></tr>`).join('') ||
      '<tr><td colspan="7">No payments recorded.</td></tr>';
    const exportButton = $('.workspace-header button');
    exportButton.removeAttribute('onclick');
    exportButton.addEventListener('click',() => {
      const csvValue = value => {
        const text = String(value ?? '');
        const safe = /^[\s]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text) ? "'" + text : text;
        return '"' + safe.replaceAll('"','""') + '"';
      };
      const rows = [['Payment ID','Project','Counterparty','Date','Amount (LKR)','Status'],...ledger.map(row =>
        [row.payment_id,row.title,row.counterparty,dateLabel(row.paid_at || row.created_at),row.amount,row.status])];
      const file = new Blob([rows.map(row => row.map(csvValue).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = 'payments.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href),1000);
    });
    live().insertAdjacentHTML('beforeend',card('Your assignments',assignmentList(items,user)));
  }



  async function payments() {
    const user=await requireAccount();
    if (!user) return;
    const [items,ledger] = await Promise.all([api('assignments'),api('payments')]);
    const aId = params.get('id');
    paymentLedger(ledger,items,user);
    if (!aId) return;
    const {assignment:a,progress,payments,reviews,disputes}=await api(route('assignment',aId));
    const myAssignment=items.find(item=>String(item.assignment_id)===aId);
    const client=String(a.client_id)===String(user.account_id);
    const freelancer=String(a.freelancer_id)===String(user.account_id);
    const list=(items, map, none)=> items.map(x=>'<article class="live-row">'+map(x)+'</article>').join('') || empty(none);
    const fieldAmount=input('amount','Installment (LKR)','number','required min="0.01" step="0.01"');
    const receiptField=input('receipt','Payment receipt (PDF, JPG or PNG, up to 2 MB)','file',
      'required accept="application/pdf,image/jpeg,image/png"');
    live().insertAdjacentHTML('beforeend',
      '<div id="assignment-details"></div>'+card(escape(myAssignment?.title || 'Assignment '+aId),status(a.status)+' <strong>Balance '+money(myAssignment?.balance_lkr)+'</strong>'+
        (client && a.status==='active'?form('complete-form','','Mark completed'):''))+
      card('Progress',list(progress,x=>'<strong>'+escape(x.milestone)+'</strong><p>'+escape(x.note)+'</p>','No progress updates.')+
        (freelancer && a.status==='active'?form('progress-form',input('milestone','Milestone')+area('note','Notes',''),'Record progress'):''))+
      card('Payment history',list(payments,x=>money(x.amount)+' · '+status(x.status)+
        (freelancer && x.receipt_name?' <a href="'+apiUrl(route('assignment/receipt',x.payment_id))+'">Download receipt</a>':'')+
        (freelancer && x.status==='processing'?form('confirm-payment-'+x.payment_id,'','Confirm payment'):''),'No payments recorded.')+
        (client && ['active','completed'].includes(a.status) && Number(myAssignment?.balance_lkr)>0 ?
          form('payment-form',fieldAmount+receiptField,'Submit payment for confirmation'):''))+
      '<div id="assignment-ratings"></div>'+card(client?'Rate your freelancer':'Reviews',
        (client && myAssignment?.freelancer_name ? '<a class="section-link" href="' +
          route('freelancer-profile.html',a.freelancer_id) + '">' + escape(myAssignment.freelancer_name) + '</a>' : '')+
        list(reviews,x=>escape(x.author_role)+' · '+escape(x.rating)+'/5<p>'+escape(x.comment)+'</p>','No reviews yet.')+
        (a.status==='completed' && !reviews.some(r=>r.author_role===(client?'client':'freelancer')) ?
          (client ? '<p>Your rating will appear on the freelancer’s public profile.</p>' : '')+
          form('review-form',input('rating','Rating (1–5)','number','required min="1" max="5" step="1"')+
            area('comment','Assignment feedback (optional)','maxlength="2000"'),client?'Submit rating':'Submit review'):''))+
      card('Disputes',list(disputes,x=>escape(x.reason)+' · '+status(x.status)+'<p>'+escape(x.resolution || x.description)+'</p>','No disputes.')+
        form('dispute-form',input('reason','Reason')+area('description','Description'),'Open dispute')));
    if (location.hash === '#assignment-details') $('#assignment-details').scrollIntoView();
    if (location.hash === '#assignment-ratings') $('#assignment-ratings').scrollIntoView();
    for (const payment of payments) bind('#confirm-payment-'+payment.payment_id,async()=>{
      if (!confirm('Confirm that you received this payment?')) return;
      await api('assignment/confirm-payment',{assignment:aId,payment:payment.payment_id});
      location.reload();
    });
    bind('#payment-form',async b=>{
      const file=b.receipt;
      if (!file.size || file.size>2097152) throw new Error('Choose a receipt up to 2 MB.');
      const data=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=()=>reject(new Error('Could not read the receipt.'));
        reader.readAsDataURL(file);
      });
      await api('assignment/payment',{assignment:aId,amount:b.amount,receiptName:file.name,receipt:data.split(',')[1]});
      location.reload();
    });
    for (const action of ['complete','progress','review','dispute']) bind('#'+action+'-form', async b=>{
      await api('assignment/'+action,{...b,assignment:aId,role:client?'client':'freelancer'});
      if (client && (action === 'complete' || action === 'review')) {
        history.replaceState(null,'','#assignment-ratings');
      }
      location.reload();
    });
  }
  function table(labels, rows) {
    return '<div class="table-wrap"><table class="data-table"><thead><tr>'+labels.map(x=>'<th>'+escape(x)+'</th>').join('')+
      '</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+escape(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  async function reports() {
    const user=await requireAccount();
    if (!user) return;
    if (!user.admin && !user.manager) {live().innerHTML=heading('Reports')+empty('An admin or manager account is required.'); return;}
    const today=new Date().toISOString().slice(0,10);
    live().innerHTML=heading(user.admin?'Administration':'Manager dashboard')+card('Activity and revenue reports',form('report-form',
      input('start','Start date','date','value="'+today.slice(0,4)+'-01-01" required')+input('end','End date','date','value="'+today+'" required'),'Generate report')+
      '<div id="report-output" aria-live="polite"></div>')+
      (user.admin?card('Add AI category',form('category-form',input('name','Category name'),'Add category')):'')+
      '<div id="admin-tools"></div><div id="report-details"></div>';
    async function load(b) {
      const query = new URLSearchParams(b);
      const r=await api('reports?'+query);
      $('#report-output').innerHTML=r.revenue.length?table(['Month','Installments','Revenue'],r.revenue.map(x=>[x.revenue_month,x.paid_installments,money(x.revenue_lkr)])):
        empty('No settled revenue in this period.');
      $('#report-output').insertAdjacentHTML('afterbegin','<p><a class="btn btn-outline btn-sm" href="'+
        escape(apiUrl('reports/download?'+query))+'">Download report (CSV)</a></p>');
      $('#report-details').innerHTML=card('Monthly project activity in selected period',table(['Month','Published projects'],r.trends.map(x=>[x.month,x.projects])))+
        card('Clients',table(['Client','Total projects'],r.clients.map(x=>[x.display_name,x.projects])))+
        card('Services',table(['Service','Projects requesting service'],r.services.map(x=>[x.service_name,x.projects])))+
        card('Proposals',table(['Project','Freelancer','Bid','Status'],r.proposals.map(x=>[x.title,x.display_name,money(x.bid_amount),x.status])))+
        card('Project payment summary',table(['Project','Assignments','Paid','Balance'],
        r.projects.map(p=>[p.title,p.assignment_count,money(p.paid_lkr),money(p.balance_lkr)])))+
        card('Freelancer delivery summary',table(['Freelancer','Assignments','Completed','Client rating'],
          r.freelancers.map(f=>[f.display_name,f.assignment_count,f.completed_count,f.average_client_rating ?? 'Unrated'])))+
        (user.admin?card('Disputes',r.disputes.map(d=>'<article class="live-row"><strong>'+escape(d.reason)+'</strong> · '+status(d.status)+
          '<p>'+escape(d.resolution || d.description)+'</p>'+
          (d.status==='open' || (d.status==='investigating' && String(d.handled_by)===String(user.account_id)) ?
            form('dispute-'+escape(d.dispute_id),d.status==='open'?'':area('resolution','Resolution'),
              d.status==='open'?'Assign to me':'Resolve dispute'):'')+'</article>').join('') || empty('No disputes.')):'');
      r.disputes.forEach(d=>bind('#dispute-'+d.dispute_id,async values=>{
        await api('reports/dispute',{...values,dispute:d.dispute_id});await load(b);
      }));
    }
    bind('#report-form',load);
    async function tools(openCatalogue=false) {
      const [data,catalogue]=await Promise.all([api('admin/overview'),api('catalogue')]);
      const select=(name,label,options,selected)=>'<label class="form-group"><span class="form-label">'+label+'</span><select class="form-control" name="'+name+'" required>'+options.map(([v,t])=>'<option value="'+escape(v)+'"'+(String(v)===String(selected)?' selected':'')+'>'+escape(t)+'</option>').join('')+'</select></label>';
      const categoryOptions=catalogue.categories.map(c=>[c.category_id,c.category_name]);
      const categories=select('category','Category',categoryOptions);
      const actions=[];
      function action(key,fields,label,route,values={}) {
        actions.push([key,route,values]);
        return form(key,fields,label);
      }
      const group=(label,content,open=false)=>'<details class="panel-card live-panel"'+(open?' open':'')+'><summary><strong>'+label+'</strong></summary>'+content+'</details>';
      function catalogueItems(kind,items) {
        return items.map(item=>{
          const id=item[kind+'_id'];
          const name=item[kind+'_name'];
          const values={kind,item:id};
          const fields=input('name','Name','text','required maxlength="'+(kind==='skill'?120:100)+'" value="'+escape(name)+'"')+
            select('category','Category',categoryOptions,item.category_id)+
            (kind==='service'?'<label class="form-group"><span class="form-label">Description</span><textarea class="form-control" name="description" required maxlength="2000">'+escape(item.description)+'</textarea></label>':'');
          return '<details class="live-row"><summary>'+escape(name)+'</summary>'+
            action('edit-'+kind+'-'+id,fields,'Save '+kind,'catalogue/edit',values)+
            action('delete-'+kind+'-'+id,'','Delete '+kind,'catalogue/delete',values)+'</details>';
        }).join('') || empty('No '+kind+'s yet.');
      }
      $('#admin-tools').innerHTML=card('Projects awaiting approval',data.queue.map(p=>'<article class="live-row"><strong>'+escape(p.title)+'</strong> · '+money(p.budget)+'<p>'+escape(p.brief)+'</p>'+
        action('approve-'+p.project_id,'','Approve and publish','approve',{project:p.project_id})+'</article>').join('') || empty('No projects awaiting approval.'))+
        group('Marketplace accounts',data.accounts.map(a=>{const active=a.account_status==='active';return '<article class="live-row"><strong>'+escape(a.display_name)+'</strong> · '+escape(a.role)+' · '+status(a.account_status)+action('account-'+a.account_id,'',active?'Suspend':'Reactivate','account',{account:a.account_id,status:active?'suspended':'active'})+'</article>';}).join(''))+
        group('Skills and services',action('edit-category',categories+input('name','New category name'),'Rename category','catalogue',{kind:'category'})+
          action('add-skill',categories+input('name','Skill name'),'Add skill','catalogue',{kind:'skill'})+
          action('add-service',categories+input('name','Service name')+area('description','Service description'),'Add service','catalogue',{kind:'service'})+
          '<h3>Existing skills</h3>'+catalogueItems('skill',catalogue.skills)+
          '<h3>Existing services</h3>'+catalogueItems('service',catalogue.services),openCatalogue)+
        group('Payment ledger',data.payments.map(p=>'<article class="live-row">Payment '+escape(p.payment_id)+' · Assignment '+escape(p.assignment_id)+' · '+money(p.amount)+' · '+status(p.status)+
          (p.status==='paid'?action('refund-'+p.payment_id,'','Record refund','refund',{payment:p.payment_id}):'')+'</article>').join('') || empty('No payments.'))+
        group('Platform information',action('platform-info',area('notice','Dashboard notice','maxlength="500"'),'Save notice','notice'));
      $('#platform-info').elements.notice.value=data.notice;
      for (const [key,route,values] of actions) bind('#'+key,async fields=>{
        if ((route==='refund' || values.status==='suspended') && !confirm('Confirm this change?')) return;
        if (route==='catalogue/delete' && !confirm('Delete this '+values.kind+'?')) return;
        await api('admin/'+route,{...fields,...values});
        await tools(route.startsWith('catalogue')); await load(Object.fromEntries(new FormData($('#report-form'))));
        window.AIHubUI.showToast('Saved.');
      });
    }
    if (user.admin) await tools();
    bind('#category-form',async b=>{await api('reports/category',b);$('#category-form').reset();await tools();window.AIHubUI.showToast('Category saved.');});
    await load(Object.fromEntries(new FormData($('#report-form'))));
  }

  async function home() {
    const [projects,people] = await Promise.all([api('projects'),api('talent')]);
    const feature = $('.hero-brief-box');
    if (projects.length) {
      feature.href = route('project-details.html',projects[0].project_id);
      feature.querySelector('strong').textContent = projects[0].title;
      feature.querySelector('span').textContent = money(projects[0].budget);
    }
    const peopleById = new Map(people.map(person => [String(person.account_id), person]));
    const featured = ['96', '97', '98', '110'].map(id => peopleById.get(id)).filter(Boolean);
    const rating = person => person.average_client_rating == null
      ? 'No ratings yet' : '★ ' + Number(person.average_client_rating).toFixed(1);
    setText('.hero-match-label',featured.length === 1 ? 'Featured specialist' : 'Featured specialists');
    document.querySelectorAll('.hero-mini-card').forEach((node,index) => {
      const person = featured[index];
      node.hidden = !person;
      if (!person) return;
      node.href = route('freelancer-profile.html',person.account_id);
      const avatar = node.querySelector('img');
      avatar.removeAttribute('data-avatar');
      avatar.src = profileImage(person);
      avatar.alt = '';
      node.querySelector('strong').textContent = person.display_name;
      node.querySelector('.role').textContent = person.headline;
      node.querySelector('.meta').textContent = rating(person);
    });
    document.querySelectorAll('.specialist-card').forEach((node,index) => {
      const person = featured[index];
      node.hidden = !person;
      if (!person) return;
      node.href = route('freelancer-profile.html',person.account_id);
      const avatar = node.querySelector('img');
      avatar.removeAttribute('data-avatar');
      avatar.src = profileImage(person);
      avatar.alt = '';
      node.querySelector('h3').textContent = person.display_name;
      node.querySelector('.specialist-rating').textContent = rating(person);
      node.querySelector('.specialist-role').textContent = person.headline;
      node.querySelector('.specialist-skills').textContent = person.skills || '';
      node.querySelector('.specialist-bottom .badge').textContent = splitValues(person.categories)[0] || 'Specialist';
      node.querySelector('.price-rate').textContent = money(person.hourly_rate) + '/hr';
    });
    document.querySelectorAll('.project-home-card').forEach((node,index) => {
      const project = projects[index];
      if (!project) { node.hidden = true; return; }
      node.href = route('project-details.html',project.project_id);
      node.querySelector('.badge').textContent = splitValues(project.categories)[0] || project.status;
      node.querySelector('h3').textContent = project.title;
      node.querySelector('p').textContent = project.brief;
      node.querySelector('strong').textContent = money(project.budget);
    });
  }

  const actions={
    '':home,'index.html':home,
    'account-profile.html':accountProfile,'messages.html':()=>requireAccount(),
    'login.html':login,'signup.html':signup,'projects.html':projects,'talent.html':talent,
    'services.html':services,'freelancer-profile.html':profile,'project-details.html':project,
    'post-project.html':postProject,'client-dashboard.html':()=>dashboard('client'),
    'freelancer-dashboard.html':()=>dashboard('freelancer'),'freelancer-proposals.html':proposals,
    'payments.html':payments,'admin-reports.html':reports
  };
  document.addEventListener('DOMContentLoaded',()=>{
    if (location.protocol==='file:') {
      error(new Error('Run Start-Local.ps1 and open http://127.0.0.1:8081 to use MySQL.'));
      return;
    }
    if ($('.navbar')) api('session').then(user=>{
      if (!user) return;
      const home=workspace(user);
      const navActions = $('.nav-actions');
      if (navActions) addLogout(navActions);
      for (const link of document.querySelectorAll('a[href]')) {
        const href=link.getAttribute('href');
        if (['login.html','freelancer-dashboard.html','client-dashboard.html','admin-reports.html'].includes(href)) {
          if (href==='login.html' || href===home) {
            link.href=home;
            link.textContent='My dashboard';
          } else link.remove();
        } else if (href==='signup.html' && link.closest('.nav-actions')) link.remove();
      }
    }).catch(error);
    Promise.resolve().then(()=>actions[page]?.()).catch(failure=>{
      if (failure.status===401) {location.replace('login.html');return;}
      if (page === 'projects.html' || page === 'talent.html' || page === 'services.html') {
        const count = $('#projects-count, #talent-count, #services-count');
        if (count) count.textContent = 'Unavailable';
        const showing = $('#showing-label, #talent-showing');
        if (showing) showing.parentElement.hidden = true;
      }
      if (live()) live().prepend(Object.assign(document.createElement('p'),{className:'live-error',textContent:failure.message}));
      error(failure);
    });
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
  });
})();
