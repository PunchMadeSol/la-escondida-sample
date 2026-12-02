// DEMO ordering flow. Everything runs in the browser; nothing is sent anywhere.
(function () {
  var NAMES = window.ORDER_NAMES, cart = {};
  var $ = function (id) { return document.getElementById(id); };
  var lang = function () { return document.documentElement.lang === 'es' ? 1 : 0; };
  var money = function (n) { return '$' + n.toFixed(2); };
  var items = document.querySelectorAll('.items li');

  function render() {
    var list = $('cartList'), total = 0, n = 0, unp = 0;
    list.innerHTML = '';
    items.forEach(function (li) {
      var id = li.dataset.id, q = cart[id] || 0, p = parseFloat(li.dataset.price), priced = !isNaN(p);
      li.querySelector('output').textContent = q;
      li.classList.toggle('has', q > 0);
      if (q > 0) {
        n += q; if (priced) total += q * p; else unp += q;
        var r = document.createElement('li');
        r.innerHTML = '<span>' + q + ' \u00d7 ' + NAMES[id][lang()] + '</span><b>' + (priced ? money(q * p) : (lang() ? 'al recoger' : 'at pickup')) + '</b>';
        list.appendChild(r);
      }
    });
    $('cartEmpty').hidden = n > 0;
    $('subtotal').textContent = money(total);
    var un = $('unpricedNote'); un.hidden = !unp;
    un.textContent = unp ? (lang() ? ('+ ' + unp + ' platillo(s) sin precio publicado \u2013 el precio se confirma al recoger.') : ('+ ' + unp + ' item(s) without a posted price \u2013 price confirmed at pickup.')) : '';
    return { n: n, total: total, unp: unp };
  }
  items.forEach(function (li) {
    li.querySelector('.plus').addEventListener('click', function () { cart[li.dataset.id] = Math.min(20, (cart[li.dataset.id] || 0) + 1); render(); });
    li.querySelector('.minus').addEventListener('click', function () { cart[li.dataset.id] = Math.max(0, (cart[li.dataset.id] || 0) - 1); render(); });
  });

  // pickup slots: today, every 15 min between now+20min and closing (9:00 PM); opens 8:00 AM
  function fmt(d) { var h = d.getHours(), m = d.getMinutes(), ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + (m < 10 ? '0' : '') + m + ' ' + ap; }
  function slots() {
    var sel = $('pickup'), now = new Date(), d = new Date(now.getTime() + 20 * 60000);
    d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0);
    var open = new Date(now); open.setHours(8, 0, 0, 0);
    var close = new Date(now); close.setHours(21, 0, 0, 0);
    var tomorrow = false;
    if (d > close) { tomorrow = true; d = new Date(open.getTime() + 86400000); close = new Date(close.getTime() + 86400000); }
    else if (d < open) d = open;
    var es = lang(); sel.innerHTML = '';
    var first = document.createElement('option');
    first.value = 'asap'; first.textContent = tomorrow ? (es ? 'Ma\u00f1ana a las 8:00 AM' : 'Tomorrow at 8:00 AM') : (es ? 'Lo antes posible (~20 min)' : 'As soon as possible (~20 min)');
    if (!tomorrow) sel.appendChild(first);
    var count = 0;
    for (; d <= close && count < 60; d = new Date(d.getTime() + 15 * 60000), count++) {
      var o = document.createElement('option'); o.value = fmt(d); o.textContent = (tomorrow ? (es ? 'Ma\u00f1ana ' : 'Tomorrow ') : '') + fmt(d); sel.appendChild(o);
    }
  }
  slots();
  document.addEventListener('langchange', function () { var v = $('pickup').value; slots(); $('pickup').value = v; render(); });

  var errs = { en: { empty: 'Add at least one item to your order.', name: 'Please enter your name.', phone: 'Please enter a phone number.' },
               es: { empty: 'Agregue al menos un platillo a su pedido.', name: 'Por favor escriba su nombre.', phone: 'Por favor escriba un tel\u00e9fono.' } };
  $('orderForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var s = render(), L = errs[lang() ? 'es' : 'en'], err = $('formErr'), msg = '';
    var name = $('custName').value.trim(), phone = $('custPhone').value.replace(/\D/g, '');
    if (!s.n) msg = L.empty; else if (!name) msg = L.name; else if (phone.length < 7) msg = L.phone;
    err.hidden = !msg; err.textContent = msg;
    if (msg) return;
    var sum = $('cfSum'); sum.innerHTML = '';
    items.forEach(function (li) {
      var q = cart[li.dataset.id] || 0;
      var pp = parseFloat(li.dataset.price);
      if (q) { var r = document.createElement('div'); r.innerHTML = '<span>' + q + ' \u00d7 ' + NAMES[li.dataset.id][lang()] + '</span><b>' + (isNaN(pp) ? (lang() ? 'al recoger' : 'at pickup') : money(q * pp)) + '</b>'; sum.appendChild(r); }
    });
    var t = document.createElement('div'); t.className = 'cf-total';
    t.innerHTML = '<span>' + (lang() ? 'Subtotal (platillos con precio)' : 'Subtotal (priced items)') + '</span><b>' + money(s.total) + '</b>'; sum.appendChild(t);
    if (s.unp) { var u = document.createElement('p'); u.className = 'small'; u.textContent = lang() ? 'Los platillos sin precio se confirman al recoger. Se pagan en el mostrador.' : 'Items without a posted price are confirmed at pickup. Pay at the counter.'; sum.appendChild(u); }
    var sel = $('pickup'); $('cfPick').textContent = sel.options[sel.selectedIndex].textContent;
    $('cfName').textContent = name;
    $('confirm').hidden = false; $('cfClose').focus();
  });
  $('cfClose').addEventListener('click', function () { $('confirm').hidden = true; });
  render();
})();
