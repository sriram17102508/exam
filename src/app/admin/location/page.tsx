"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import {
  MapPin,
  Navigation,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Route,
  Building,
  ExternalLink,
  RefreshCw,
  Map as MapIcon,
  Satellite,
  ZoomIn,
  ZoomOut,
  Smartphone,
} from "lucide-react";
import { Child } from "@/types";

const DEFAULT_CANDIDATE: Child = {
  id: "cand-default",
  name: "Candidate",
  avatarUrl: "/avatars/candidate.png",
  deviceName: "Candidate Device",
  connectionStatus: "offline",
  batteryLevel: 98,
  schoolName: "StudyCenter Online Candidate",
  age: 24,
  grade: "TNPSC Group 1",
  parentId: "usr-01",
  parentName: "Examination Control Board",
  deviceId: "dev-default",
  lastActive: "Waiting",
  locationStatus: "paused",
  consentStatus: "pending",
  currentLocation: {
    latitude: 13.0827,
    longitude: 80.2707,
    address: "Waiting for user GPS consent...",
    lastUpdated: "Waiting",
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
    devices,
    serverAccounts,
    serverTelemetry,
    serverDeviceSessions,
    refreshAdminTelemetry,
  } = useStore();

  const activeLiveSession = sessions.find((s) => s.status === "active") || activeSession || null;

  const uniqueChildren = Array.from(
    new Map(childrenList.map((c) => [c.name.trim().toLowerCase(), c])).values()
  );

  const [selectedChildId, setSelectedChildId] = useState(
    activeLiveSession?.childId || uniqueChildren[0]?.id || serverAccounts[0]?.id || ""
  );
  const [mapType, setMapType] = useState<"m" | "k">("m");
  const [zoom, setZoom] = useState<number>(16);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [waypoints, setWaypoints] = useState<
    Array<{ time: string; location: string; coords: string; status: string; device?: string }>
  >([]);

  useEffect(() => {
    if (activeLiveSession?.childId) {
      setSelectedChildId(activeLiveSession.childId);
    } else if (uniqueChildren.length > 0 && !uniqueChildren.some((c) => c.id === selectedChildId)) {
      setSelectedChildId(uniqueChildren[0].id);
    } else if (!selectedChildId && serverAccounts.length > 0) {
      setSelectedChildId(serverAccounts[0].id);
    }
  }, [activeLiveSession, uniqueChildren, selectedChildId, serverAccounts]);

  const handleRefreshUserLocation = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refreshAdminTelemetry();
    } finally {
      setTimeout(() => setIsRefreshing(false), 350);
    }
  }, [refreshAdminTelemetry]);

  const matchedChild = uniqueChildren.find((c) => c.id === selectedChildId) || uniqueChildren[0];
  const matchedAccount =
    serverAccounts.find(
      (a) =>
        a.id === selectedChildId ||
        a.userId === selectedChildId ||
        (matchedChild?.name && a.name.trim().toLowerCase() === matchedChild.name.trim().toLowerCase())
    ) || serverAccounts[0];

  const matchedTelemetry =
    (matchedAccount ? serverTelemetry[matchedAccount.id] : undefined) ||
    serverTelemetry[selectedChildId] ||
    (matchedAccount?.email
      ? Object.values(serverTelemetry).find(
          (t: any) => t?.email && t.email.toLowerCase() === matchedAccount.email.toLowerCase()
        )
      : undefined);

  const matchedDevice =
    devices.find(
      (d) =>
        d.accountId === (matchedAccount?.id || selectedChildId) ||
        d.childId === (matchedAccount?.id || selectedChildId)
    ) || null;

  const matchedDeviceSessions = serverDeviceSessions
    .filter(
      (ds) =>
        (matchedAccount &&
          (ds.accountId === matchedAccount.id ||
            ds.userId === matchedAccount.userId ||
            (ds.userEmail && ds.userEmail.toLowerCase() === matchedAccount.email.toLowerCase()))) ||
        ds.accountId === selectedChildId
    )
    .sort((a, b) => (b.lastActive || "").localeCompare(a.lastActive || ""));
  const latestDs = matchedDeviceSessions.find((ds) => ds.status === "active") || matchedDeviceSessions[0];

  const resolvedUserName =
    matchedAccount?.name || matchedChild?.name || activeLiveSession?.childName || "Candidate";

  const resolvedDeviceName =
    matchedTelemetry?.deviceName ||
    latestDs?.deviceName ||
    matchedDevice?.deviceName ||
    matchedChild?.deviceName ||
    `${resolvedUserName.split(" ")[0]}'s Device`;

  const resolvedDeviceModel =
    matchedTelemetry?.deviceModel ||
    latestDs?.deviceModel ||
    matchedDevice?.model ||
    "Web / Mobile Client";

  const baseChild: Child = matchedChild || (matchedAccount
    ? {
        ...DEFAULT_CANDIDATE,
        id: matchedAccount.id,
        name: matchedAccount.name,
        avatarUrl: matchedAccount.avatarUrl,
        deviceName: resolvedDeviceName,
        schoolName: matchedAccount.schoolOrCenter || "StudyCenter Online Candidate",
        connectionStatus: matchedAccount.connectionStatus,
        lastActive: matchedAccount.lastActive,
      }
    : DEFAULT_CANDIDATE);

  // STRICTLY read only the selected user's remote telemetry or saved account location (NEVER Admin's browser GPS!)
  const rawUserLoc =
    matchedTelemetry?.location ||
    matchedAccount?.currentLocation ||
    (matchedChild?.currentLocation?.source && matchedChild.currentLocation.source !== "default"
      ? matchedChild.currentLocation
      : null) ||
    null;

  const locStatus =
    matchedTelemetry?.locationStatus ||
    latestDs?.locationPermission ||
    matchedAccount?.locationStatus ||
    matchedDevice?.locationPermission ||
    "not_requested";
  const isLocationGranted = locStatus === "granted" && locStatus !== "revoked" && locStatus !== "denied";
  const hasUserLocation =
    Boolean(rawUserLoc) &&
    typeof rawUserLoc.latitude === "number" &&
    typeof rawUserLoc.longitude === "number" &&
    locStatus !== "revoked" &&
    locStatus !== "denied";

  // Append selected user's real remote coordinate updates into Verified Location Waypoints
  useEffect(() => {
    if (!hasUserLocation || !rawUserLoc) return;
    const lat = rawUserLoc.latitude;
    const lng = rawUserLoc.longitude;
    const coordStr = `${formatLat(lat)}, ${formatLng(lng)}`;
    const src = rawUserLoc.source || (rawUserLoc.isGps ? "gps" : "ip");
    const acc = rawUserLoc.accuracy;
    setWaypoints((prev) => {
      if (prev.length > 0 && prev[0].coords === coordStr && prev[0].device === resolvedDeviceName) {
        return prev;
      }
      const entry = {
        time: rawUserLoc.lastUpdated || "Just now",
        location: rawUserLoc.shortAddress || rawUserLoc.address || coordStr,
        coords: coordStr,
        status:
          src === "gps"
            ? `User Live GPS (${acc ? `±${acc}m` : "Verified"})`
            : "User Network Location",
        device: resolvedDeviceName,
      };
      return [entry, ...prev].slice(0, 6);
    });
  }, [hasUserLocation, rawUserLoc, resolvedDeviceName]);

  const currentLat = hasUserLocation ? rawUserLoc.latitude : 13.0827;
  const currentLng = hasUserLocation ? rawUserLoc.longitude : 80.2707;
  const currentAddress = hasUserLocation
    ? rawUserLoc.address || `${formatLat(currentLat)}, ${formatLng(currentLng)}`
    : locStatus === "denied" || locStatus === "revoked"
      ? `${resolvedUserName} has disabled or revoked Location sharing on ${resolvedDeviceName}.`
      : `Waiting for ${resolvedUserName} to allow Location permission on ${resolvedDeviceName}.`;
  const currentShortAddress = hasUserLocation
    ? rawUserLoc.shortAddress || currentAddress.split(",").slice(0, 2).join(",").trim() || currentAddress
    : "Location Pending User Consent";
  const currentUpdated = hasUserLocation ? rawUserLoc.lastUpdated || "Just now" : "Waiting";
  const currentAccuracy = hasUserLocation ? rawUserLoc.accuracy : undefined;
  const locationSource = hasUserLocation
    ? rawUserLoc.source || (rawUserLoc.isGps ? "gps" : "ip")
    : "waiting";

  const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const googleMapsEmbedUrl = googleMapsApiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(
        googleMapsApiKey
      )}&q=${currentLat},${currentLng}&zoom=${zoom}&maptype=${mapType === "k" ? "satellite" : "roadmap"}`
    : `https://maps.google.com/maps?q=${currentLat},${currentLng}&t=${mapType}&z=${zoom}&ie=UTF8&iwloc=&output=embed`;

  const openGoogleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${currentLat},${currentLng}`;

  const safeZones = [
    {
      name: hasUserLocation ? currentShortAddress : "Awaiting User GPS Coordinates",
      radius: currentAccuracy ? `±${currentAccuracy}m GPS` : "Device Telemetry",
      type: locationSource === "gps" ? "User Live GPS Verified" : hasUserLocation ? "User Network IP" : "Pending Consent",
      icon: Building,
    },
    {
      name: resolvedDeviceName,
      radius: resolvedDeviceModel,
      type: matchedAccount?.connectionStatus === "online" ? "User Device Online" : "User Device Offline",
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
              User Live Geolocation
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border flex items-center gap-1 ${
                hasUserLocation && isLocationGranted
                  ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                  : hasUserLocation
                    ? "bg-blue-100 text-blue-800 border-blue-200"
                    : "bg-amber-100 text-amber-800 border-amber-200"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  hasUserLocation ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                }`}
              />
              <span>
                {locationSource === "gps"
                  ? "User Live GPS"
                  : locationSource === "ip"
                    ? "User Network Location"
                    : locStatus === "denied" || locStatus === "revoked"
                      ? "Permission Denied"
                      : "Waiting for User GPS"}
              </span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Displays strictly the signed-in user&apos;s device location telemetry (never the Admin&apos;s own GPS).
          </p>
        </div>

        {/* Map View & Refresh Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRefreshUserLocation()}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>{isRefreshing ? "Syncing..." : "Refresh User Location"}</span>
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

          {hasUserLocation && (
            <a
              href={openGoogleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs transition-colors"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
            </a>
          )}
        </div>
      </div>

      {/* Main Grid: Google Maps View (2/3) + Telemetry & User Selector (1/3) */}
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
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-xs sm:text-sm leading-tight truncate">
                    {resolvedUserName}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[10px] font-bold">
                    <Smartphone className="w-3 h-3" />
                    {resolvedDeviceName}
                  </span>
                </div>
                <span className="text-[11px] text-slate-600 font-medium block truncate max-w-md mt-0.5" title={currentAddress}>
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

          {/* Embedded Google Maps Iframe or Waiting Notice */}
          <div className="relative flex-1 bg-slate-950 min-h-[430px] flex items-center justify-center">
            {hasUserLocation ? (
              <iframe
                key={`${currentLat.toFixed(5)}-${currentLng.toFixed(5)}-${mapType}-${zoom}`}
                title={`${resolvedUserName} Live Location - Google Maps`}
                src={googleMapsEmbedUrl}
                className="w-full h-full min-h-[430px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : (
              <div className="p-8 text-center max-w-md space-y-3">
                <div className="w-16 h-16 rounded-3xl bg-slate-800 border border-slate-700 text-amber-400 flex items-center justify-center mx-auto">
                  <MapPin className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-extrabold text-white">
                  Waiting for {resolvedUserName}&apos;s Location
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Admin panel strictly shows only the user&apos;s authorized GPS telemetry. Ask{" "}
                  <strong className="text-slate-200">{resolvedUserName}</strong> on{" "}
                  <strong className="text-blue-300">{resolvedDeviceName}</strong> to enable{" "}
                  <strong>Location</strong> in the Disclaimer / Consent dialog.
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleRefreshUserLocation()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
                    <span>Check Again</span>
                  </button>
                  {matchedAccount && (
                    <Link
                      href={`/admin/accounts/${encodeURIComponent(matchedAccount.id)}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700"
                    >
                      <span>Open User Account</span>
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Exact GPS Coordinates & Mobile Device Bar */}
          <div className="bg-slate-900/95 backdrop-blur-md px-5 py-3.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 font-mono">
              <span>LAT: {hasUserLocation ? formatLat(currentLat) : "--"}</span>
              <span>LNG: {hasUserLocation ? formatLng(currentLng) : "--"}</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5" />
                {locationSource === "gps"
                  ? `User Live GPS (±${currentAccuracy || 15}m)`
                  : locationSource === "ip"
                    ? "User Approximate Network Location"
                    : "Waiting for User Location Consent"}
              </span>
            </div>

            <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-blue-400" />
              <span>
                User Device: <strong className="text-white">{resolvedDeviceName}</strong> ({resolvedDeviceModel})
              </span>
            </div>
          </div>
        </div>

        {/* Right 1 Col: User Location Summary, Device Selector & Waypoints */}
        <div className="space-y-6">
          {/* Verified Address & Mobile Device Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                User Location &amp; Device
              </h3>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  locationSource === "gps"
                    ? "bg-emerald-100 text-emerald-800"
                    : hasUserLocation
                      ? "bg-blue-100 text-blue-800"
                      : "bg-slate-100 text-slate-600"
                }`}
              >
                <CheckCircle2 className="w-3 h-3" />
                <span>
                  {locationSource === "gps" ? "User Exact GPS" : hasUserLocation ? "User Approx IP" : "Pending"}
                </span>
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 text-xs flex items-center gap-2 text-blue-950">
              <Smartphone className="w-4 h-4 text-blue-600 shrink-0" />
              <div className="min-w-0">
                <div className="font-bold truncate">{resolvedDeviceName}</div>
                <div className="text-[11px] text-blue-700 truncate">
                  {resolvedDeviceModel} &bull; {matchedAccount?.connectionStatus || "offline"}
                </div>
              </div>
            </div>
            <p className="text-sm font-bold text-slate-900 leading-snug">{currentAddress}</p>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase">Latitude</span>
                <span className="font-bold text-slate-800">{hasUserLocation ? formatLat(currentLat) : "--"}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block uppercase">Longitude</span>
                <span className="font-bold text-slate-800">{hasUserLocation ? formatLng(currentLng) : "--"}</span>
              </div>
            </div>
          </div>

          {/* Monitored User Device Selector */}
          {uniqueChildren.length > 0 && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Select Monitored User Device
              </h3>
              <div className="space-y-2">
                {uniqueChildren.map((child) => {
                  const rowTele = serverTelemetry[child.id];
                  const rowLoc = rowTele?.location || child.currentLocation;
                  const rowAddr =
                    rowLoc?.source && rowLoc.source !== "default" && rowLoc.address
                      ? rowLoc.address
                      : "Waiting for GPS...";
                  return (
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
                          <div className="text-[10px] font-semibold text-blue-700 truncate max-w-[165px]">
                            {rowTele?.deviceName || child.deviceName}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate max-w-[165px]">
                            {rowAddr}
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
                  );
                })}
              </div>
            </div>
          )}

          {/* Device Telemetry Summary */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Device Telemetry Perimeters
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
                      <div className="text-[10px] text-slate-400 truncate">
                        {zone.radius} &bull; {zone.type}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                      hasUserLocation ? "text-emerald-700 bg-emerald-50" : "text-slate-600 bg-slate-100"
                    }`}
                  >
                    {hasUserLocation ? "Live" : "Standby"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Live User GPS Telemetry Log */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Route className="w-4 h-4 text-blue-600" />
              <span>User Location Waypoints</span>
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
                      <span className="text-[10px] text-emerald-600 font-semibold">
                        {pt.status} {pt.device ? `• ${pt.device}` : ""}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">
                  Waypoints record automatically once {resolvedUserName} shares live GPS from their device.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
