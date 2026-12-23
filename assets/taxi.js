// Seoul regular (중형) taxi meter. Source: Seoul Metropolitan Government fare table,
// effective 2023-02-01 04:00, page modified 2026-10-14, checked 2026-12-23.
var SEOUL_TAXI = {
  source: 'https://news.seoul.go.kr/traffic/archives/1659', effective: '2023-02-01', checked: '2026-12-23',
  baseM: 1600, distM: 131, timeS: 30, slowKmh: 15.72, outOfCity: 0.2, movingKmh: 30,
  bands: { day: { base: 4800, unit: 100 }, night20: { base: 5800, unit: 120 }, night40: { base: 6700, unit: 140 } }
};

function taxiBand(hour) {
  if (hour >= 23 || hour < 2) return 'night40';
  if (hour === 22 || (hour >= 2 && hour < 4)) return 'night20';
  return 'day';
}

// Meter adds one unit after each full 131 m past 1.6 km and after each full 30 s in slow traffic.
function taxiFare(km, slowMin, hour, outOfCity) {
  var T = SEOUL_TAXI, m = Math.round(km * 1000), s = Math.round(slowMin * 60);
  var distUnits = Math.max(0, Math.floor((m - T.baseM) / T.distM)), timeUnits = Math.max(0, Math.floor(s / T.timeS));
  var b = T.bands[taxiBand(hour)], d = T.bands.day, n = distUnits + timeUnits;
  var meter = b.base + n * b.unit;
  // shortcut: out-of-city 20% is added on the daytime meter so night+out stays within the official 60% cap; upgrade if Seoul publishes the exact meter rule
  var extra = outOfCity ? Math.round(T.outOfCity * (d.base + n * d.unit)) : 0;
  return { band: taxiBand(hour), base: b.base, dist: distUnits * b.unit, time: timeUnits * b.unit, extra: extra,
           total: Math.round((meter + extra) / 10) * 10 };
}

// Map apps give distance and ride time; assume ~30 km/h when moving and count the rest as slow time.
function slowMinutes(km, rideMin) { return Math.max(0, rideMin - km / SEOUL_TAXI.movingKmh * 60); }

if (typeof module !== 'undefined') module.exports = { SEOUL_TAXI: SEOUL_TAXI, taxiBand: taxiBand, taxiFare: taxiFare, slowMinutes: slowMinutes };

if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', function () {
  var f = document.getElementById('taxi'); if (!f) return;
  var L = JSON.parse(document.getElementById('taxi-i18n').textContent);
  var won = function (n) { return '₩' + n.toLocaleString('en-US'); };
  function run() {
    var km = parseFloat(f.km.value) || 0, min = parseFloat(f.min.value) || 0, hour = parseInt(f.hour.value, 10), out = f.out.checked;
    var r = taxiFare(km, slowMinutes(km, min), hour, out), low = taxiFare(km, 0, hour, out);
    document.getElementById('taxi-total').textContent = won(r.total);
    document.getElementById('taxi-range').textContent = L.range.replace('{low}', won(low.total)).replace('{high}', won(r.total));
    document.getElementById('taxi-lines').innerHTML = [
      [L.base, r.base], [L.dist, r.dist], [L.time, r.time], [L.out, r.extra]
    ].map(function (x) { return '<tr><th>' + x[0] + '</th><td>' + won(x[1]) + '</td></tr>'; }).join('') +
      '<tr><th>' + L.bandName + '</th><td>' + L.bands[r.band] + '</td></tr>';
  }
  f.addEventListener('input', run); run();
});
