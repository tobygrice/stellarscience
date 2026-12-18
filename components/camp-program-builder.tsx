"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, ClipboardList, Mail, Plus, Trash2 } from "lucide-react";
import campContent from "@/content/camp-activities.json";
import siteContent from "@/content/site.json";

export function CampProgramBuilder() {
  const [selected, setSelected] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<string>(campContent.programs[0].id);

  const toggleActivity = (label: string) => {
    setSelected((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const visiblePrograms =
    activeTab === "all"
      ? campContent.programs
      : campContent.programs.filter((p) => p.id === activeTab);

  const mailtoBody =
    selected.length > 0
      ? `Hello Karl,\n\nWe are interested in building a Stellar Science camp program with the following selected activities:\n\n${selected
          .map((item, idx) => `${idx + 1}. ${item}`)
          .join("\n")}\n\nPlease let us know availability and options.\n\nThanks`
      : `Hello Karl,\n\nWe are interested in discussing a Stellar Science camp program for our school.\n\nPlease let us know availability and options.\n\nThanks`;

  const mailtoHref = `mailto:${siteContent.contact.email}?subject=${encodeURIComponent(
    "Custom Science Camp Program Enquiry"
  )}&body=${encodeURIComponent(mailtoBody)}`;

  return (
    <div className="space-y-8">
      {/* Year Group filter bar */}
      <div className="flex flex-wrap items-center gap-2">
        {campContent.programs.map((program) => {
          const isCurrent = activeTab === program.id;
          return (
            <button
              key={program.id}
              type="button"
              aria-pressed={isCurrent}
              onClick={() => setActiveTab(program.id)}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                isCurrent
                  ? "border-accent bg-accent font-semibold text-background"
                  : "border-border bg-white/[0.03] text-foreground/80 hover:border-border-strong hover:text-foreground"
              }`}
            >
              {program.title}
            </button>
          );
        })}
        <button
          type="button"
          aria-pressed={activeTab === "all"}
          onClick={() => setActiveTab("all")}
          className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-medium transition-all ${
            activeTab === "all"
              ? "border-accent bg-accent font-semibold text-background"
              : "border-border bg-white/[0.03] text-muted hover:border-border-strong hover:text-foreground"
          }`}
        >
          Show All
        </button>
      </div>

      {/* Filtered Programs + Sticky Custom Itinerary Tray */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {visiblePrograms.map((program) => (
            <section
              key={program.id}
              id={program.id}
              className="observatory-panel overflow-hidden rounded-3xl"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="relative min-h-[190px] overflow-hidden bg-black sm:col-span-4">
                  <Image
                    src={program.image}
                    alt={program.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, 30vw"
                    className="object-cover"
                  />
                </div>

                <div className="p-6 sm:col-span-8 sm:p-7">
                  <h2 className="font-serif text-3xl text-foreground">{program.title}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{program.summary}</p>
                </div>
              </div>

              <div className="border-t border-border p-5 sm:p-6">
                <ul className="space-y-2">
                  {program.activities.map((activity) => {
                    const key = `[${program.title}] ${activity}`;
                    const picked = selected.includes(key);
                    return (
                      <li key={activity}>
                        <button
                          type="button"
                          aria-pressed={picked}
                          onClick={() => toggleActivity(key)}
                          className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all ${
                            picked
                              ? "border-accent bg-accent/15 text-foreground"
                              : "border-border/70 bg-white/[0.02] text-foreground/85 hover:border-border-strong"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              picked
                                ? "border-accent bg-accent text-background"
                                : "border-border-strong text-muted"
                            }`}
                          >
                            {picked ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                          </span>
                          <span className="leading-relaxed">{activity}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="observatory-panel-strong sticky top-24 rounded-3xl p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 whitespace-nowrap font-mono text-xs tracking-[0.16em] text-accent uppercase">
                <ClipboardList className="h-4 w-4 shrink-0" />
                Your Program ({selected.length})
              </div>
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="inline-flex items-center gap-1 whitespace-nowrap font-mono text-[11px] text-muted hover:text-foreground"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear
                </button>
              )}
            </div>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              Click any activities to mix and match your custom camp itinerary.
            </p>

            {selected.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-border p-5 text-center text-xs text-muted">
                No activities selected yet.
              </div>
            ) : (
              <ul className="mt-5 max-h-[320px] space-y-2 overflow-y-auto pr-1">
                {selected.map((item) => (
                  <li
                    key={item}
                    className="flex items-start justify-between gap-2 rounded-xl border border-border bg-background/60 px-3 py-2 text-xs text-foreground/90"
                  >
                    <span className="leading-relaxed">{item}</span>
                    <button
                      type="button"
                      onClick={() => toggleActivity(item)}
                      aria-label={`Remove ${item}`}
                      className="shrink-0 px-1 text-muted hover:text-accent"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 pt-2">
              <a
                href={mailtoHref}
                className={`flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3 text-xs font-semibold transition-all ${
                  selected.length > 0
                    ? "bg-accent text-background hover:brightness-110"
                    : "border border-border text-muted hover:border-accent hover:text-foreground"
                }`}
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                Email Enquiry
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
