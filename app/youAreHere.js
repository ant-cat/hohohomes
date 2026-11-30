// "You are here": a blue dot with a soft halo for how sure the phone is, so after the map jumps
// to your spot you can see which house you're standing by. Blue so it never looks like a light.
// Once you've shared your location it follows you while the app is open, and pauses when the
// tab is hidden so it doesn't drain the battery.

const EARTH = 40075016.686; // meters around the equator

function metersPerPixel(lat, zoom) {
  // MapLibre draws the world 512 px wide at zoom 0.
  return (EARTH * Math.cos((lat * Math.PI) / 180)) / (512 * 2 ** zoom);
}

export function createYouAreHere(lib, map) {
  let marker = null;
  let el = null;
  let halo = null;
  let fix = null; // { lng, lat, accuracy }
  let watchId = null;
  let wanted = false; // keep following you once you've shared your location

  function sizeHalo() {
    if (!fix || !halo) return;
    const px = (2 * (fix.accuracy || 0)) / metersPerPixel(fix.lat, map.getZoom());
    // Under the dot it adds nothing; past a city block it's just a blue wash, so keep it in reason.
    if (!(px > 28)) {
      halo.style.opacity = "0";
      return;
    }
    const d = Math.min(px, 420);
    halo.style.width = halo.style.height = `${d}px`;
    halo.style.opacity = "1";
  }

  function draw() {
    if (!fix) return;
    if (!marker) {
      el = document.createElement("div");
      el.className = "you-here arriving";
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", "You are here");
      halo = document.createElement("span");
      halo.className = "you-halo";
      const ring = document.createElement("span");
      ring.className = "you-ring";
      const dot = document.createElement("span");
      dot.className = "you-dot";
      el.append(halo, ring, dot);
      el.addEventListener("animationend", (e) => {
        if (e.animationName === "youbloom") el.classList.remove("arriving");
      });
      marker = new lib.Marker({ element: el, anchor: "center" }).setLngLat([fix.lng, fix.lat]).addTo(map);
      map.on("zoom", sizeHalo);
    } else marker.setLngLat([fix.lng, fix.lat]);
    sizeHalo();
  }

  function take(pos) {
    const c = pos && pos.coords;
    if (!c || !Number.isFinite(c.latitude) || !Number.isFinite(c.longitude)) return;
    fix = { lng: c.longitude, lat: c.latitude, accuracy: c.accuracy || 0 };
    draw();
  }

  function watch() {
    if (watchId != null || !wanted || document.hidden || !navigator.geolocation) return;
    watchId = navigator.geolocation.watchPosition(
      take,
      (err) => {
        // Location turned off: stop asking. Anything else (a slow fix): keep the last dot and carry on.
        if (err && err.code === 1) stop();
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 }
    );
  }

  function unwatch() {
    if (watchId != null && navigator.geolocation) navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }

  function onVisibility() {
    if (document.hidden) unwatch();
    else watch();
  }
  document.addEventListener("visibilitychange", onVisibility);

  function stop() {
    wanted = false;
    unwatch();
  }

  return {
    // A fresh fix from a tap: show it now and keep following from here on.
    show(pos) {
      take(pos);
      if (!fix) return;
      wanted = true;
      watch();
    },
    get() {
      return fix;
    },
    destroy() {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      map.off("zoom", sizeHalo);
      if (marker) marker.remove();
      marker = null;
    },
  };
}
