/* Lakehorse Radio: one big screen, and small ones for the rest.
 *
 * The big screen shows one source and the small screens show the rest. Tap a
 * small one and the two trade places, which is why this is a swap and not a menu:
 * the source that leaves the big screen goes exactly where the new one came from.
 *
 * It sits on top of the shell rather than inside it. shell.js still opens and
 * closes windows, and a script can still open its own (the setup form does);
 * this file watches the windows' hidden attribute and keeps two promises: only
 * one is open, and there always is one. Closing a source brings the player back.
 *
 * Pure helpers first (tested without a page), then attach().
 */
(function (root) {
  'use strict';

  var HOME = 'win-player';

  // Pure: { main, slots } after `id` comes to the big screen.
  function swap(state, id) {
    if (id === state.main || state.slots.indexOf(id) < 0) return state;
    return { main: id, slots: state.slots.map(function (s) { return s === id ? state.main : s; }) };
  }

  // Pure: the source after `main`, in a fixed order, so stepping visits them all.
  function following(order, main) {
    return order[(order.indexOf(main) + 1) % order.length];
  }

  function attach(doc, shell, Observer) {
    var icons = Array.prototype.slice.call(doc.querySelectorAll('.icons .icon[data-open]'));
    var order = icons.map(function (b) { return b.dataset.open; });
    var state = { main: HOME, slots: order.filter(function (id) { return id !== HOME; }) };

    function show() {
      icons.forEach(function (b) {
        b.hidden = b.dataset.open === state.main;
        b.style.order = String(state.slots.indexOf(b.dataset.open));
        b.style.setProperty('--slot', b.style.order);   // the wear belongs to the glass, not the source
      });
    }

    function settle() {
      var open = order.filter(function (id) { return !doc.getElementById(id).hidden; });
      var fresh = open.filter(function (id) { return id !== state.main; });
      if (fresh.length) {
        var leaving = state.main;
        state = swap(state, fresh[0]);
        show();
        shell.close(leaving);
      } else if (!open.length) {
        shell.open(HOME);
        state = swap(state, HOME);
        show();
      }
    }

    var watch = new Observer(settle);
    order.forEach(function (id) { watch.observe(doc.getElementById(id), { attributes: true, attributeFilter: ['hidden'] }); });
    show();
    settle();
    return { next: function () { shell.open(following(order, state.main)); }, state: function () { return state; } };
  }

  var exported = { swap: swap, following: following, attach: attach, next: function () {} };
  if (typeof document !== 'undefined' && document.querySelector && document.querySelector('.icons') && root.LakehorseShell) {
    exported.next = attach(document, root.LakehorseShell, root.MutationObserver).next;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
  else root.LakehorseSwap = exported;
})(typeof window !== 'undefined' ? window : globalThis);
