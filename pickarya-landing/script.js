// ===== Pickarya landing page interactions =====
(function () {
  const IMG = {
    happy: 'assets/pika-happy.webp',
    netral: 'assets/pika-netral.webp',
    binar: 'assets/pika-berbinar.webp',
    sedih: 'assets/pika-sedih.webp'
  };
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Re-run the little "pop" animation on an element
  function pop(el) {
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }

  // ---------- Buyer / Artist toggle ----------
  const ROLE = {
    buyer: {
      title: 'cara gampang pesan karya digital dari artist pilihan.',
      sub: 'Temukan artist yang pas untuk kebutuhan desainmu.',
      say: 'Butuh desain? Begini caranya!',
      steps: [
        ['Cari artist', 'Filter kategori dan level.'],
        ['Kirim brief', 'Pilih produk, lampirkan referensi.'],
        ['Bayar via QRIS', 'Setelah artist menetapkan harga final.'],
        ['Terima & ulas', 'Ada 1× revisi sebelum selesai.']
      ]
    },
    artist: {
      title: 'tempat karyamu ditemukan, dari pemula sampai pro.',
      sub: 'Pajang portofolio, dapatkan klien yang tepat.',
      say: 'Saatnya karyamu ditemukan!',
      steps: [
        ['Daftar', 'Isi rekening dan pilih level.'],
        ['Pajang karya', 'Kelola portofolio di dashboard.'],
        ['Terima pesanan', 'Tinjau brief, tetapkan harga.'],
        ['Kirim & dibayar', 'Admin transfer setelah buyer setuju.']
      ]
    }
  };

  function setRole(role) {
    const r = ROLE[role];
    $$('.tab').forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.role === role)));
    $('#roleSay').textContent = r.say; pop($('#roleSay'));
    $('#steps').innerHTML = '';
    r.steps.forEach(([t, d], i) => {
      const li = document.createElement('li');
      li.className = 'step pop';
      li.innerHTML = '<span class="step-num">' + (i + 1) + '</span><span><span class="step-t"></span><span class="step-d"></span></span>';
      li.querySelector('.step-t').textContent = t;
      li.querySelector('.step-d').textContent = d;
      $('#steps').appendChild(li);
    });
  }
  $$('.tab').forEach((t) => t.addEventListener('click', () => setRole(t.dataset.role)));
  setRole('buyer');

  // ---------- Form langganan: langkah demi langkah (Supabase) ----------
  const homeView = $('#homeView'), formView = $('#formView');
  const errBox = $('#fErr'), nextBtn = $('#fSubmit');
  const ICON = {
    bag: 'M6 7h12l-1 13H7L6 7zM9 7a3 3 0 0 1 6 0', brush: 'M14 4l6 6-9 9H5v-6l9-9zM12 6l6 6', both: 'M7 7h11l-3-3M17 17H6l3 3',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', pencil: 'M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3',
    poster: 'M5 3h14v18H5zM5 15l4-4 4 4 3-3 3 3', ppt: 'M3 4h18v12H3zM12 16v4M8 20h8', play: 'M6 4l13 8-13 8z'
  };
  const OPTIONS = {
    peran: [['buyer', 'Buyer', 'Aku mau pesan karya', ICON.bag], ['artist', 'Artist', 'Aku mau jual karyaku', ICON.brush], ['keduanya', 'Dua-duanya', 'Pesan dan jual, dua-duanya', ICON.both]],
    minat: [['semua', 'Semua kategori', 'Kabari aku semuanya', ICON.grid], ['ilustrasi', 'Ilustrasi', 'Karakter, fan art, potret', ICON.pencil], ['poster', 'Poster', 'Event, promosi, cetak', ICON.poster], ['ppt', 'Slide PPT', 'Presentasi yang cakep', ICON.ppt], ['animasi', 'Animasi', 'Motion dan video pendek', ICON.play]]
  };
  const STEP_IMG = ['assets/pika-netral.webp', 'assets/pika-netral.webp', 'assets/pika-netral.webp', 'assets/pika-netral.webp'];
  const data = { peran: 'buyer', minat: 'semua' };
  let step = 0;

  // Buat kartu pilihan (peran & kategori)
  $$('.sf-opts').forEach((box) => {
    const field = box.dataset.field;
    OPTIONS[field].forEach(([value, title, sub, icon]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sf-opt'; b.setAttribute('role', 'radio'); b.dataset.value = value;
      b.innerHTML = '<span class="sf-ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + icon + '"/></svg></span><span><span class="sf-t"></span><span class="sf-s"></span></span>';
      b.querySelector('.sf-t').textContent = title;
      b.querySelector('.sf-s').textContent = sub;
      b.addEventListener('click', () => { data[field] = value; paintOptions(); errBox.textContent = ''; });
      box.appendChild(b);
    });
  });
  function paintOptions() {
    $$('.sf-opts').forEach((box) => {
      box.querySelectorAll('.sf-opt').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.value === data[box.dataset.field])));
    });
  }

  const nama = () => $('#fNama').value.trim();
  const email = () => $('#fEmail').value.trim().toLowerCase();
  const emailOk = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email());
  function stepValid() {
    if (step === 0) return !!nama();
    if (step === 1) return emailOk();
    if (step === 3) return $('#fSetuju').checked;
    return true;
  }
  function refreshButton() { nextBtn.disabled = !stepValid(); }

  function sayFor(i) {
    return [
      'Hai, aku Pika! Kamu mau dipanggil siapa?',
      'Salam kenal, ' + (nama() || 'kamu') + '! Info terbarunya dikirim ke email mana?',
      'Kamu di Pickarya sebagai apa?',
      'Kategori apa yang paling bikin kamu penasaran?'
    ][i];
  }

  function goStep(i) {
    step = i;
    $$('.sf-step').forEach((el) => { el.hidden = Number(el.dataset.step) !== i; });
    $$('.seg').forEach((g, k) => { g.classList.toggle('done', k < i); g.classList.toggle('now', k === i); });
    $('#sfProg').setAttribute('aria-valuenow', String(i + 1));
    $('#sfProg').setAttribute('aria-label', 'Langkah ' + (i + 1) + ' dari 4');
    $('#sfCount').textContent = 'Pertanyaan ' + (i + 1) + ' dari 4';
    $('#sfSay').textContent = sayFor(i); pop($('#sfSay'));
    setPeek(false);
    nextBtn.textContent = i === 3 ? 'Kirim' : 'Lanjutkan';
    errBox.textContent = '';
    paintOptions(); refreshButton();
    const input = i === 0 ? $('#fNama') : i === 1 ? $('#fEmail') : null;
    if (input) setTimeout(() => input.focus({ preventScroll: true }), 300);
  }

  function showView(v) {
    homeView.hidden = v !== 'home';
    formView.hidden = v !== 'form';
    document.body.classList.toggle('view-form', v === 'form'); // sembunyikan section lain saat form dibuka
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function resetForm() {
    $('#fNama').value = ''; $('#fEmail').value = ''; $('#fSetuju').checked = true;
    data.minat = 'semua';
  }

  $('#openForm').addEventListener('click', () => {
    data.peran = $('.tab[aria-pressed="true"]').dataset.role; // ikut pilihan di bagian cara kerja
    showView('form'); goStep(0);
  });
  $('#sfBack').addEventListener('click', () => { if (step === 0) showView('home'); else goStep(step - 1); });
  formView.addEventListener('input', () => { errBox.textContent = ''; refreshButton(); });

  // Pika mengintip; saat user mengetik, Pika naik dan bereaksi
  let peekTimer = null, peekUp = false;
  function reactText() {
    if (step === 0) return peekUp ? 'Hai, ' + (nama() || 'kamu') + '!' : 'Psst… aku ngintip';
    if (step === 1) return peekUp ? (emailOk() ? 'Siip, dicatat!' : 'Ketik terus…') : 'Tenang, nggak bakal spam';
    return step === 2 ? 'Pilih satu ya' : 'Dikit lagi selesai!';
  }
  function setPeek(up) {
    const changed = up !== peekUp;
    peekUp = up;
    $('.peek').classList.toggle('up', up);
    $('#sfImg').src = STEP_IMG[step];
    const r = $('#sfReact'), t = reactText();
    if (r.textContent !== t) { r.textContent = t; if (changed) pop(r); }
  }
  ['#fNama', '#fEmail'].forEach((id) => $(id).addEventListener('input', () => {
    setPeek(true);
    clearTimeout(peekTimer);
    peekTimer = setTimeout(() => setPeek(false), 1400);
  }));
  formView.addEventListener('change', refreshButton);

  async function saveSubscriber(row) {
    const cfg = window.PICKARYA_CONFIG || {};
    if (!cfg.SUPABASE_URL || cfg.SUPABASE_URL.includes('ISI_') || !cfg.SUPABASE_ANON_KEY || cfg.SUPABASE_ANON_KEY.includes('ISI_')) {
      throw new Error('config');
    }
    const res = await fetch(cfg.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/subscribers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.SUPABASE_ANON_KEY, // cukup header ini: berlaku untuk kunci anon (eyJ...) maupun publishable (sb_publishable_...)
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(row)
    });
    if (res.status === 409) return 'duplikat'; // email sudah terdaftar
    if (!res.ok) throw new Error('http ' + res.status);
    return 'ok';
  }

  formView.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (step === 0 && !nama()) { errBox.textContent = 'Isi nama panggilanmu dulu ya.'; return; }
    if (step === 1 && !emailOk()) { errBox.textContent = 'Format emailnya belum benar.'; return; }
    if (step < 3) { goStep(step + 1); return; }
    if (!$('#fSetuju').checked) { errBox.textContent = 'Centang persetujuan dulu supaya kami boleh mengirim email.'; return; }

    nextBtn.disabled = true; nextBtn.textContent = 'Mengirim…';
    try {
      const hasil = await saveSubscriber({ nama: nama(), email: email(), peran: data.peran, minat: data.minat, setuju: true });
      $('#doneMsg').textContent = hasil === 'duplikat'
        ? 'Email ' + email() + ' sudah terdaftar kok. Info terbaru tetap kami kirim ke sana.'
        : 'Makasih, ' + nama() + '! Info terbaru Pickarya akan dikirim ke ' + email() + '.';
      $('#doneModal').hidden = false;
      $('#closeDone').focus();
      clearTimeout(doneTimer);
      doneTimer = setTimeout(backHome, 4000); // otomatis kembali ke tampilan awal
    } catch (err) {
      errBox.textContent = err.message === 'config'
        ? 'Database belum disambungkan. Isi config.js dulu (lihat README).'
        : 'Gagal mengirim. Cek koneksi internetmu lalu coba lagi.';
      console.error('[Pickarya] gagal simpan:', err);
    } finally {
      nextBtn.textContent = 'Kirim'; refreshButton();
    }
  });

  let doneTimer = null;
  function backHome() {
    clearTimeout(doneTimer);
    if ($('#doneModal').hidden) return;
    $('#doneModal').hidden = true;
    resetForm();
    showView('home');
  }
  $('#closeDone').addEventListener('click', backHome);

  // ---------- Running text ----------
  const MARQ = ['Platform jual beli digital art', 'Artist & buyer dalam satu ekosistem', 'Exposure adil untuk artist pemula', 'Bayar aman via QRIS', 'Sistem level', 'Portofolio terstruktur', '100% karya manusia, NO AI'];
  const marq = $('#marq');
  for (let k = 0; k < 2; k++) {
    MARQ.forEach((t) => {
      const s = document.createElement('span'); s.className = 'item'; s.textContent = t; marq.appendChild(s);
      const d = document.createElement('span'); d.textContent = '✦'; marq.appendChild(d);
    });
  }

  // ---------- Fitur chips ----------
  const FITUR = [
    ['Upload portofolio', 'Artist memajang karyanya di profil.'],
    ['Filter', 'Saring artist berdasarkan kategori dan level.'],
    ['Revisi', 'Buyer bisa mengajukan 1× revisi.'],
    ['Checkout', 'Bayar lewat QRIS, diverifikasi admin.'],
    ['Favorit', 'Simpan artist dan karya yang kamu suka.'],
    ['Sistem level', 'Beginner, Intermediate, sampai Profesional.']
  ];
  let fiturOn = -1;
  const fiturBox = $('#fitur'), fiturSay = $('#fiturSay');
  FITUR.forEach(([label], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = label; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      fiturOn = fiturOn === i ? -1 : i;
      $$('.chip').forEach((c, j) => c.setAttribute('aria-pressed', String(j === fiturOn)));
      fiturSay.textContent = fiturOn < 0 ? 'Klik fiturnya, Pika jelaskan!' : FITUR[fiturOn][1];
      pop(fiturSay);
    });
    fiturBox.appendChild(b);
  });

  // ---------- Level slider ----------
  const LEVELS = [
    { name: 'Beginner', range: '0–5 klien', desc: 'Baru membangun portofolio dan audiens pertama.', img: IMG.netral },
    { name: 'Intermediate', range: '5–20 klien', desc: 'Pengalaman jual dan portofolio lebih kuat.', img: IMG.binar },
    { name: 'Profesional', range: '20+ klien', desc: 'Reputasi kuat dan rekam jejak klien yang luas.', img: 'assets/pika-gembira.webp' }
  ];
  let lv = 0;
  function showLevel(i) {
    lv = (i + LEVELS.length) % LEVELS.length;
    const L = LEVELS[lv];
    $('#lvImg').src = L.img;
    $('#lvName').textContent = L.name; pop($('#lvName'));
    $('#lvRange').textContent = L.range;
    $('#lvDesc').textContent = L.desc;
  }
  $('#prevLevel').addEventListener('click', () => showLevel(lv - 1));
  $('#nextLevel').addEventListener('click', () => showLevel(lv + 1));
  let dragX = null;
  const card = $('#levelCard');
  card.addEventListener('pointerdown', (e) => { dragX = e.clientX; });
  card.addEventListener('pointerup', (e) => {
    if (dragX == null) return;
    const dx = e.clientX - dragX; dragX = null;
    if (dx < -40) showLevel(lv + 1); else if (dx > 40) showLevel(lv - 1);
  });

  // ---------- Masih ragu ----------
  let ragu = false;
  $('#ragu').addEventListener('click', () => {
    ragu = !ragu;
    $('#raguImg').src = ragu ? IMG.happy : IMG.sedih;
    $('#raguSay').textContent = ragu ? 'Yay! Yuk cek jawabannya!' : 'Jangan pergi dulu dong…';
    pop($('#raguSay'));
  });

  // ---------- FAQ accordion ----------
  const FAQ = [
    ['Apa itu Pickarya?', 'Marketplace P2P yang mempertemukan buyer dengan artist digital untuk memesan kebutuhan desain secara mudah, terstruktur, dan praktis.'],
    ['Berapa biaya layanannya?', '10% per transaksi dari harga karya.'],
    ['Bagaimana cara bayarnya?', 'Lewat QRIS. Unggah bukti bayar, lalu admin memverifikasi nominal dan buktinya.'],
    ['Apakah bisa revisi?', 'Bisa. Buyer dapat mengajukan 1× revisi sebelum menyelesaikan pesanan.'],
    ['Kapan artist dibayar?', 'Setelah buyer menyelesaikan pesanan, admin mentransfer ke rekening artist yang terdaftar.'],
    ['Boleh pakai karya AI?', 'Tidak. Pickarya hanya untuk karya buatan artist.']
  ];
  const faqBox = $('#faqs');
  FAQ.forEach(([q, a], i) => {
    const item = document.createElement('div');
    item.className = 'faq-item' + (i === 0 ? ' open' : '');
    item.innerHTML = '<button type="button" class="faq-q"><span></span><span class="faq-plus" aria-hidden="true">+</span></button><p class="faq-a"></p>';
    item.querySelector('.faq-q span').textContent = q;
    item.querySelector('.faq-a').textContent = a;
    const btn = item.querySelector('.faq-q');
    btn.setAttribute('aria-expanded', String(i === 0));
    btn.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      $$('.faq-item').forEach((x) => { x.classList.remove('open'); x.querySelector('.faq-q').setAttribute('aria-expanded', 'false'); });
      if (!wasOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
    faqBox.appendChild(item);
  });
})();
