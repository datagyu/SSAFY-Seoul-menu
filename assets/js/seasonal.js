(() => {
  const colors = { blossom: '#FCE8EE', spring: '#E7F2DD', summer: '#DDF4EE', autumn: '#F6EBDD', winter: '#E5F1FA', christmas: '#EDF3E9', default: '#F7F5EF' };
  const preview = new URLSearchParams(location.search).get('theme');
  const koreaOffset = 9 * 60 * 60 * 1000;
  const dayMs = 24 * 60 * 60 * 1000;

  // Korea Astronomy and Space Science Institute calendar, in Korea time.
  const publishedDates = {
    2026: { autumn: 7, winter: 7 },
    2027: { autumn: 8, winter: 8 },
    2028: { autumn: 7, winter: 7 },
  };

  function solarLongitude(time) {
    // Meeus approximation used in NOAA's Solar Calculator.
    const t = (time - Date.UTC(2000, 0, 1, 12)) / (36525 * dayMs);
    const sin = degrees => Math.sin(degrees * Math.PI / 180);
    const meanLongitude = 280.46646 + t * (36000.76983 + 0.0003032 * t);
    const anomaly = 357.52911 + t * (35999.05029 - 0.0001537 * t);
    const correction = (1.914602 - t * (0.004817 + 0.000014 * t)) * sin(anomaly)
      + (0.019993 - 0.000101 * t) * sin(2 * anomaly)
      + 0.000289 * sin(3 * anomaly);
    const longitude = meanLongitude + correction - 0.00569 - 0.00478 * sin(125.04 - 1934.136 * t);
    return ((longitude % 360) + 360) % 360;
  }

  function termDay(year, month, name, longitude) {
    const publishedDay = publishedDates[year]?.[name];
    if (publishedDay !== undefined) return Date.UTC(year, month, publishedDay);
    // Sample at the following Korean midnight to find the day containing the term.
    for (let day = 1; day <= 15; day++) {
      const midnight = Date.UTC(year, month, day);
      if (solarLongitude(midnight + dayMs - koreaOffset) >= longitude) return midnight;
    }
    return Date.UTC(year, month, 7);
  }

  function monthWeekStart(year, month, week) {
    const first = new Date(Date.UTC(year, month, 1));
    const daysSinceMonday = (first.getUTCDay() + 6) % 7;
    return first.getTime() + ((week - 1) * 7 - daysSinceMonday) * dayMs;
  }

  function currentTheme(now) {
    const koreaTime = now + koreaOffset;
    const koreaDate = new Date(koreaTime);
    if (koreaDate.getUTCMonth() === 11) return 'christmas';
    const year = koreaDate.getUTCFullYear();
    if (koreaTime >= monthWeekStart(year, 2, 4) && koreaTime < monthWeekStart(year, 3, 3)) return 'blossom';
    if (koreaTime >= termDay(year, 10, 'winter', 225)) return 'winter';
    if (koreaTime >= termDay(year, 7, 'autumn', 135)) return 'autumn';
    if (koreaTime >= termDay(year, 4, 'summer', 45)) return 'summer';
    if (koreaTime >= termDay(year, 1, 'spring', 315)) return 'spring';
    return 'winter';
  }

  function applyTheme() {
    const active = Object.hasOwn(colors, preview) ? preview : currentTheme(Date.now());
    if (active === 'default') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = active;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors[active]);
  }

  applyTheme();
  setInterval(applyTheme, 60000);
  document.addEventListener('visibilitychange', applyTheme);
})();
