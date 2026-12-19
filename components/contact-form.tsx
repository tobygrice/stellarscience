"use client";

import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Check, CheckCircle2, Copy, MessageCircle, Send } from "lucide-react";
import siteContent from "@/content/site.json";

const INQUIRY_TYPES = [
  "Flinders Stargazing Booking",
  "School Astronomy Programme",
  "School Camp Activities",
  "Junior School Incursion",
  "High Altitude Ballooning (HAB)",
  "Winery / Hospitality Stargazing",
  "Rocket Cars",
  "General Enquiry",
] as const;

function ContactFormFields({ urlTopic = null }: { urlTopic?: string | null }) {
  const resolvedDefault =
    urlTopic && (INQUIRY_TYPES as readonly string[]).includes(urlTopic)
      ? urlTopic
      : INQUIRY_TYPES[0];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topicOverride, setTopicOverride] = useState<{
    forUrl: string | null;
    value: string;
  } | null>(null);
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const topic =
    topicOverride && topicOverride.forUrl === urlTopic
      ? topicOverride.value
      : resolvedDefault;

  const composeBody = () => {
    const lines = ["Hello Karl,"];
    const meta: string[] = [];
    if (name.trim()) meta.push(`Name: ${name.trim()}`);
    if (email.trim()) meta.push(`Email: ${email.trim()}`);
    meta.push(`Enquiry: ${topic}`);
    lines.push("", meta.join("\n"));
    if (details.trim()) {
      lines.push("", "Details:", details.trim());
    }
    return `${lines.join("\n")}\n`;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const mailto = `mailto:${siteContent.contact.email}?subject=${encodeURIComponent(
      `Stellar Science Enquiry: ${topic}`
    )}&body=${encodeURIComponent(composeBody())}`;
    window.location.href = mailto;
    setSubmitted(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${siteContent.contact.email}\nSubject: Stellar Science Enquiry: ${topic}\n\n${composeBody()}`
      );
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2500);
    } catch {
      setCopied(false);
    }
  };

  const whatsappHref = `${siteContent.contact.whatsappUrl}?text=${encodeURIComponent(
    composeBody()
  )}`;

  const fieldClass =
    "w-full rounded-xl border border-border bg-background/70 px-4 py-3 text-sm text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="font-mono text-xs tracking-wider text-muted uppercase">Name *</span>
          <input
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className={fieldClass}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="font-mono text-xs tracking-wider text-muted uppercase">Email *</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={fieldClass}
          />
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="font-mono text-xs tracking-wider text-muted uppercase">
          Experience / Programme
        </span>
        <select
          value={topic}
          onChange={(e) => setTopicOverride({ forUrl: urlTopic, value: e.target.value })}
          className="w-full rounded-xl border border-border bg-background/90 px-4 py-3 text-sm text-foreground focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
        >
          {INQUIRY_TYPES.map((type) => (
            <option key={type} value={type} className="bg-background text-foreground">
              {type}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1.5">
        <span className="font-mono text-xs tracking-wider text-muted uppercase">
          Message (Date, Package &amp; Party Numbers) *
        </span>
        <textarea
          rows={5}
          required
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Let us know what date and package you are looking for, and the numbers in your party..."
          className={fieldClass}
        />
      </label>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-6 py-3 text-xs font-semibold text-background transition-all hover:brightness-110"
        >
          <Send className="h-3.5 w-3.5 shrink-0" />
          Send Message
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong bg-white/[0.04] px-5 py-3 text-xs font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
        >
          <MessageCircle className="h-3.5 w-3.5 shrink-0 text-accent" />
          WhatsApp
        </a>
      </div>

      {submitted && (
        <div
          role="status"
          className="space-y-3 rounded-xl border border-accent/40 bg-accent/10 p-4 text-xs text-foreground"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <div>
              Your email client has been opened with a pre-filled message to{" "}
              <a href={`mailto:${siteContent.contact.email}`} className="underline">
                {siteContent.contact.email}
              </a>
              . If you use webmail, copy your message below or call{" "}
              <a href={siteContent.contact.phoneHref} className="font-mono underline">
                {siteContent.contact.phoneDisplay}
              </a>
              .
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border-strong bg-background/60 px-3.5 py-1.5 font-mono text-[11px] text-foreground hover:border-accent hover:text-accent"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-accent" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied to clipboard" : "Copy Enquiry Text"}
          </button>
        </div>
      )}
    </form>
  );
}

function ContactFormWithSearchParams() {
  const searchParams = useSearchParams();
  return <ContactFormFields urlTopic={searchParams.get("topic")} />;
}

export function ContactForm() {
  return (
    <Suspense fallback={<ContactFormFields />}>
      <ContactFormWithSearchParams />
    </Suspense>
  );
}
