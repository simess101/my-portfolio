// Shane Simes portfolio
// One page: a memory dump decodes, a terminal extracts the readable info,
// then commands open the projects, work and research sections.

(function () {
  'use strict';

  // ---------- content ----------

  var PROJECTS = [
    { key: 'phishing-detector', group: 0, title: 'Phishing URL Detector', year: '2026', href: 'https://github.com/simess101/phishing-detector', note: 'Scores links as phishing or safe, tested on real browsing history.', tools: 'Python · PyTorch · FastAPI · Docker' },
    { key: 'pwcheck', group: 0, title: 'pwcheck', year: '2026', href: 'https://github.com/simess101/pwcheck', note: 'Finds reused and weak passwords without ever showing one.', tools: 'TypeScript · React · Tauri' },
    { key: 'steam-forensics', group: 0, title: 'Steam Memory Forensics', year: '2025', href: 'https://github.com/simess101/SteamForensics-VolitalityPlugin', note: 'Volatility 3 plugin that recovers chats and games from memory.', tools: 'Python · Volatility 3' },
    { key: 'osint-graph', group: 0, title: 'OSINT Infrastructure Graph', year: '2024–25', href: 'https://github.com/simess101/OSINT-Lead-Generator-Network-Mapper', note: 'Certificates and DNS mapped into a 40k+ node graph.', tools: 'Python · Neo4j' },
    { key: 'tcp-chat', group: 1, title: 'TCP Multi-Client Chat', year: '2025', href: 'https://github.com/simess101/TCP-socket_Basic-Chat-Program-', note: 'Threaded chat server with its own JSON protocol. Course project.', tools: 'Python · sockets' },
    { key: 'pdf-reader', group: 1, title: 'PDF Parser and Viewer', year: '2025', href: 'https://github.com/simess101/PDF-Reader', note: 'A PDF reader written from scratch in Rust, byte by byte.', tools: 'Rust · egui' },
    { key: 'rf-capstone', group: 2, title: 'ML for RF Spectrum Sensing', year: '2024–25', href: 'https://github.com/simess101/MULT-25-607-ML-for-RF-Sprectrum-sensing', note: 'Senior capstone classifying live RF signals, over 92% accuracy.', tools: 'Python · scikit-learn · TensorFlow' },
    { key: 'go-ai', group: 2, title: 'Go Game AI', year: '2024–25', href: 'https://github.com/simess101/go_game', note: 'Go engine with an opponent that suggests moves and reviews games.', tools: 'Python' }
  ];
  var GROUPS = ['Security and Forensics', 'Systems', 'Machine Learning'];

  var WORK_ITEMS = [
    ['01', 'Revit add-in suite', 'C# tools for MEP fabrication: automated quality checks, part search, and selecting every part along a connected run.', 'C# · Revit API · WPF'],
    ['02', 'One codebase, four versions', 'A single codebase that builds for Revit 2023 through 2026, bridging .NET Framework 4.8 and .NET 8 with multi-targeting and a compatibility layer.', '.NET 4.8 · .NET 8 · SDK-style projects'],
    ['03', 'Deployment under allowlisting', 'A custom installer that ships the right build to each Revit version, working with IT through application allowlisting and code signing.', 'Inno Setup'],
    ['04', 'Contractor licensing', 'Designed a licensing system with RSA-signed license files so outside contractors get time-limited, tool-restricted access.', 'RSA signatures · C#'],
    ['05', 'Data and reporting', 'Power BI and Power Query reports, Office Scripts that automate workbook setup, and Python scripts that audit project spreadsheets.', 'Power BI · Power Query · Office Scripts · Python']
  ];

  var BIO = 'SHANE SIMES // VDC SOFTWARE DEVELOPER // RICHMOND, VA // BS COMPUTER SCIENCE, VCU 2025 // MS COMPUTER SCIENCE, VCU, EXPECTED FALL 2027 //';
  var FIELDS = [
    ['NAME', 'Shane Simes'],
    ['ROLE', 'VDC Software Developer, Atlantic Constructors'],
    ['LOCATION', 'Richmond, Virginia'],
    ['EDUCATION', 'BS Computer Science, VCU, 2025'],
    ['', 'MS Computer Science, VCU, expected Fall 2027']
  ];
  var CHOICES = ['projects', 'work', 'research', 'resume', 'contact', 'help', 'clear'];
  var GLYPHS = '#%&@$*+=/<>?01';

  // ---------- state ----------

  var S = { t: 0, blocks: [], view: null, vstart: 0, sel: 0, pstart: 0, auto: true, typing: null, typeStart: 0 };
  var $ = function (id) { return document.getElementById(id); };
  var rnd = function (s) { return s[Math.floor(Math.random() * s.length)]; };
  var isCompact = function () { return window.innerWidth < 640; };

  function timings(B) {
    var rows = Math.ceil(BIO.length / B) + 2;
    var total = rows * B;
    var decodeEnd = 6 + total * 0.4;
    var cmdStart = decodeEnd + 8;
    var outStart = cmdStart + 18;
    var readStart = outStart + 14;
    return { total: total, cmdStart: cmdStart, outStart: outStart, readStart: readStart, promptAt: readStart + 40 };
  }

  // skip the intro for return visits in the same tab and for reduced motion
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seen = false;
  try { seen = sessionStorage.getItem('introSeen') === '1'; } catch (e) {}
  if (reduceMotion || seen) S.t = timings(isCompact() ? 8 : 16).promptAt + 60;

  function skipIntro() {
    var tm = timings(isCompact() ? 8 : 16);
    if (S.t < tm.promptAt) S.t = tm.promptAt + 60;
  }

  // ---------- small DOM helpers ----------

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  // a terminal line object: { t, k, gap, tight } or { segs } or { label, t, href }
  function lineEl(l) {
    if (l.segs) {
      var d = el('div', 'segs');
      l.segs.forEach(function (s) { d.appendChild(el('span', 'seg-' + s.st, s.text)); });
      return d;
    }
    if (l.href) {
      var w = el('div', 'linkline');
      if (l.label) w.appendChild(el('span', 'lab', l.label));
      var a = el('a', '', l.t);
      a.href = l.href;
      w.appendChild(a);
      if (l.gap) w.style.marginTop = l.gap;
      return w;
    }
    var e = el('div', 'line k-' + (l.k || 'out') + (l.tight ? ' tight' : ''), l.t);
    if (l.gap) e.style.marginTop = l.gap;
    return e;
  }

  // only rebuild a container when its content actually changed
  function renderLines(container, lines) {
    var sig = JSON.stringify(lines);
    if (container._sig === sig) return;
    container._sig = sig;
    container.textContent = '';
    lines.forEach(function (l) { container.appendChild(lineEl(l)); });
  }

  // ---------- demo scripts ----------

  var runDist = null;
  function script(key, lt) {
    var L = [];
    var typ = function (s, from, sp) { return lt < from ? null : s.slice(0, Math.max(0, Math.floor((lt - from) * (sp || 2)))); };
    var cmd = function (s, from, sp) { var v = typ('~ $ ' + s, from, sp); if (v !== null) L.push({ t: v, k: 'cmd' }); };
    var at = function (n, s, k) { if (lt >= n) L.push({ t: s, k: k || 'out' }); };
    var bar = function (from, len, n) { var w = n || 24; var p = Math.max(0, Math.min(1, (lt - from) / len)); var f = Math.round(p * w); return '[' + '='.repeat(f) + '.'.repeat(w - f) + ']' + (p >= 1 ? ' done' : ''); };
    var count = function (from, len, target) { return Math.round(Math.max(0, Math.min(1, (lt - from) / len)) * target).toLocaleString('en-US'); };

    if (key === 'phishing-detector') {
      cmd('phishdetect check hxxps://secure-account-verify[.]top/login/update', 0, 3);
      at(26, 'host      secure-account-verify.top', 'dim');
      at(30, 'model     ' + bar(30, 20));
      at(52, 'signals   random-looking host, risky TLD, login bait');
      at(58, 'verdict   PHISHING  0.97', 'bad');
      cmd('phishdetect check https://github.com/simess101', 66, 3);
      at(86, 'verdict   SAFE  0.02  (top-10k allowlist)', 'ok');
      at(94, 'v1 on real browsing: 1.2% false alarms at 88% recall', 'hi');
    } else if (key === 'pwcheck') {
      cmd('pwcheck analyze passwords_export.csv', 0, 3);
      at(16, 'loaded 5 entries · processed locally · 0 network calls', 'dim');
      at(22, '  bank-example.com      ••••••••••••     REUSED x3', 'bad');
      at(26, '  mail-example.com      ••••••••••••     REUSED x3', 'bad');
      at(30, '  forum-example.net     ••••••           WEAK  length < 12', 'bad');
      at(34, '  shop-example.com      ••••••••••••     REUSED x3', 'bad');
      at(38, '  notes-example.org     ••••••••••••••   OK', 'ok');
      at(44, 'risk ranking  ' + bar(44, 16));
      at(64, 'fix first: bank-example.com (reused, high value)', 'hi');
      at(70, 'passwords shown on screen: 0', 'ok');
    } else if (key === 'steam-forensics') {
      cmd('vol -f win11_capture.raw windows.pslist | grep -i steam', 0, 3);
      at(22, 'PID    PPID   ImageFileName', 'dim');
      at(25, '6412   5980   steam.exe');
      at(28, '7120   6412   steamwebhelper.exe');
      cmd('vol -f win11_capture.raw steam.chats --pid 6412', 36, 3);
      at(54, 'scanning process memory ' + bar(54, 16));
      at(72, '[21:07:52] user_8841 > user_2290: you on tonight?');
      at(76, '[21:08:10] user_2290 > user_8841: yeah, after 9');
      at(82, 'recovered: 2 user IDs · 12 session timestamps · 3 recent games', 'hi');
    } else if (key === 'osint-graph') {
      cmd('osint map --domain example.edu --sources crt.sh,dns', 0, 3);
      at(20, 'certificates   ' + count(20, 22, 1842));
      at(24, 'dns records    ' + count(24, 22, 9310));
      at(28, 'nodes          ' + count(28, 30, 40213));
      at(32, 'relationships  ' + count(32, 30, 121560));
      at(68, 'pagerank, top hubs:', 'dim');
      at(72, '  1  auth cluster     0.041');
      at(76, '  2  cdn edge         0.033');
      at(80, '  3  shared mail      0.027');
      at(86, 'exported hubs.csv for analyst review', 'ok');
    } else if (key === 'tcp-chat') {
      cmd('python ChatServer.py 12345', 0, 3);
      at(12, 'ChatServer started with server IP: 192.168.1.20, port: 12345 ...', 'dim');
      at(20, '2025-04-02 14:03:11 :: alice: connected.');
      at(26, '2025-04-02 14:03:15 :: bob: connected.');
      at(34, 'Received: alice (001) from 192.168.1.31:52114 · 18 chars', 'dim');
      at(38, 'Broadcasted: bob');
      at(46, 'Received: bob (002) from 192.168.1.44:52130 · 11 chars', 'dim');
      at(50, 'Broadcasted: alice');
      at(58, 'nickname "alice" already in use · new connection refused', 'bad');
      at(66, '2025-04-02 14:03:41 :: bob: disconnected.');
      at(72, 'bob summary: msg sent 1 · msg rcv 1 · char sent 11 · char rcv 18', 'hi');
    } else if (key === 'pdf-reader') {
      cmd('pdfreader sample.pdf --trace', 0, 3);
      at(14, '00000000  25 50 44 46 2D 31 2E 37  0A 25 E2 E3 CF D3 0A 31   %PDF-1.7.%.....1', 'dim');
      at(20, 'seek startxref from end of file ' + bar(20, 12, 12));
      at(34, 'startxref found at 0x1F3A', 'ok');
      at(40, 'xref table: ' + count(40, 12, 14) + ' objects');
      at(54, 'obj 4 0  /Filter /FlateDecode  inflate ' + bar(54, 14, 16));
      at(72, 'page 1 text: "Quarterly report draft"');
      at(77, 'page 1 images: 1 (DCT, 640x480)');
      at(84, 'opened in egui viewer', 'ok');
    } else if (key === 'rf-capstone') {
      cmd('rfsense capture --center 2.45GHz --live', 0, 3);
      if (lt >= 14) {
        var cols = 40, rows = 7, fr = lt > 76 ? 76 : lt, h = [];
        for (var i = 0; i < cols; i++) {
          var peak = Math.exp(-Math.pow((i - 14) / 4, 2)) * 6 + Math.exp(-Math.pow((i - 30) / 2.5, 2)) * 3;
          h.push(Math.max(0, Math.min(rows, Math.round(peak + 1 + Math.sin(fr * 0.7 + i * 1.3) * 0.8))));
        }
        for (var r = rows; r >= 1; r--) L.push({ t: '  |' + h.map(function (v) { return v >= r ? '█' : ' '; }).join(''), k: 'out', tight: true });
        L.push({ t: '  +' + '-'.repeat(cols) + '  2.40 to 2.50 GHz', k: 'dim', tight: true });
      }
      at(80, 'classes: wifi 0.93 · bluetooth 0.05 · noise 0.02', 'ok');
      at(86, 'held-out accuracy: over 92% (SVM, random forest, CNN compared)', 'hi');
    } else if (key === 'go-ai') {
      cmd('go-ai play --size 9', 0, 3);
      if (lt >= 10) {
        var mv = [[4, 4, 'X'], [2, 6, 'O'], [6, 2, 'X'], [2, 3, 'O'], [6, 6, 'X'], [6, 4, 'O'], [3, 2, 'X'], [5, 5, 'O'], [4, 6, 'X'], [3, 3, 'O']];
        var shown = Math.min(mv.length, Math.floor((lt - 10) / 6));
        var b = [];
        for (var y = 0; y < 9; y++) { b.push([]); for (var x = 0; x < 9; x++) b[y].push('.'); }
        for (var m = 0; m < shown; m++) b[mv[m][1]][mv[m][0]] = mv[m][2];
        if (lt > 76) b[2][2] = '*';
        L.push({ t: '    A B C D E F G H J', k: 'dim', tight: true });
        for (var yy = 0; yy < 9; yy++) L.push({ t: ' ' + (9 - yy) + '  ' + b[yy].join(' '), k: 'out', tight: true });
        at(76, 'suggested next move: C7 (*)', 'hi');
        at(82, 'review: move 6 left a weak group on the right side', 'dim');
      }
    } else if (key === 'run-check') {
      var art = [
        ' A══════╗                       ',
        '        ║                       ',
        '        ╚════════╦════════╗     ',
        '                 ║        ║     ',
        '                 ║        ╚═════B',
        '          ╔══════╝              ',
        '          ║                     ',
        '          ║                     ',
        '          C                     '
      ];
      if (!runDist) {
        // breadth-first walk from A; the branch toward C is blocked so it stays unselected
        var H = art.length, Wd = art[0].length;
        runDist = art.map(function () { return new Array(Wd).fill(-1); });
        var q = [[0, 1]]; runDist[0][1] = 0;
        while (q.length) {
          var cur = q.shift();
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
            var ny = cur[0] + d[0], nx = cur[1] + d[1];
            if (ny >= 0 && ny < H && nx >= 0 && nx < Wd && art[ny][nx] !== ' ' && runDist[ny][nx] < 0 && !(ny === 3 && nx === 17)) {
              runDist[ny][nx] = runDist[cur[0]][cur[1]] + 1; q.push([ny, nx]);
            }
          });
        }
      }
      cmd('select-run --from A --to B', 0, 3);
      var reach = lt < 12 ? -1 : (lt - 12) * 1.3;
      var flagged = lt > 96;
      art.forEach(function (row, yi) {
        var segs = [];
        for (var xi = 0; xi < row.length; xi++) {
          var dd = runDist[yi][xi];
          var st = flagged && yi === 2 && xi === 8 ? 'flag' : (dd >= 0 && dd <= reach ? 'on' : 'off');
          var last = segs[segs.length - 1];
          if (last && last.st === st) last.text += row[xi]; else segs.push({ st: st, text: row[xi] });
        }
        L.push({ segs: segs });
      });
      at(54, 'selected 23 parts along the run · branch to C skipped', 'dim');
      cmd('qa check --selection', 64, 3);
      at(80, '  straight runs     length within limit     ok', 'ok');
      at(86, '  tee               branch size matches     ok', 'ok');
      at(96, '  elbow at bend 2   radius below standard   FLAG', 'bad');
      at(106, '1 issue logged to qa_log.csv · zoom to part', 'hi');
    } else if (key === 'greenhouse') {
      cmd('greenhouse --session 1', 0, 3);
      at(10, lt < 24 ? 'listening' + '.'.repeat(1 + (Math.floor(lt / 4) % 3)) : 'heard: "honestly a calm, good day"', 'dim');
      at(28, 'emotion: calm + joy', 'out');
      if (lt >= 30) {
        var hh = Math.min(10, Math.floor((lt - 30) / 6));
        var bloom = lt > 96;
        for (var k = 11; k >= 1; k--) {
          var a = new Array(17).fill(' ');
          if (k === 11) { if (bloom) { a[6] = '\\'; a[7] = '('; a[8] = '@'; a[9] = ')'; a[10] = '/'; } }
          else if (k <= hh) {
            a[8] = (k === hh && !bloom) ? "'" : '|';
            if (k % 4 === 2) { a[7] = '\\'; a[6] = '~'; a[5] = '~'; }
            if (k % 4 === 0) { a[9] = '/'; a[10] = '~'; a[11] = '~'; }
          }
          L.push({ t: '      ' + a.join(''), k: 'leaf', tight: true });
        }
        ['   ___________   ', '   \\         /   ', '    \\_______/    '].forEach(function (s) { L.push({ t: '      ' + s, k: 'out', tight: true }); });
      }
      at(100, 'planted in the garden · session saved', 'ok');
    }
    return L;
  }

  // ---------- commands ----------

  function addBlock(lines) { S.blocks = S.blocks.concat(lines).slice(-40); }

  function openView(view, extra) {
    S.view = view; S.vstart = S.t; S.pstart = S.t;
    if (extra) Object.keys(extra).forEach(function (k) { S[k] = extra[k]; });
    S.blocks = [];
    render(true);
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function goHome() {
    S.view = null; S.blocks = [];
    render(true);
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function run(raw) {
    var cmd = (raw || '').trim().toLowerCase();
    $('cmd').value = ''; $('cmd2').value = '';
    if (!cmd) return;
    if (['clear', 'home', 'cd', 'cd ~', 'cd ..'].indexOf(cmd) >= 0) { goHome(); return; }
    var parts = cmd.split(/\s+/), verb = parts[0], arg = parts[1];
    var echo = { t: '~ $ ' + cmd, k: 'cmd', gap: '22px' };
    if (cmd === 'projects' || cmd === 'cd projects' || cmd === 'ls projects') { openView('projects'); return; }
    if (cmd === 'work' || cmd === 'cd work') { openView('work'); return; }
    if (cmd === 'research' || cmd === 'cd research') { openView('research'); return; }
    if (verb === 'open' || verb === 'run') {
      var i = PROJECTS.findIndex(function (p) { return p.key === arg; });
      if (i >= 0) { openView('projects', { sel: i, auto: false }); return; }
      addBlock([echo, { t: verb + ': no project named "' + (arg || '') + '". Type projects to see the list.' }]);
    } else if (cmd === 'help' || cmd === 'ls') {
      addBlock([echo,
        { t: 'Available commands:', k: 'dim' },
        { t: '  projects        security tools, forensics and machine learning' },
        { t: '  open <project>  run a project demo, e.g. open pwcheck' },
        { t: '  work            VDC Software Developer, Atlantic Constructors' },
        { t: '  research        GA2025 paper' },
        { t: '  resume          download my resume' },
        { t: '  contact         how to reach me' },
        { t: '  whoami          who this is' },
        { t: '  clear           back to the start' }]);
    } else if (cmd === 'contact') {
      addBlock([echo,
        { label: 'email     ', t: 'simess@vcu.edu', href: 'mailto:simess@vcu.edu' },
        { label: 'github    ', t: 'github.com/simess101', href: 'https://github.com/simess101' },
        { label: 'linkedin  ', t: 'linkedin.com/in/simess', href: 'https://www.linkedin.com/in/simess/' }]);
    } else if (cmd === 'resume') {
      addBlock([echo, { t: 'Two-page resume · updated November 2026', k: 'dim' }, { t: 'Download resume (PDF)', href: 'Shane_Simes_Resume.pdf' }]);
    } else if (cmd === 'whoami') {
      addBlock([echo, { t: 'Shane Simes. VDC Software Developer at Atlantic Constructors in Richmond, VA. BS Computer Science from VCU, MS in progress.' }]);
    } else {
      addBlock([echo, { t: cmd + ': command not found. Try help.' }]);
    }
    render(true);
    var target = S.view ? $('cmd2') : $('cmd');
    if (target.scrollIntoView) target.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  // a clicked command types itself into the prompt, then runs
  function typeCommand(c) {
    if (S.typing) return;
    skipIntro();
    S.typing = c; S.typeStart = S.t;
  }

  // ---------- rendering ----------

  function renderDump(compact) {
    var B = compact ? 8 : 16;
    var tm = timings(B);
    var dump = $('dump');
    var t = S.t;
    if (t >= tm.readStart) {
      var fields = FIELDS.map(function (f, i) {
        var s = tm.readStart + i * 8;
        var shown = Math.max(0, (t - s) * 3);
        var txt = t < s ? '' : f[1].split('').map(function (ch, k) { return (k < shown || ch === ' ') ? ch : rnd(GLYPHS); }).join('');
        return [t < s ? '' : f[0], txt];
      });
      var sig = 'r' + JSON.stringify(fields);
      if (dump._sig !== sig) {
        dump._sig = sig;
        dump.className = 'dump mono done';
        dump.textContent = '';
        fields.forEach(function (f) {
          var row = el('div', 'field');
          row.appendChild(el('span', 'lab', f[0]));
          row.appendChild(el('span', 'val', f[1] || ' '));
          dump.appendChild(row);
        });
      }
      return tm;
    }
    var bio = BIO;
    while (bio.length % B) bio += '.';
    var rows = ['\u0000'.repeat(B)];
    for (var i = 0; i < bio.length; i += B) rows.push(bio.slice(i, i + B));
    rows.push('\u0000'.repeat(B));
    dump.className = 'dump mono';
    dump._sig = '';
    dump.textContent = '';
    rows.forEach(function (r, ri) {
      var parts = [], ascii = '';
      for (var j = 0; j < B; j++) {
        var ok = t > 6 + (ri * B + j) * 0.4;
        var code = ok ? r.charCodeAt(j) : Math.floor(Math.random() * 256);
        parts.push(code.toString(16).toUpperCase().padStart(2, '0') + (B === 16 && j === 7 ? ' ' : ''));
        ascii += (code >= 32 && code < 127) ? String.fromCharCode(code) : (ok ? '.' : rnd('.¤§¦×ÆØÞß¿'));
      }
      var row = el('div', 'hexrow');
      row.appendChild(el('span', 'addr', (ri * B).toString(16).toUpperCase().padStart(8, '0')));
      row.appendChild(el('span', '', parts.join(' ')));
      row.appendChild(el('span', 'ascii', ascii));
      dump.appendChild(row);
    });
    return tm;
  }

  function renderSession(tm) {
    var t = S.t, lines = [];
    var typed = t < tm.cmdStart ? '' : 'extract shane.mem --readable'.slice(0, Math.floor((t - tm.cmdStart) * 2));
    lines.push({ t: '~ $ ' + typed + (t < tm.outStart && t % 10 < 5 ? '█' : ''), k: 'cmd' });
    if (t >= tm.outStart) {
      var p = Math.max(0, Math.min(1, (t - tm.outStart) / 12)), f = Math.round(p * 20);
      lines.push({ t: 'reading strings [' + '='.repeat(f) + '.'.repeat(20 - f) + ']' + (p >= 1 ? ' done' : ''), k: 'dim' });
    }
    if (t >= tm.readStart) lines.push({ t: '5 fields extracted above.', k: 'ok' });
    var showPrompt = t >= tm.promptAt;
    if (showPrompt) lines.push({ t: 'Type a command, or pick one below. Try help.', k: 'dim' });
    renderLines($('session'), lines.concat(S.view ? [] : S.blocks));
    $('promptWrap').hidden = !showPrompt;
    $('skipHint').hidden = showPrompt;
    if (showPrompt) { try { sessionStorage.setItem('introSeen', '1'); } catch (e) {} }
  }

  function renderChoices(container) {
    var sig = 'c' + S.view;
    if (container._sig === sig) return;
    container._sig = sig;
    container.textContent = '';
    CHOICES.forEach(function (c) {
      var b = el('button', c === S.view ? 'on' : '', '[' + c + ']');
      b.type = 'button';
      b.addEventListener('click', function () { typeCommand(c); });
      container.appendChild(b);
    });
  }

  function renderGroups() {
    var g = $('groups');
    var sig = 'g' + S.sel;
    if (g._sig === sig) return;
    g._sig = sig;
    g.textContent = '';
    GROUPS.forEach(function (name, gi) {
      var items = PROJECTS.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) { return x.p.group === gi; });
      var wrap = el('div', 'group');
      var head = el('div', 'group-head');
      head.appendChild(el('h3', '', name));
      head.appendChild(el('span', 'mono small', items.length + (items.length === 1 ? ' project' : ' projects')));
      wrap.appendChild(head);
      items.forEach(function (x) {
        var b = el('button', 'proj');
        b.type = 'button';
        b.setAttribute('aria-pressed', x.i === S.sel ? 'true' : 'false');
        b.appendChild(el('span', 'yr', x.p.year));
        var info = el('span', 'info');
        info.appendChild(el('span', 't', x.p.title));
        info.appendChild(el('span', 'n', x.p.note));
        info.appendChild(el('span', 'tools', x.p.tools));
        b.appendChild(info);
        b.addEventListener('click', function () { S.sel = x.i; S.pstart = S.t; S.auto = false; render(true); });
        wrap.appendChild(b);
      });
      g.appendChild(wrap);
    });
  }

  function renderWorkItems() {
    var w = $('workItems');
    if (w._done) return;
    w._done = true;
    WORK_ITEMS.forEach(function (it) {
      var row = el('div', 'wi');
      row.appendChild(el('span', 'no', it[0]));
      var info = el('span', 'info');
      info.appendChild(el('span', 't', it[1]));
      info.appendChild(el('span', 'b', it[2]));
      info.appendChild(el('span', 'tools', it[3]));
      row.appendChild(info);
      w.appendChild(row);
    });
  }

  function renderReadout() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ro = $('readout');
    if (max <= 4) { ro.textContent = ''; return; }
    var p = Math.max(0, Math.min(1, window.scrollY / max)), f = Math.round(p * 16);
    ro.textContent = '[' + '='.repeat(f) + '.'.repeat(16 - f) + '] ' + String(Math.round(p * 100)).padStart(3, ' ') + '%';
  }

  function render(force) {
    if (force) { $('session')._sig = ''; $('blockLines')._sig = ''; }
    var compact = isCompact();
    var view = S.view;
    document.body.classList.toggle('has-view', !!view);
    $('home').hidden = !!view;
    ['projects', 'work', 'research'].forEach(function (v) { $(v).hidden = view !== v; });
    $('viewPrompt').hidden = !view;

    if (!view) {
      var tm = renderDump(compact);
      renderSession(tm);
      renderChoices($('choices'));
    } else {
      renderChoices($('choices2'));
      $('viewLabel').textContent = '~/' + view + ' $';
      renderLines($('blockLines'), S.blocks);
      if (view === 'projects') {
        renderGroups();
        var p = PROJECTS[S.sel];
        $('projTitle').textContent = 'TERMINAL · ' + p.key;
        $('projSource').href = p.href;
        var auto = $('autoBtn');
        auto.textContent = 'AUTO ' + (S.auto ? 'ON' : 'OFF');
        auto.setAttribute('aria-pressed', S.auto ? 'true' : 'false');
        var pl = script(p.key, S.t - S.pstart);
        if (pl.length && S.t % 10 < 5) pl[pl.length - 1] = Object.assign({}, pl[pl.length - 1], { t: (pl[pl.length - 1].t || '') + ' █' });
        renderLines($('projLines'), pl);
      } else if (view === 'work') {
        renderWorkItems();
        renderLines($('workLines'), script('run-check', (S.t - S.vstart) % 170));
      } else if (view === 'research') {
        renderLines($('plantLines'), script('greenhouse', (S.t - S.vstart) % 160));
      }
    }
    renderReadout();
  }

  // ---------- loop and events ----------

  function tick() {
    if (S.typing) {
      var k = Math.floor((S.t - S.typeStart) * 0.8);
      var input = S.view ? $('cmd2') : $('cmd');
      if (k > S.typing.length + 4) { var c = S.typing; S.typing = null; run(c); }
      else input.value = S.typing.slice(0, k);
    }
    S.t += 1;
    if (S.view === 'projects' && S.auto && S.t - S.pstart > 150) { S.sel = (S.sel + 1) % PROJECTS.length; S.pstart = S.t; }
    render(false);
  }

  ['cmd', 'cmd2'].forEach(function (id) {
    $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') run(e.target.value); });
  });
  document.querySelectorAll('[data-type]').forEach(function (b) {
    b.addEventListener('click', function () { typeCommand(b.getAttribute('data-type')); });
  });
  $('prevBtn').addEventListener('click', function () { S.sel = (S.sel - 1 + PROJECTS.length) % PROJECTS.length; S.pstart = S.t; render(true); });
  $('nextBtn').addEventListener('click', function () { S.sel = (S.sel + 1) % PROJECTS.length; S.pstart = S.t; render(true); });
  $('autoBtn').addEventListener('click', function () { S.auto = !S.auto; S.pstart = S.t; render(true); });

  // theme: follows the system setting until the visitor picks one
  var themeBtn = $('themeBtn');
  function setTheme(dark) {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    themeBtn.textContent = '[^M] ' + (dark ? 'LIGHT MODE' : 'DARK MODE');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0b0c0d' : '#ffffff');
  }
  var savedTheme = null;
  try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
  setTheme(savedTheme ? savedTheme === 'dark' : false);
  themeBtn.addEventListener('click', function () {
    var dark = document.documentElement.getAttribute('data-theme') !== 'dark';
    setTheme(dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  });

  // Enter, Escape or a click on the dump skips the intro
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === 'Escape') && $('promptWrap').hidden && !S.view) { skipIntro(); render(true); }
    if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) { e.preventDefault(); typeCommand('clear'); }
    if (e.ctrlKey && (e.key === 'm' || e.key === 'M')) { e.preventDefault(); themeBtn.click(); }
  });
  $('dump').addEventListener('click', function () { if ($('promptWrap').hidden) { skipIntro(); render(true); } });
  window.addEventListener('scroll', renderReadout, { passive: true });

  render(true);
  setInterval(tick, 70);
})();
