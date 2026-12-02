"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import {
  MapPin,
  Navigation,
  ShieldCheck,
  Clock,
  AlertCircle,
  CheckCircle2,
  Crosshair,
  Route,
  Building,
  ExternalLink,
  RefreshCw,
  Map as MapIcon,
  Satellite,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Child } from "@/types";

const DEFAULT_CANDIDATE: Child = {
  id: "cand-default",
  name: "Karthik Raja",
  avatarUrl: "/avatars/candidate.png",
  deviceName: "Karthik's Exam Terminal",
  connectionStatus: "online",
  batteryLevel: 98,
  schoolName: "Chennai Central Exam Academy",
  age: 24,
  grade: "TNPSC Group 1",
  parentId: "usr-01",
  parentName: "Examination Control Board",
  deviceId: "ak-2025",
  lastActive: "Just now",
  locationStatus: "active",
  consentStatus: "granted",
  currentLocation: {
    latitude: 13.0827,
    longitude: 80.2707,
    address: "Chennai Central Exam Academy, Tamil Nadu, India",
    lastUpdated: "Waiting for GPS...",
    source: "default",
  },
};

function formatLat(lat: number): string {
  return `${Math.abs(lat).toFixed(5)}° ${lat >= 0 ? "N" : "S"}`;
}

function formatLng(lng: number): string {
  return `${Math.abs(lng).toFixed(5)}° ${lng >= 0 ? "E" : "W"}`;
}

