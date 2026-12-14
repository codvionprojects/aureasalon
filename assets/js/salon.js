(() => {
    'use strict';

    const demo = !salon.email || salon.email.endsWith('.example');
    const options = [...menu.flatMap(group => group.items),consultation];
    const looks = [
      ['balayage','A soft shadow at the roots gives way to ribbons of honey blonde. Soft brushed waves bring out the contrast between shades.'],
      ['cut','A clean line at the jaw gives this bob its shape. A deep side part and a round brush bring a little lift to the roots.'],
      ['updo','A precise side part gathers into a low, sculpted bun. The clean sweep behind the ear leaves room for a statement earring.'],
      ['curl','Rounded layers keep the crown full and give individual curls room to spring up. A diffuser on low heat sets the shape.']
    ];
    const slides = [
      ['The art of','beautiful hair.',''],
      ['A shade of','your own.','colour'],
      ['Modern','bridal hair.','bridal']
    ];

    const $ = (s, parent=document) => parent.querySelector(s);
    const $$ = (s, parent=document) => Array.from(parent.querySelectorAll(s));
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const compact = matchMedia('(max-width: 920px)');
    const mast = $('.mast'), toggle = $('.menu-toggle'), hero = $('.hero');
    const booking = $('#booking'), gallery = $('#look-dialog');
    const form = $('#request'), choose = $('#service-choice'), day = $('#date'), time = $('#time');
    const review = $('#review'), heading = $('#booking-title');
    const service = id => options.find(row => row[0]===id);
    const price = row => row[2] ? 'From ' + salon.currency + ' ' + row[2].toLocaleString('en-US') : 'Complimentary';
    const estimate = row => price(row) + ' · ' + row[3] + ' min';
    const two = n => String(n).padStart(2,'0');
    const canAnimate = () => !motion.matches && !!window.gsap;
    let lenis, tick, effects;
    let selectedLook = '';

    // Contact details and local opening hours
    const week=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const weekdayName=week[salon.closedDay];
    const firstDay=week[(salon.closedDay+1)%7], lastDay=week[(salon.closedDay+6)%7];
    const shortHour=h=>(h%12||12)+(h<12?' am':' pm');
    const openHours=shortHour(salon.firstHour)+' to '+shortHour(salon.closingHour);
    $('#days-open').textContent=firstDay+' to '+lastDay;
    $('#hours-open').textContent=openHours;
    $('#day-off').textContent='Closed on '+weekdayName+'s';
    $('#city').textContent=salon.city;
    $('#currency').textContent=salon.currency;
    $('#year').textContent = new Date().getFullYear();
    $('#address').replaceChildren();
    salon.address.forEach((line,i) => {
      if(i) $('#address').append(document.createElement('br'));
      $('#address').append(line);
    });
    $('.email-link').textContent = salon.email;
    $('.email-link').hidden = !salon.email;
    if(!demo) $('.email-link').href = 'mailto:' + salon.email;

    // Booking options correspond to the crawlable service list in the HTML.
    function addChoice(row, parent) {
      parent.append(new Option(row[1],row[0]));
    }
    choose.append(new Option('Select a service',''));
    menu.forEach(({group,items}) => {
      const groupOptions = document.createElement('optgroup');
      groupOptions.label=group;
      items.forEach(row => addChoice(row,groupOptions));
      choose.append(groupOptions);
    });
    addChoice(consultation,choose);

    function refresh() {
      lenis?.resize();
      if (window.ScrollTrigger && effects) ScrollTrigger.refresh();
      syncHeader();
    }

    // Navigation and scrolling
    const links = $$('.navlinks a');
    const stops = links.map(link => $(link.hash));
    let currentSection = -1;
    function syncHeader() {
      mast.classList.toggle('solid',window.scrollY>42);
      let active=0;
      stops.forEach((stop,i) => { if (stop.getBoundingClientRect().top <= innerHeight*.34) active=i; });
      if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight-2) active=stops.length-1;
      if (active===currentSection) return;
      links.forEach((link,i) => {
        if (i===active) link.setAttribute('aria-current','page');
        else link.removeAttribute('aria-current');
      });
      currentSection=active;
    }
    function lockPage() {
      const locked = !!$('dialog[open]') || mast.classList.contains('open');
      document.documentElement.classList.toggle('locked',locked);
      if(locked) lenis?.stop(); else lenis?.start();
    }
    function setMenu(open) {
      if (mast.classList.contains('open')===open) return;
      mast.classList.toggle('open',open);
      $('#navigation').toggleAttribute('data-lenis-prevent',open);
      toggle.setAttribute('aria-expanded',String(open));
      toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
      $('main').inert = $('footer').inert = open;
      lockPage();
      if (open && canAnimate()) {
        gsap.fromTo(links,{y:-7,opacity:0},{y:0,opacity:1,duration:.32,stagger:.05,overwrite:true,clearProps:'opacity,transform'});
      }
    }
    toggle.addEventListener('click',() => {
      const open = !mast.classList.contains('open');
      setMenu(open);
      if (open) links[0].focus({preventScroll:true});
    });
    $('.menu-shade').addEventListener('click',() => setMenu(false));
    compact.addEventListener('change',() => setMenu(false));
    window.addEventListener('scroll',syncHeader,{passive:true});
    window.addEventListener('resize',syncHeader,{passive:true});
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape' && mast.classList.contains('open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener('click',e=>{
      const link=e.target.closest('a[href^="#"]');
      if(!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const section=$(link.hash);
      if(!section) return;
      e.preventDefault();
      setMenu(false);
      const headerHeight=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||80;
      // Numeric targets avoid counting CSS scroll padding twice.
      const target=Math.max(0,Math.round(section.getBoundingClientRect().top+scrollY-headerHeight));
      if(lenis) lenis.scrollTo(target,{duration:1.15});
      else window.scrollTo({top:target,behavior:'instant'});
      section.setAttribute('tabindex','-1');
      section.focus({preventScroll:true});
      section.addEventListener('blur',()=>section.removeAttribute('tabindex'),{once:true});
      try { history.replaceState(null,'',link.hash); } catch {}
    });

    // Cover carousel
    const pictures = $$('.hero-image'), lines = $$('h1 .line');
    let slide=0;
    function changeSlide(step) {
      slide=(slide+step+slides.length)%slides.length;
      const [first,second,bookingId]=slides[slide];
      lines[0].textContent=first;
      lines[1].textContent=second;
      $('.hero-buttons [data-book]').dataset.book=bookingId;
      $('#slide-number').textContent=two(slide+1);
      $('.track span').style.transform='scaleX('+((slide+1)/slides.length)+')';
      pictures.forEach((pic,i)=>{
        pic.setAttribute('aria-hidden',String(i!==slide));
        if(!canAnimate()) { pic.style.opacity=i===slide?1:0; return; }
        gsap.killTweensOf(pic);
        if(i===slide) {
          gsap.fromTo(pic,{scale:1.045},{scale:1,duration:1.65,ease:'power3.out'});
          gsap.to(pic,{opacity:1,duration:.7,ease:'power1.inOut'});
        } else gsap.to(pic,{opacity:0,duration:.72,ease:'power1.inOut'});
      });
      if(canAnimate()) gsap.fromTo(lines,{y:16,opacity:0},{y:0,opacity:1,duration:.7,stagger:.065,ease:'power3.out',overwrite:true});
    }
    function connectCarousel(root, move) {
      $('.prev',root).addEventListener('click',()=>move(-1));
      $('.next',root).addEventListener('click',()=>move(1));
      root.addEventListener('keydown',e=>{
        if(e.key==='ArrowLeft' || e.key==='ArrowRight') {
          e.preventDefault();
          move(e.key==='ArrowRight'?1:-1);
        }
      });
      let origin=null;
      root.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null;},{passive:true});
      root.addEventListener('touchend',e=>{
        if(!origin) return;
        const dx=e.changedTouches[0].clientX-origin.clientX, dy=e.changedTouches[0].clientY-origin.clientY;
        if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.6) move(dx<0?1:-1);
        origin=null;
      },{passive:true});
    }
    connectCarousel(hero,changeSlide);

    // Dialog focus and lightbox
    function showDialog(dialog) {
      setMenu(false);
      dialog.showModal();
      dialog.scrollTop=0;
      lockPage();
      if(canAnimate()) gsap.fromTo(dialog,{y:17,opacity:0},{y:0,opacity:1,duration:.38,ease:'power3.out',overwrite:true,clearProps:'transform,opacity'});
    }
    $$('dialog').forEach(dialog=>{
      $('.close-dialog',dialog).addEventListener('click',()=>dialog.close());
      dialog.addEventListener('close',lockPage);
      dialog.addEventListener('click',e=>{
        if(e.target!==dialog) return;
        const b=dialog.getBoundingClientRect();
        if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dialog.close();
      });
    });
    const tiles=$$('.look');
    let look=0;
    function displayLook(index) {
      look=(index+tiles.length)%tiles.length;
      const tile=tiles[look],photo=$('img',tile),large=$('#look-image');
      large.src=photo.src;
      large.alt=photo.alt;
      $('#look-name').textContent=$('.look-title',tile).textContent;
      $('#look-description').textContent=looks[look][1];
      $('#look-price').textContent=estimate(service(looks[look][0]));
      $('#book-look').dataset.book=looks[look][0];
      $('#look-counter').textContent=two(look+1)+' / '+two(tiles.length);
      if(gallery.open && canAnimate()) gsap.fromTo(large,{opacity:.4},{opacity:1,duration:.38,overwrite:true});
    }
    tiles.forEach((tile,i)=>tile.addEventListener('click',()=>{displayLook(i);showDialog(gallery);}));
    connectCarousel(gallery,step=>displayLook(look+step));

    // Appointment requests. All fields stay in this tab until the visitor
    // explicitly copies the prepared text or opens their email application.
    const clock = new Intl.DateTimeFormat('en-GB',{
      timeZone:salon.zone,year:'numeric',month:'2-digit',day:'2-digit',
      hour:'2-digit',minute:'2-digit',hourCycle:'h23'
    });
    function localNow() {
      const parts=Object.fromEntries(clock.formatToParts(new Date()).map(p=>[p.type,p.value]));
      return {date:[parts.year,parts.month,parts.day].join('-'), minutes:Number(parts.hour)*60+Number(parts.minute)};
    }
    function timesForDay() {
      const row=service(choose.value), prior=time.value, now=localNow();
      day.min=now.date;
      day.setCustomValidity('');
      $('#estimate').textContent=row?estimate(row):'';
      time.replaceChildren(new Option('Select time',''));
      const isClosed=day.value && new Date(day.value+'T12:00:00Z').getUTCDay()===salon.closedDay;
      let warning='';
      if (isClosed) warning='The salon is closed on '+weekdayName+'s. Choose another date.';
      else if (day.value && day.value<now.date) warning='Choose today or a future date.';
      if(!warning && day.value) {
        const duration = row ? row[3] : 20;
        for(let m=salon.firstHour*60; m+duration<=salon.closingHour*60; m+=30) {
          if(day.value===now.date && m<=now.minutes) continue;
          const h=Math.floor(m/60);
          const label=(h%12||12)+':'+two(m%60)+(h<12?' am':' pm');
          time.append(new Option(label,label));
        }
        if(time.options.length===1) warning='No times remain for this service today. Choose another day.';
      }
      if(Array.from(time.options).some(opt=>opt.value===prior)) time.value=prior;
      time.disabled=!day.value || !!warning;
      day.setCustomValidity(warning);
      const note=$('#date-note');
      note.textContent=warning || firstDay+' to '+lastDay+', '+openHours;
      note.className=(warning?'form-error':'details')+' full';
      note.setAttribute('aria-live','polite');
    }
    function editDetails() {
      heading.textContent='Book a visit';
      review.hidden=true;
      form.hidden=false;
      booking.scrollTop=0;
      if(booking.open) heading.focus({preventScroll:true});
    }
    $('#booking-notice').textContent = demo
      ? 'Demo booking. You can review and copy a request. No information is sent or saved.'
      : 'Review your request, then send it by email. Your appointment is reserved once the salon confirms.';
    function openBooking(id,lookName='') {
      if(gallery.open) gallery.close();
      selectedLook=lookName;
      editDetails();
      choose.value=id||'';
      timesForDay();
      showDialog(booking);
      heading.focus({preventScroll:true});
    }
    document.addEventListener('click',e=>{
      const trigger=e.target.closest('[data-book]');
      if(trigger) openBooking(trigger.dataset.book,trigger.id==='book-look'?$('#look-name').textContent:'');
    });
    choose.addEventListener('change',()=>{selectedLook='';timesForDay();});
    day.addEventListener('input',timesForDay);
    day.addEventListener('change',timesForDay);
    $('#edit').addEventListener('click',editDetails);
    form.addEventListener('submit',event=>{
      event.preventDefault();
      timesForDay();
      if(!form.reportValidity() || !time.value) return;
      const data=new FormData(form), row=service(choose.value);
      const friendlyDate=new Date(day.value+'T12:00:00Z').toLocaleDateString('en-GB',{
        weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'
      });
      const body=[
        'Hello Auréa,','',
        'I’d like to request an appointment for '+row[1].toLowerCase()+'.',
        selectedLook?'Lookbook reference: '+selectedLook:'', 
        'Preferred date: '+friendlyDate,'Time: '+time.value+' ('+salon.city+')',estimate(row),
        '', 'Please confirm availability.','',data.get('client').trim(),data.get('email').trim()
      ].filter((line,i)=>i!==3 || line).join('\n');
      $('.summary').value=body;
      $('#review-note').textContent=demo
        ? 'Preview only. Copy this draft for your records. No appointment has been booked.'
        : 'Open your email app and send the draft to '+salon.email+'. The salon will reply to confirm your time.';
      $('#compose').hidden=demo;
      $('#compose').href='mailto:'+salon.email+'?subject='+encodeURIComponent('Appointment request: '+row[1])+'&body='+encodeURIComponent(body);
      $('#copy-status').textContent='';
      $('#copy-request').className=demo?'pill':'text-link';
      heading.textContent='Your request';
      form.hidden=true;
      review.hidden=false;
      booking.scrollTop=0;
      heading.focus({preventScroll:true});
    });
    $('#copy-request').addEventListener('click',async()=>{
      const text=$('.summary');
      let copied=false;
      try { await navigator.clipboard.writeText(text.value); copied=true; }
      catch {
        text.focus();
        text.select();
        try { copied=document.execCommand('copy'); } catch {}
      }
      $('#copy-status').textContent=copied?'Request copied.':'The text is selected. Use your device’s Copy command.';
    });
    booking.addEventListener('close',()=>{
      form.reset();
      $('.summary').value='';
      $('#compose').removeAttribute('href');
      selectedLook='';
    });

    // Lenis follows GSAP's clock. Reduced motion uses native scrolling and
    // immediate changes, including when the preference changes with the page open.
    function configureMotion(intro=false) {
      if(tick) { gsap.ticker.remove(tick); tick=null; }
      if(lenis) { lenis.destroy(); lenis=null; }
      effects?.revert();
      effects=null;
      if(!canAnimate()) {
        pictures.forEach((picture,i)=>{ picture.style.opacity=slide===i?'1':'0'; });
        return;
      }
      if(window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
      if(window.Lenis) {
        lenis=new Lenis({lerp:.095,smoothWheel:true,autoRaf:false,overscroll:false});
        if(window.ScrollTrigger) lenis.on('scroll',ScrollTrigger.update);
        tick=seconds=>lenis.raf(seconds*1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
      }
      effects=gsap.context(()=>{
        if(intro && scrollY<5) {
          gsap.from(pictures[0],{scale:1.042,duration:2.15,ease:'power3.out',clearProps:'transform'});
          gsap.from(['.hero-copy .kicker',...lines,'.hero-buttons'],{
            y:22, opacity:.72, stagger:.07, duration:.92,ease:'power3.out',clearProps:'transform,opacity'
          });
          gsap.from('.hero-base',{opacity:.72,duration:.86,delay:.22,clearProps:'opacity'});
        }
        if(!window.ScrollTrigger) return;
        gsap.to('.hero-art',{
          yPercent:12,ease:'none',
          scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}
        });
        gsap.fromTo('.studio-art img',{yPercent:-5},{yPercent:5,ease:'none',
          scrollTrigger:{trigger:'.studio-art',start:'top bottom',end:'bottom top',scrub:true}
        });
        $$('[data-reveal]').forEach(el=>{
          gsap.from(el,{y:26,opacity:.72,duration:.82,ease:'power3.out',clearProps:'transform,opacity',
            scrollTrigger:{trigger:el,start:'top 94%',once:true}
          });
        });
        gsap.from('.look',{opacity:.72,y:35,duration:.95,stagger:.1,ease:'power3.out',clearProps:'transform,opacity',
          scrollTrigger:{trigger:'.gallery',start:'top 93%',once:true}
        });
      });
      lockPage();
    }
    $$('#faq details').forEach(detail=>detail.addEventListener('toggle',refresh));
    syncHeader();
    configureMotion(true);
    motion.addEventListener('change',()=>configureMotion(false));
    document.fonts.ready.then(refresh);
    window.addEventListener('load',refresh,{once:true});
  })();
