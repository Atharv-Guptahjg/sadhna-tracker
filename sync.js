/* Firebase sign-in and sync. Presents the same small storage interface the app uses. */
(function () {
  var cfg = window.FIREBASE_CONFIG;
  if (!cfg) return; // not set up yet: the app saves on this device only
  var V = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
  var box, note;
  function overlay(text, button, action) {
    if (!box) {
      box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;z-index:20;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;padding:24px;text-align:center;background:var(--bg)';
      document.body.appendChild(box);
    }
    box.textContent = '';
    note = document.createElement('p'); note.textContent = text; box.appendChild(note);
    if (button) { var b = document.createElement('button'); b.className = 'pri'; b.textContent = button; b.onclick = action; box.appendChild(b); }
  }
  function close() { if (box) { box.remove(); box = null; } }
  var never = new Promise(function () {});

  var ready = Promise.all([import(V + 'app.js'), import(V + 'auth.js'), import(V + 'firestore.js')]).then(function (m) {
    var A = m[1], F = m[2];
    var app = m[0].initializeApp(cfg);
    var auth = A.getAuth(app);
    var store = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
    return new Promise(function (resolve) {
      var done = false;
      A.onAuthStateChanged(auth, function (user) {
        if (!user) {
          if (done) { location.reload(); return; }
          var signIn = function () {
            A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(function (e) {
              overlay('Sign-in failed (' + e.code + '). साइन-इन नहीं हुआ।', 'Try again / दोबारा', signIn);
            });
          };
          overlay('साधना ट्रैकर — सिंक के लिए साइन इन करें / Sign in to sync', 'Sign in with Google', signIn);
          return;
        }
        close();
        if (done) return;
        done = true;
        var out = document.createElement('button');
        out.textContent = 'Sign out';
        out.onclick = function () { A.signOut(auth); };
        document.querySelector('header').appendChild(out);
        resolve({ F: F, store: store, uid: user.uid });
      });
    });
  }).catch(function (e) {
    console.error(e);
    overlay('Could not load sync. Check your internet. / इंटरनेट जाँचें।', 'Reload', function () { location.reload(); });
    return never;
  });

  function collection(r) {
    var F = r.F, ref = F.collection(r.store, 'users', r.uid, 'docs');
    function failed(e) {
      console.error(e);
      var el = document.getElementById('sync');
      if (el) el.textContent = 'Sync failed (' + e.code + '). Take a backup from Settings.';
    }
    // Firestore queues writes while offline, so do not wait for the server here.
    function put(id, data, merge) { F.setDoc(F.doc(ref, id), data, { merge: merge }).catch(failed); return Promise.resolve(); }
    return {
      limit: function () {
        return { onSnapshot: function (next, error) {
          return F.onSnapshot(ref, { includeMetadataChanges: true }, function (q) {
            next({ metadata: q.metadata, docs: q.docs.map(function (d) { return { id: d.id, data: function () { return d.data(); } }; }) });
          }, error);
        } };
      },
      doc: function (id) {
        return {
          // month logs always merge, so two devices do not overwrite each other's days
          set: function (data) { return put(id, data, id !== 'config'); },
          update: function (patch) { return put(id, patch, true); }
        };
      }
    };
  }

  window.claude = { use: function (name) {
    if (name === 'db') return ready.then(function (r) { return { collection: function () { return collection(r); } }; });
    if (name === 'user') return ready.then(function (r) { return { id: function () { return Promise.resolve(r.uid); } }; });
    return Promise.resolve(null);
  } };
})();
