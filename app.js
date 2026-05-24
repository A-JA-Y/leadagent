/* =========================================================
   LEADAGENT — interactions
   ========================================================= */
(function(){
  'use strict';

  /* ---- footer year ---- */
  document.querySelectorAll('[data-year]').forEach(function(el){ el.textContent = new Date().getFullYear(); });

  /* ---- sticky header shadow ---- */
  var header = document.querySelector('header.nav');
  if(header){
    var onScroll = function(){ header.classList.toggle('scrolled', window.scrollY > 8); };
    onScroll(); window.addEventListener('scroll', onScroll, {passive:true});
  }

  /* ---- mobile menu ---- */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.querySelector('.mobile-menu');
  if(toggle && menu){
    toggle.addEventListener('click', function(){
      var open = menu.classList.toggle('open');
      toggle.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    menu.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        menu.classList.remove('open'); toggle.classList.remove('open'); document.body.style.overflow='';
      });
    });
  }

  /* ---- scroll reveal ---- */
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });

  /* ====================================================
     MODAL + FORM ("We'll inform you")
     Shared by: Request a Demo, all pricing buttons.
     The contact section uses the same form layout/handler.
     ==================================================== */
  var overlay = document.getElementById('lead-modal');

  function openModal(opts){
    if(!overlay) return;
    opts = opts || {};
    overlay.querySelector('[data-modal-title]').textContent = opts.title || 'Request a demo';
    overlay.querySelector('[data-modal-sub]').textContent  = opts.sub   || "Tell us about your team and we'll be in touch.";
    var ctx = overlay.querySelector('[name="context"]');
    if(ctx) ctx.value = opts.context || 'Request a demo';
    // reset to form view
    var form = overlay.querySelector('form');
    var success = overlay.querySelector('.form-success');
    if(form){ form.reset(); form.style.display=''; }
    if(success) success.classList.remove('show');
    overlay.classList.add('open');
    document.body.style.overflow='hidden';
    var first = overlay.querySelector('input,textarea');
    if(first) setTimeout(function(){ first.focus(); }, 320);
  }
  function closeModal(){
    if(!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow='';
  }
  window.LEADAGENT_openModal = openModal;

  if(overlay){
    overlay.addEventListener('click', function(e){ if(e.target === overlay) closeModal(); });
    overlay.querySelector('.modal-close').addEventListener('click', closeModal);
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeModal(); });
  }

  /* buttons that open the shared form */
  document.querySelectorAll('[data-open-modal]').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      openModal({
        title:   btn.getAttribute('data-title')   || 'Request a demo',
        sub:     btn.getAttribute('data-sub')      || "Tell us about your team and we'll be in touch.",
        context: btn.getAttribute('data-context')  || 'Request a demo'
      });
    });
  });

  /* generic submit handler -> "We'll inform you" */
  function handleSubmit(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      // basic native validation already enforced by required attrs
      var success = form.parentElement.querySelector('.form-success');
      form.style.display='none';
      if(success) success.classList.add('show');
    });
  }
  document.querySelectorAll('form[data-lead-form]').forEach(handleSubmit);

  /* ====================================================
     FUNCTIONAL DEMO — leadagent agent simulator
     (runs fully client-side, generates realistic leads)
     ==================================================== */
  var demoForm   = document.getElementById('demo-form');
  if(demoForm){
    var demoInput  = document.getElementById('demo-input');
    var demoOutput = document.getElementById('demo-output');
    var demoBtn    = document.getElementById('demo-run');

    document.querySelectorAll('[data-chip]').forEach(function(c){
      c.addEventListener('click', function(){ demoInput.value = c.getAttribute('data-chip'); demoInput.focus(); });
    });

    var COMPANIES = [
      ['Northwind Labs','SaaS · Bengaluru','120 employees'],
      ['Vantage Retail Co','E-commerce · Mumbai','340 employees'],
      ['Quill Health','HealthTech · Pune','85 employees'],
      ['Meridian Logistics','Supply Chain · Chennai','610 employees'],
      ['Brightfold Studios','Design Agency · Hyderabad','42 employees'],
      ['Cedar Financial','FinTech · Gurugram','210 employees'],
      ['Loop Mobility','Mobility · Delhi','155 employees'],
      ['Aster Cloud','Infrastructure · Bengaluru','280 employees'],
      ['Pebble Foods','D2C · Pune','67 employees'],
      ['Helios Energy','CleanTech · Ahmedabad','190 employees']
    ];
    var CONTACTS = [
      ['Aarav Mehta','VP of Sales'],['Sneha Iyer','Head of Growth'],['Rohan Verma','Director of Revenue'],
      ['Priya Nair','Chief Revenue Officer'],['Karan Shah','VP Marketing'],['Ananya Rao','Founder & CEO'],
      ['Vikram Desai','Head of Demand Gen'],['Diya Kapoor','Sales Operations Lead']
    ];
    var HOOKS = [
      'Saw your team is scaling outbound — leadagent could cut prospecting time by ~60%.',
      'Noticed you recently raised a round; thought our pipeline-on-autopilot approach might help you hit hiring-plan targets.',
      'Your competitors are booking 2x more meetings with AI SDRs — happy to show how the same applies to your motion.',
      'Spotted that your reps spend hours on list-building. We automate that end-to-end.',
      'Congrats on the new product launch — leadagent can warm up a target account list before your reps even log in.'
    ];

    function rng(seed){ var s = seed % 2147483647; if(s<=0) s+=2147483646; return function(){ s = s*16807 % 2147483647; return (s-1)/2147483646; }; }
    function hash(str){ var h=0; for(var i=0;i<str.length;i++){ h=(h<<5)-h+str.charCodeAt(i); h|=0; } return Math.abs(h); }
    function pick(arr,r){ return arr[Math.floor(r()*arr.length)]; }

    var LOG_STEPS = [
      ['Parsing ideal customer profile', false],
      ['Searching 40M+ company & contact records', false],
      ['Enriching firmographics & intent signals', false],
      ['Scoring fit and ranking matches', false],
      ['Drafting personalized first-touch outreach', true]
    ];

    function runDemo(query){
      demoBtn.disabled = true; demoBtn.textContent = 'Running agent…';
      demoOutput.innerHTML = '<div class="demo-log" id="dlog"></div>';
      var log = document.getElementById('dlog');
      var r = rng(hash(query) + 7);

      var i = 0;
      (function next(){
        if(i < LOG_STEPS.length){
          var line = document.createElement('div');
          line.className = 'line' + (LOG_STEPS[i][1] ? ' ok' : '');
          var ok = LOG_STEPS[i][1];
          line.innerHTML = '<span class="t">'+(ok?'✓':'›')+'</span><span>'+LOG_STEPS[i][0]+'</span>';
          line.style.animationDelay = '0s';
          log.appendChild(line);
          i++;
          setTimeout(next, 520);
        } else {
          renderLeads(r, query);
        }
      })();
    }

    function renderLeads(r, query){
      var n = 4;
      var used = {};
      var html = '<div class="lead-grid">';
      for(var k=0;k<n;k++){
        var ci; do { ci = Math.floor(r()*COMPANIES.length); } while(used[ci]); used[ci]=1;
        var co = COMPANIES[ci];
        var ct = pick(CONTACTS, r);
        var hook = pick(HOOKS, r);
        var score = 74 + Math.floor(r()*24); // 74-97
        var cls = score >= 88 ? 'score-hi' : 'score-mid';
        html += '<div class="lead-card" style="animation-delay:'+(k*0.09)+'s">'+
          '<div class="lc-top"><div><div class="company">'+co[0]+'</div>'+
          '<div class="meta">'+co[1]+' · '+co[2]+'</div></div>'+
          '<div class="score-pill '+cls+'">'+score+'% fit</div></div>'+
          '<div class="contact"><b>'+ct[0]+'</b> · '+ct[1]+'</div>'+
          '<div class="draft">“'+hook+'”</div>'+
        '</div>';
      }
      html += '</div>';
      html += '<p class="demo-disclaimer">Interactive demo — sample leads are generated locally for illustration. '+
              'The live product connects to real data sources. <button class="link-inline" data-open-modal '+
              'data-context="Demo CTA" data-title="See leadagent on your data" '+
              'data-sub="We\'ll set up a tailored walkthrough." '+
              'style="color:var(--accent);font-weight:600;cursor:pointer;text-decoration:underline;background:none;border:none;font-family:inherit;font-size:inherit">Run it on your market →</button></p>';

      demoOutput.querySelector('#dlog').insertAdjacentHTML('afterend', html);
      // wire the freshly-added inline CTA
      var inline = demoOutput.querySelector('[data-open-modal]');
      if(inline) inline.addEventListener('click', function(e){
        e.preventDefault();
        window.LEADAGENT_openModal({title:inline.getAttribute('data-title'),sub:inline.getAttribute('data-sub'),context:'Demo CTA'});
      });
      demoBtn.disabled = false; demoBtn.textContent = 'Run the agent';
    }

    demoForm.addEventListener('submit', function(e){
      e.preventDefault();
      var q = (demoInput.value || '').trim();
      if(!q){ q = 'SaaS companies in India with 50–300 employees'; demoInput.value = q; }
      runDemo(q);
    });
  }
})();