export default function LocationModulePage() {
  const {
    childrenList,
    sessions,
    activeSession,
    serverAccounts,
    serverTelemetry,
    liveLocation,
    locationError,
    requestLocationAccess,
  } = useStore();

  const activeLiveSession = sessions.find((s) => s.status === "active") || activeSession || null;

  // Deduplicate children list by name and id - NO DUPLICATE DATAS:
  const uniqueChildren = Array.from(
    new Map(childrenList.map((c) => [c.name.trim().toLowerCase(), c])).values()
  );

  const [selectedChildId, setSelectedChildId] = useState(
    activeLiveSession?.childId || uniqueChildren[0]?.id || ""
  );
  const [mapType, setMapType] = useState<"m" | "k">("m"); // 'm' = Google Map, 'k' = Satellite
  const [zoom, setZoom] = useState<number>(16);
  const [isLocating, setIsLocating] = useState(false);
  const [waypoints, setWaypoints] = useState<
    Array<{ time: string; location: string; coords: string; status: string }>
  >([]);

  useEffect(() => {
    if (activeLiveSession?.childId) {
      setSelectedChildId(activeLiveSession.childId);
    } else if (uniqueChildren.length > 0 && !uniqueChildren.some((c) => c.id === selectedChildId)) {
      setSelectedChildId(uniqueChildren[0].id);
    }
  }, [activeLiveSession, uniqueChildren, selectedChildId]);

  const handleRefreshGPS = useCallback(
    async (nameHint?: string) => {
      setIsLocating(true);
      try {
        await requestLocationAccess(nameHint);
      } finally {
        setIsLocating(false);
      }
    },
    [requestLocationAccess]
  );

  const remoteLocEntry =
    serverTelemetry[selectedChildId]?.location ||
    serverAccounts.find((a) => a.id === selectedChildId)?.currentLocation ||
    Object.values(serverTelemetry).find((t: any) => t?.location)?.location ||
    null;

  // Automatically fetch accurate browser GPS location on mount if not yet captured or received from remote candidate
  useEffect(() => {
    if (!liveLocation && !remoteLocEntry) {
      void handleRefreshGPS(activeLiveSession?.childName || uniqueChildren[0]?.name);
    }
  }, [liveLocation, remoteLocEntry, activeLiveSession?.childName, uniqueChildren, handleRefreshGPS]);

  // Append real GPS coordinate updates to today's verified waypoints log
  useEffect(() => {
    if (!liveLocation) return;
    const coordStr = `${formatLat(liveLocation.latitude)}, ${formatLng(liveLocation.longitude)}`;
    setWaypoints((prev) => {
      if (prev.length > 0 && prev[0].coords === coordStr) return prev;
      const entry = {
        time: liveLocation.lastUpdated,
        location: liveLocation.shortAddress || liveLocation.address,
        coords: coordStr,
        status:
          liveLocation.source === "gps"
            ? `Verified Live GPS (±${liveLocation.accuracy}m)`
            : "Approximate Network Location",
      };
      return [entry, ...prev].slice(0, 6);
    });
  }, [liveLocation]);

  const matchedChild = uniqueChildren.find((c) => c.id === selectedChildId) || uniqueChildren[0];
  const baseChild: Child = activeLiveSession
    ? {
        id: activeLiveSession.childId,
        name: activeLiveSession.childName || "Karthik Raja",
        avatarUrl: activeLiveSession.childAvatar || "/avatars/candidate.png",
        deviceName: `${(activeLiveSession.childName || "Candidate").split(" ")[0]}'s Exam Terminal`,
        connectionStatus: "online" as const,
        batteryLevel: 98,
        schoolName: "Chennai Central Exam Academy",
        age: 24,
        grade: "TNPSC Group 1",
        parentId: "usr-01",
        parentName: "Examination Control Board",
        deviceId: "ak-2025",
        lastActive: "Just now",
        locationStatus: "active" as const,
        consentStatus: "granted" as const,
        currentLocation: {
          latitude: liveLocation?.latitude ?? 13.0827,
          longitude: liveLocation?.longitude ?? 80.2707,
          address: liveLocation?.address || "Locating via Google Maps & GPS...",
          lastUpdated: liveLocation?.lastUpdated || "Checking...",
          accuracy: liveLocation?.accuracy,
          source: liveLocation?.source || "default",
        },
      }
    : matchedChild || DEFAULT_CANDIDATE;

  // Prefer selected candidate's remote relayed/captured GPS telemetry whenever available
  const effectiveLoc = remoteLocEntry || liveLocation;
  const currentLat = effectiveLoc?.latitude ?? baseChild.currentLocation?.latitude ?? 13.0827;
  const currentLng = effectiveLoc?.longitude ?? baseChild.currentLocation?.longitude ?? 80.2707;
  const currentAddress =
    effectiveLoc?.address ||
    baseChild.currentLocation?.address ||
    `${formatLat(currentLat)}, ${formatLng(currentLng)}`;
  const currentShortAddress =
    effectiveLoc?.shortAddress ||
    currentAddress.split(",").slice(0, 2).join(",").trim() ||
    currentAddress;
  const currentUpdated = effectiveLoc?.lastUpdated || baseChild.currentLocation?.lastUpdated || "Just now";
  const currentAccuracy = effectiveLoc?.accuracy ?? baseChild.currentLocation?.accuracy;
  const locationSource =
    effectiveLoc?.source ||
    (effectiveLoc?.isGps ? "gps" : undefined) ||
    baseChild.currentLocation?.source ||
    "default";

  // Build Google Maps Embed URL (supports optional API key if provided, otherwise standard interactive embed)
  const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const googleMapsEmbedUrl = googleMapsApiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(
        googleMapsApiKey
      )}&q=${currentLat},${currentLng}&zoom=${zoom}&maptype=${mapType === "k" ? "satellite" : "roadmap"}`
    : `https://maps.google.com/maps?q=${currentLat},${currentLng}&t=${mapType}&z=${zoom}&ie=UTF8&iwloc=&output=embed`;

  const openGoogleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${currentLat},${currentLng}`;

  const safeZones = [
    {
      name: currentShortAddress || baseChild.schoolName || "Authorized Examination Area",
      radius: currentAccuracy ? `±${currentAccuracy}m GPS` : "500m",
      type: locationSource === "gps" ? "Live GPS Verified" : "Exam Zone",
      icon: Building,
    },
    {
      name: baseChild.schoolName || "Authorized Exam Center",
      radius: "500m",
      type: "Primary Center",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17345C] tracking-tight">
              Google Maps Live Geolocation
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>
                {locationSource === "gps"
                  ? "Live GPS Connected"
                  : locationSource === "ip"
                    ? "Network Location"
                    : "Locating..."}
              </span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time Google Maps view &amp; live browser GPS telemetry for authorized examination proctoring.
          </p>
        </div>

        {/* Map View & GPS Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRefreshGPS(baseChild.name)}
            disabled={isLocating}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors disabled:opacity-60"
          >
            {isLocating ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Crosshair className="w-3.5 h-3.5" />
            )}
            <span>{isLocating ? "Getting GPS..." : "Locate Me (Live GPS)"}</span>
          </button>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 shadow-xs">
            <button
              type="button"
              onClick={() => setMapType("m")}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                mapType === "m" ? "bg-[#17345C] text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map</span>
            </button>
            <button
              type="button"
              onClick={() => setMapType("k")}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                mapType === "k" ? "bg-[#17345C] text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Satellite className="w-3.5 h-3.5" />
              <span>Satellite</span>
            </button>
          </div>

          <a
            href={openGoogleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs transition-colors"
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
          </a>
        </div>
      </div>

      {locationError && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{locationError}</span>
          </div>
          <button
            type="button"
            onClick={() => void handleRefreshGPS(baseChild.name)}
            className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] shrink-0 transition-colors"
          >
            Retry GPS Permission
          </button>
        </div>
      )}

      {/* Main Grid: Google Maps View (2/3) + Telemetry & Safe Zones (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Google Maps Container */}
        <div className="lg:col-span-2 bg-slate-900 rounded-3xl overflow-hidden shadow-xl border border-slate-800 relative flex flex-col justify-between min-h-[540px]">
          {/* Top Map HUD Controls */}
          <div className="p-3 sm:p-4 bg-white/95 backdrop-blur-md border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 z-20">
            <div className="flex items-center gap-2.5 text-slate-900 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="font-extrabold text-xs sm:text-sm block leading-tight truncate">
                  {baseChild.name}&apos;s Device
                </span>
                <span className="text-[11px] text-slate-600 font-medium block truncate max-w-md" title={currentAddress}>
                  {currentAddress}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="inline-flex items-center gap-1 bg-slate-100 rounded-xl p-1 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(5, z - 1))}
                  className="p-1 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono font-bold text-slate-700 px-1.5">
                  {zoom}x
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(20, z + 1))}
                  className="p-1 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 text-emerald-800 text-xs font-mono font-bold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                <span>Updated: {currentUpdated}</span>
              </div>
            </div>
          </div>

          {/* Embedded Google Maps Iframe */}
          <div className="relative flex-1 bg-slate-200 min-h-[430px]">
            <iframe
              key={`${currentLat.toFixed(5)}-${currentLng.toFixed(5)}-${mapType}-${zoom}`}
              title="Candidate Live Location - Google Maps"
              src={googleMapsEmbedUrl}
              className="w-full h-full min-h-[430px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          {/* Bottom Exact GPS Coordinates Bar */}
          <div className="bg-slate-900/95 backdrop-blur-md px-5 py-3.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 font-mono">
              <span>LAT: {formatLat(currentLat)}</span>
              <span>LNG: {formatLng(currentLng)}</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5" />
                {locationSource === "gps"
                  ? `Live Browser GPS (±${currentAccuracy || 15}m)`
                  : locationSource === "ip"
                    ? "Network IP Geolocation"
                    : "Click Locate Me for Live GPS"}
              </span>
            </div>

            <div className="text-[11px] text-slate-400">
              Authorized Device: {baseChild.deviceName}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Child Selector, Exact Location Card & Waypoints */}
        <div className="space-y-6">
          {/* Live Address Summary Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Verified GPS Address
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="w-3 h-3" />
                <span>{locationSource === "gps" ? "Exact GPS" : locationSource === "ip" ? "Approx IP" : "Default"}</span>
              </span>
            </div>
            <p className="text-sm font-bold text-slate-900 leading-snug">{currentAddress}</p>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase">Latitude</span>
                <span className="font-bold text-slate-800">{formatLat(currentLat)}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase">Longitude</span>
                <span className="font-bold text-slate-800">{formatLng(currentLng)}</span>
              </div>
            </div>
          </div>

          {/* Monitored Device Selector */}
          {uniqueChildren.length > 0 && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Select Monitored Device
              </h3>
              <div className="space-y-2">
                {uniqueChildren.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => setSelectedChildId(child.id)}
                    className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                      selectedChildId === child.id
                        ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-100"
                        : "border-slate-100 hover:border-slate-300 bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {(child.name || "C")
                          .split(" ")
                          .map((n) => n[0] || "")
                          .join("")}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-900 truncate">{child.name}</div>
                        <div className="text-[10px] text-slate-500 truncate max-w-[140px]">
                          {currentShortAddress}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize shrink-0 ${
                        child.locationStatus === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {child.locationStatus}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Safe Zones (Geofences) */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Designated Monitoring Perimeters
            </h3>
            <div className="space-y-3">
              {safeZones.map((zone, i) => (
                <div
                  key={i}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 rounded-xl bg-blue-100 text-blue-700 shrink-0">
                      <zone.icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-800 truncate">{zone.name}</div>
                      <div className="text-[10px] text-slate-400">
                        Precision: {zone.radius} &bull; {zone.type}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded shrink-0">
                    Active
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Live GPS Telemetry Log */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Route className="w-4 h-4 text-blue-600" />
              <span>Verified Location Waypoints</span>
            </h3>
            <div className="space-y-2.5">
              {waypoints.length > 0 ? (
                waypoints.map((pt, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-800 truncate">{pt.location}</span>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">{pt.time}</span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">{pt.coords}</div>
                      <span className="text-[10px] text-emerald-600 font-semibold">{pt.status}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">
                  Click &ldquo;Locate Me (Live GPS)&rdquo; or join a candidate session to record live GPS coordinates.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
