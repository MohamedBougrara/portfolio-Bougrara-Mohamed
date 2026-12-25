// etude.js — études de cas : bouton « Partager », bascule de versions,
// moments forts d'une vidéo, blocs repliés.
// Sur téléphone, la feuille de partage du système ; ailleurs, le lien est
// copié et le bouton le dit. Sans JavaScript, le bouton reste caché.
(function () {
    'use strict';
    // Bascule entre deux versions d'une meme figure : sans JavaScript, les
    // deux restent affichees l'une sous l'autre.
    document.querySelectorAll('.e-versions').forEach(function (bloc) {
        var seg = bloc.querySelector('.e-seg');
        var boutons = seg.querySelectorAll('button');
        function montrer(id) {
            boutons.forEach(function (b) {
                var actif = b.getAttribute('data-version') === id;
                b.setAttribute('aria-pressed', actif ? 'true' : 'false');
                document.getElementById(b.getAttribute('data-version')).hidden = !actif;
            });
        }
        seg.hidden = false;
        boutons.forEach(function (b) {
            b.addEventListener('click', function () { montrer(b.getAttribute('data-version')); });
        });
        montrer(boutons[0].getAttribute('data-version'));
    });

    // Moments forts d'une video : un bouton la lance a cet instant. Le fichier
    // n'est charge qu'au premier clic (preload="none").
    document.querySelectorAll('.e-chapitres').forEach(function (bloc) {
        var film = document.getElementById(bloc.getAttribute('data-film'));
        if (!film) return;
        bloc.hidden = false;
        bloc.querySelectorAll('button').forEach(function (b) {
            b.addEventListener('click', function () {
                var aller = function () { film.currentTime = parseFloat(b.getAttribute('data-t')); };
                if (film.readyState > 0) aller();
                else film.addEventListener('loadedmetadata', aller, { once: true });
                var lecture = film.play();
                if (lecture) lecture.catch(function () {});
            });
        });
    });

    // Un lien vers un bloc replie l'ouvre, meme si l'adresse ne change pas.
    function ouvrirPli(id) {
        var d = id && document.getElementById(id);
        if (d && d.tagName === 'DETAILS') d.open = true;
    }
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function () { ouvrirPli(a.getAttribute('href').slice(1)); });
    });
    window.addEventListener('hashchange', function () { ouvrirPli(location.hash.slice(1)); });
    ouvrirPli(location.hash.slice(1));

    document.querySelectorAll('.e-partage').forEach(function (b) {
        b.hidden = false;
        var lib = b.querySelector('.e-partage-lib');
        var initial = lib.textContent;
        b.addEventListener('click', function () {
            var url = location.href.split('#')[0];
            var titre = document.title;
            if (navigator.share && matchMedia('(pointer: coarse)').matches) {
                navigator.share({ title: titre, url: url }).catch(function () {});
                return;
            }
            var fait = function () {
                lib.textContent = b.getAttribute('data-copie');
                b.setAttribute('data-etat', 'copie');
                setTimeout(function () { lib.textContent = initial; b.removeAttribute('data-etat'); }, 2400);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(url).then(fait, function () { prompt(b.getAttribute('data-copier'), url); });
            } else {
                prompt(b.getAttribute('data-copier'), url);
            }
        });
    });
})();
