"use client";

import { useMemo, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection } from "geojson";
import worldAtlas from "world-atlas/countries-110m.json";
import { Letter, Reply } from "@/types/letter";
import { getLocationCoords, makeLocationKey } from "@/lib/geoCoords";

interface WorldDriftMapProps {
  letters: Letter[];
  replies: Reply[];
  activeLetterId: string | null;
  theme: "warm" | "midnight";
  onSelectLetter: (letter: Letter) => void;
}

interface MapPin {
  key: string;
  city: string;
  country: string;
  x: number;
  y: number;
  letters: Letter[];
  replyCount: number;
  isActiveLetterOrigin: boolean;
  isActiveReplyOrigin: boolean;
}

interface MapArc {
  id: string;
  d: string;
  isActive: boolean;
  fromLabel: string;
  toLabel: string;
}

const SVG_WIDTH = 960;
const SVG_HEIGHT = 440;

export function WorldDriftMap({
  letters,
  replies,
  activeLetterId,
  theme,
  onSelectLetter,
}: WorldDriftMapProps) {
  const [hoveredPin, setHoveredPin] = useState<MapPin | null>(null);

  const { countryPaths, pins, arcs, activeConnectionsCount } = useMemo(() => {
    const topology = worldAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const rawGeo = feature(
      topology,
      topology.objects.countries
    ) as FeatureCollection;

    // Exclude Antarctica (ISO numeric code "010") for balanced editorial framing
    const filteredFeatures = rawGeo.features.filter(
      (f) => String(f.id) !== "010"
    );
    const collection: FeatureCollection = {
      type: "FeatureCollection",
      features: filteredFeatures,
    };

    const projection = geoNaturalEarth1().fitExtent(
      [
        [24, 24],
        [SVG_WIDTH - 24, SVG_HEIGHT - 20],
      ],
      collection
    );
    const pathGenerator = geoPath(projection);

    const countryPathsList = filteredFeatures
      .map((f, idx) => ({
        id: String(f.id ?? idx),
        d: pathGenerator(f) ?? "",
      }))
      .filter((item) => Boolean(item.d));

    const pinMap = new Map<string, MapPin>();
    const letterById = new Map<string, Letter>();
    for (const letter of letters) {
      letterById.set(letter.id, letter);
      const coords = getLocationCoords(letter.city, letter.country);
      if (!coords) continue;
      const projected = projection(coords);
      if (!projected) continue;

      const key = makeLocationKey(letter.city, letter.country);
      const existing = pinMap.get(key);
      if (existing) {
        existing.letters.push(letter);
        if (letter.id === activeLetterId) {
          existing.isActiveLetterOrigin = true;
        }
      } else {
        pinMap.set(key, {
          key,
          city: letter.city,
          country: letter.country,
          x: projected[0],
          y: projected[1],
          letters: [letter],
          replyCount: 0,
          isActiveLetterOrigin: letter.id === activeLetterId,
          isActiveReplyOrigin: false,
        });
      }
    }

    const arcList: MapArc[] = [];
    const seenArcPairs = new Set<string>();

    for (const reply of replies) {
      const parentLetter = letterById.get(reply.letterId);
      const replyCoords = getLocationCoords(reply.city, reply.country);
      if (!replyCoords) continue;
      const replyProjected = projection(replyCoords);
      if (!replyProjected) continue;

      const replyKey = makeLocationKey(reply.city, reply.country);
      const existingReplyPin = pinMap.get(replyKey);
      if (existingReplyPin) {
        existingReplyPin.replyCount += 1;
        if (parentLetter && parentLetter.id === activeLetterId) {
          existingReplyPin.isActiveReplyOrigin = true;
        }
      } else {
        pinMap.set(replyKey, {
          key: replyKey,
          city: reply.city,
          country: reply.country,
          x: replyProjected[0],
          y: replyProjected[1],
          letters: [],
          replyCount: 1,
          isActiveLetterOrigin: false,
          isActiveReplyOrigin: Boolean(
            parentLetter && parentLetter.id === activeLetterId
          ),
        });
      }

      if (!parentLetter) continue;
      const letterCoords = getLocationCoords(
        parentLetter.city,
        parentLetter.country
      );
      if (!letterCoords) continue;
      const letterProjected = projection(letterCoords);
      if (!letterProjected) continue;

      const letterKey = makeLocationKey(
        parentLetter.city,
        parentLetter.country
      );
      if (letterKey === replyKey) continue;

      const pairId = `${parentLetter.id}:${replyKey}`;
      if (seenArcPairs.has(pairId)) continue;
      seenArcPairs.add(pairId);

      const [x1, y1] = letterProjected;
      const [x2, y2] = replyProjected;
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const lift = Math.min(Math.max(dist * 0.28, 24), 96);
      const controlY = Math.max(12, midY - lift);

      arcList.push({
        id: pairId,
        d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${midX.toFixed(1)} ${controlY.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        isActive: parentLetter.id === activeLetterId,
        fromLabel: parentLetter.city,
        toLabel: reply.city,
      });
    }

    return {
      countryPaths: countryPathsList,
      pins: Array.from(pinMap.values()),
      arcs: arcList,
      activeConnectionsCount: arcList.length,
    };
  }, [letters, replies, activeLetterId]);

  const oceanFill = theme === "warm" ? "#F3EEE4" : "#0E1017";
  const landFill = theme === "warm" ? "#E4DBC8" : "#1B2030";
  const landStroke =
    theme === "warm" ? "rgba(116, 102, 82, 0.26)" : "rgba(234, 230, 223, 0.11)";
  const pinColor = theme === "warm" ? "#8C4F3E" : "#D9A682";
  const replyPinColor = theme === "warm" ? "#5B6F7A" : "#8FAFC4";
  const arcBaseColor =
    theme === "warm" ? "rgba(140, 79, 62, 0.34)" : "rgba(217, 166, 130, 0.32)";
  const arcActiveColor = theme === "warm" ? "#8C4F3E" : "#E8BE9E";

  const letterPinCount = pins.filter((p) => p.letters.length > 0).length;

  return (
    <div
      className="relative overflow-hidden rounded-2xl border theme-transition"
      style={{
        backgroundColor: oceanFill,
        borderColor: "var(--border-subtle)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      {/* Top quiet header strip inside map frame */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 text-[12px] theme-transition"
        style={{
          borderColor: "var(--border-subtle)",
          color: "var(--text-muted)",
          backgroundColor: "var(--bg-surface)",
        }}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: pinColor }}
            />
            <span>
              {letterPinCount} letter {letterPinCount === 1 ? "origin" : "origins"}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-0.5 w-4 border-t border-dashed"
              style={{ borderColor: arcActiveColor }}
            />
            <span>
              {activeConnectionsCount} echo{" "}
              {activeConnectionsCount === 1 ? "arc" : "arcs"}
            </span>
          </span>
        </div>
        <span className="hidden sm:inline italic font-serif text-[13px]">
          Click any glowing pin to read from that city
        </span>
      </div>

      {/* SVG Map Canvas */}
      <div className="relative w-full aspect-[960/440]">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="h-full w-full block"
          role="img"
          aria-label="Minimal world map showing letter origins and cross-border echo arcs"
        >
          <defs>
            <filter
              id="paper-drift-glow"
              x="-100%"
              y="-100%"
              width="300%"
              height="300%"
            >
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle latitude guide lines */}
          <g
            stroke={
              theme === "warm"
                ? "rgba(38, 35, 32, 0.045)"
                : "rgba(234, 230, 223, 0.045)"
            }
            strokeWidth="0.75"
          >
            <line x1="0" y1={SVG_HEIGHT * 0.25} x2={SVG_WIDTH} y2={SVG_HEIGHT * 0.25} />
            <line x1="0" y1={SVG_HEIGHT * 0.5} x2={SVG_WIDTH} y2={SVG_HEIGHT * 0.5} />
            <line x1="0" y1={SVG_HEIGHT * 0.75} x2={SVG_WIDTH} y2={SVG_HEIGHT * 0.75} />
          </g>

          {/* Landmasses */}
          <g>
            {countryPaths.map((country) => (
              <path
                key={country.id}
                d={country.d}
                fill={landFill}
                stroke={landStroke}
                strokeWidth="0.6"
              />
            ))}
          </g>

          {/* Curved dotted arcs connecting letter origin <-> reply origin */}
          <g fill="none">
            {arcs.map((arc) => (
              <path
                key={arc.id}
                d={arc.d}
                stroke={arc.isActive ? arcActiveColor : arcBaseColor}
                strokeWidth={arc.isActive ? 1.8 : 1.15}
                strokeDasharray={arc.isActive ? "4 4" : "3 5"}
                strokeLinecap="round"
                className={arc.isActive ? "animate-arc-drift" : ""}
                filter={arc.isActive ? "url(#paper-drift-glow)" : undefined}
              />
            ))}
          </g>

          {/* Glowing Pins */}
          <g>
            {pins.map((pin) => {
              const hasLetters = pin.letters.length > 0;
              const isHighlighted =
                pin.isActiveLetterOrigin ||
                pin.isActiveReplyOrigin ||
                hoveredPin?.key === pin.key;
              const color = hasLetters ? pinColor : replyPinColor;

              return (
                <g
                  key={pin.key}
                  className={
                    hasLetters
                      ? "cursor-pointer focus:outline-none"
                      : "cursor-default focus:outline-none"
                  }
                  role={hasLetters ? "button" : undefined}
                  tabIndex={hasLetters ? 0 : undefined}
                  aria-label={
                    hasLetters
                      ? `${pin.city}, ${pin.country}: ${pin.letters.length} ${pin.letters.length === 1 ? "letter" : "letters"}${pin.replyCount > 0 ? `, ${pin.replyCount} echoes` : ""}. Click to read.`
                      : `${pin.city}, ${pin.country}: ${pin.replyCount} ${pin.replyCount === 1 ? "echo" : "echoes"}`
                  }
                  onMouseEnter={() => setHoveredPin(pin)}
                  onMouseLeave={() => setHoveredPin(null)}
                  onFocus={() => setHoveredPin(pin)}
                  onBlur={() => setHoveredPin(null)}
                  onClick={() => {
                    if (hasLetters) {
                      onSelectLetter(pin.letters[0]);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (
                      hasLetters &&
                      (e.key === "Enter" || e.key === " ")
                    ) {
                      e.preventDefault();
                      onSelectLetter(pin.letters[0]);
                    }
                  }}
                >
                  {/* Larger transparent hit target */}
                  <circle cx={pin.x} cy={pin.y} r="14" fill="transparent" />

                  {/* Pulse ring for active letter origin */}
                  {pin.isActiveLetterOrigin && (
                    <circle
                      cx={pin.x}
                      cy={pin.y}
                      r="8"
                      fill="none"
                      stroke={color}
                      strokeWidth="1.5"
                      className="animate-map-pulse"
                    />
                  )}

                  {/* Soft halo */}
                  <circle
                    cx={pin.x}
                    cy={pin.y}
                    r={isHighlighted ? 9.5 : hasLetters ? 7 : 5}
                    fill={color}
                    opacity={isHighlighted ? 0.28 : 0.16}
                    style={{ transition: "all 240ms ease" }}
                  />

                  {/* Pin core */}
                  <circle
                    cx={pin.x}
                    cy={pin.y}
                    r={isHighlighted ? 4.8 : hasLetters ? 3.8 : 2.8}
                    fill={hasLetters ? color : oceanFill}
                    stroke={color}
                    strokeWidth={hasLetters ? 1.4 : 1.6}
                    filter="url(#paper-drift-glow)"
                    style={{ transition: "all 240ms ease" }}
                  />
                </g>
              );
            })}
          </g>
        </svg>

        {/* Hover Tooltip */}
        {hoveredPin && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[125%] rounded-lg border px-3 py-2 text-left whitespace-nowrap theme-transition"
            style={{
              left: `${Math.min(Math.max((hoveredPin.x / SVG_WIDTH) * 100, 12), 88)}%`,
              top: `${Math.max((hoveredPin.y / SVG_HEIGHT) * 100, 16)}%`,
              backgroundColor: "var(--bg-modal)",
              borderColor: "var(--border-strong)",
              boxShadow: "var(--shadow-modal)",
            }}
          >
            <p className="font-serif text-[14px] leading-tight text-[var(--text-primary)]">
              {hoveredPin.city}, {hoveredPin.country}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
              {hoveredPin.letters.length > 0 && (
                <>
                  {hoveredPin.letters.length}{" "}
                  {hoveredPin.letters.length === 1 ? "letter" : "letters"}
                </>
              )}
              {hoveredPin.letters.length > 0 && hoveredPin.replyCount > 0 && " · "}
              {hoveredPin.replyCount > 0 && (
                <>
                  {hoveredPin.replyCount}{" "}
                  {hoveredPin.replyCount === 1 ? "echo" : "echoes"}
                </>
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
