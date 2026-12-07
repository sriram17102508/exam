import { NextRequest, NextResponse } from "next/server";

function extractPublicClientIp(req: NextRequest): string | null {
  const candidates = [
    req.headers.get("x-nf-client-connection-ip"),
    req.headers.get("x-forwarded-for")?.split(",")[0],
    req.headers.get("x-real-ip"),
  ];
  for (const raw of candidates) {
    const ip = (raw || "").trim();
    if (!ip) continue;
    if (
      ip === "127.0.0.1" ||
      ip === "::1" ||
      ip.startsWith("10.") ||
      ip.startsWith("192.168.") ||
      ip.startsWith("172.16.") ||
      ip.startsWith("::ffff:127.")
    ) {
      continue;
    }
    return ip;
  }
  return null;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const latStr = searchParams.get("lat");
  const lngStr = searchParams.get("lng");
  const ipFallback = searchParams.get("ip") === "true";

  if (ipFallback) {
    const clientIp = extractPublicClientIp(req);
    const ipPath = clientIp ? encodeURIComponent(clientIp) : "";
    const ipProviders: Array<{
      url: string;
      extract: (d: Record<string, any>) => { lat: number; lng: number; parts: string[]; city?: string } | null;
    }> = [
      {
        url: clientIp ? `https://ipwho.is/${ipPath}` : "https://ipwho.is/",
        extract: (d) =>
          d.success !== false && typeof d.latitude === "number" && typeof d.longitude === "number"
            ? { lat: d.latitude, lng: d.longitude, parts: [d.city, d.region, d.country].filter(Boolean), city: d.city }
            : null,
      },
      {
        url: clientIp ? `https://get.geojs.io/v1/ip/geo/${ipPath}.json` : "https://get.geojs.io/v1/ip/geo.json",
        extract: (d) => {
          const lat = Number(d.latitude);
          const lng = Number(d.longitude);
          return !Number.isNaN(lat) && !Number.isNaN(lng) && (lat !== 0 || lng !== 0)
            ? { lat, lng, parts: [d.city, d.region, d.country].filter(Boolean), city: d.city }
            : null;
        },
      },
      {
        url: clientIp ? `https://ipapi.co/${ipPath}/json/` : "https://ipapi.co/json/",
        extract: (d) =>
          typeof d.latitude === "number" && typeof d.longitude === "number"
            ? { lat: d.latitude, lng: d.longitude, parts: [d.city, d.region, d.country_name].filter(Boolean), city: d.city }
            : null,
      },
    ];

    for (const provider of ipProviders) {
      try {
        const res = await fetch(provider.url, {
          headers: { "User-Agent": "StudyCenterProctor/1.0", Accept: "application/json" },
          signal: AbortSignal.timeout(3500),
        });
        if (!res.ok) continue;
        const data = await res.json();
        const parsed = provider.extract(data || {});
        if (parsed) {
          const address = parsed.parts.join(", ") || "Detected Network Location";
          return NextResponse.json({
            available: true,
            latitude: parsed.lat,
            longitude: parsed.lng,
            address,
            shortAddress: parsed.city || parsed.parts[0] || "Current City",
            source: "ip",
          });
        }
      } catch {
        // try next IP geolocation provider
      }
    }

    // Graceful non-5xx response so headless/offline clients do not trigger 503 network errors
    return NextResponse.json({ available: false, error: "IP geolocation unavailable", source: "unavailable" });
  }

  const lat = Number(latStr);
  const lng = Number(lngStr);

  if (!latStr || !lngStr || Number.isNaN(lat) || Number.isNaN(lng)) {
    return NextResponse.json({ error: "Invalid lat/lng query parameters" }, { status: 400 });
  }

  // Primary reverse geocoding via OpenStreetMap Nominatim
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}&zoom=16&addressdetails=1`,
      {
        headers: {
          "User-Agent": "StudyCenterProctor/1.0 (contact@studycenter.edu)",
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(5000),
      }
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const shortParts = [
        addr.suburb || addr.neighbourhood || addr.village || addr.town || addr.city_district,
        addr.city || addr.town || addr.state_district || addr.county,
        addr.state,
      ].filter(Boolean);
      const uniqueShort = Array.from(new Set(shortParts));
      const fullAddress =
        data.display_name ||
        uniqueShort.join(", ") ||
        `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      const shortAddress =
        uniqueShort.slice(0, 2).join(", ") ||
        fullAddress.split(",").slice(0, 2).join(",").trim();

      return NextResponse.json({
        latitude: lat,
        longitude: lng,
        address: fullAddress,
        shortAddress,
        source: "gps",
      });
    }
  } catch {
    // fall through to backup provider
  }

  // Backup reverse geocoding via BigDataCloud
  try {
    const backup = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
        lat
      )}&longitude=${encodeURIComponent(lng)}&localityLanguage=en`,
      { signal: AbortSignal.timeout(4500) }
    );
    if (backup.ok) {
      const data = await backup.json();
      const parts = [
        data.locality,
        data.city,
        data.principalSubdivision,
        data.countryName,
      ].filter(Boolean);
      const uniqueParts = Array.from(new Set(parts));
      const fullAddress = uniqueParts.join(", ") || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      return NextResponse.json({
        latitude: lat,
        longitude: lng,
        address: fullAddress,
        shortAddress: uniqueParts.slice(0, 2).join(", ") || fullAddress,
        source: "gps",
      });
    }
  } catch {
    // ignore offline fallback
  }

  const fallbackCoord = `${Math.abs(lat).toFixed(5)}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(lng).toFixed(5)}° ${lng >= 0 ? "E" : "W"}`;
  return NextResponse.json({
    latitude: lat,
    longitude: lng,
    address: fallbackCoord,
    shortAddress: fallbackCoord,
    source: "gps",
  });
}
