import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { FiCalendar, FiCheck, FiChevronLeft, FiChevronRight, FiMapPin, FiMinus, FiNavigation, FiPhone, FiPlus, FiShare2, FiVolume2, FiVolumeX, FiX } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { submitNetlifyForm } from "../utils/netlifyForm";
import { DrawnRing, Lotus, LotusMark } from "./art";
import { wedding as W, type Celebration } from "./config";
import { GoldDust } from "./dust";
import "./wedding.css";

/* ───────────────────────── helpers ───────────────────────── */

const TZ = "Asia/Kolkata";
const photo = (name: string, small = false) => `/wedding/photos/${name}${small ? "-sm" : ""}.webp`;
const at = (c: Celebration) => new Date(`${c.date}T${c.time || "00:00"}:00+05:30`);
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleString("en-IN", { timeZone: TZ, ...o });
const longDate = (c: Celebration) => fmt(at(c), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const timeText = (c: Celebration) => (c.time ? fmt(at(c), { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase() : "");
const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const pad = (n: number) => String(n).padStart(2, "0");
const ordinal = (n: number) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");

function calendarUrl(c: Celebration) {
  const ymd = c.date.replace(/-/g, "");
  let dates: string;
  if (c.time) {
    const [h, m] = c.time.split(":").map(Number);
    const end = `${pad((h + 4) % 24)}${pad(m)}00`;
    dates = `${ymd}T${pad(h)}${pad(m)}00/${ymd}T${end}`;
  } else {
    const next = new Date(`${c.date}T12:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    dates = `${ymd}/${next.toISOString().slice(0, 10).replace(/-/g, "")}`;
  }
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: `${c.title}${c.subtitle ? ` (${c.subtitle})` : ""} · ${W.groom.name} & ${W.bride.name}`,
    dates,
    ctz: TZ,
    location: `${c.venue}, ${c.address}`,
    details: `You're invited to the ${c.title.toLowerCase()} of ${W.groom.name} & ${W.bride.name}.`,
  })}`;
}

const MAIN = W.celebrations[0];
const DOT_DATE = (() => {
  const d = at(MAIN);
  return `${fmt(d, { day: "2-digit" })} · ${fmt(d, { month: "2-digit" })} · ${fmt(d, { year: "numeric" })}`;
})();

/** Wraps each letter so names can be revealed letter by letter. */
function Letters({ text, start = 0 }: { text: string; start?: number }) {
  return (
    <>
      {[...text].map((ch, i) => (
        <span key={i} className="ltr" style={{ "--i": start + i } as CSSProperties}>
          {ch}
        </span>
      ))}
    </>
  );
}

/* ───────────────────────── countdown ───────────────────────── */

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function Countdown() {
  const now = useNow();
  const diff = at(MAIN).getTime() - now;
  if (diff <= 0) {
    return <p className="cd-done">{diff > -864e5 ? "Today is the day!" : "Thank you for celebrating with us"}</p>;
  }
  const parts: [number, string][] = [
    [Math.floor(diff / 864e5), "Days"],
    [Math.floor(diff / 36e5) % 24, "Hours"],
    [Math.floor(diff / 6e4) % 60, "Minutes"],
    [Math.floor(diff / 1e3) % 60, "Seconds"],
  ];
  return (
    <div className="cd" role="timer" aria-label="Countdown to the wedding">
      {parts.map(([n, l]) => (
        <div key={l} className="cd-cell">
          <span className="cd-n" key={n}>
            {pad(n)}
          </span>
          <span className="cd-l">{l}</span>
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────── calendar ───────────────────────── */

function Calendar() {
  const [y, m] = MAIN.date.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const marks = new Map<number, Celebration>();
  W.celebrations.forEach((c) => {
    const [cy, cm, cd] = c.date.split("-").map(Number);
    if (cy === y && cm === m) marks.set(cd, c);
  });
  const monthName = new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-IN", { month: "long", timeZone: "UTC" });
  const cells = [...Array(first).fill(0), ...Array.from({ length: days }, (_, i) => i + 1)];
  let k = 0;
  return (
    <div className="cal" data-r>
      <div className="cal-head">
        <em>{monthName}</em>
        <span>{y}</span>
      </div>
      <div className="cal-grid cal-dow">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className="cal-grid">
        {cells.map((d, i) => {
          const c = d ? marks.get(d) : undefined;
          return (
            <span key={i} className={`cal-d ${c ? "is-mark" : ""} ${!d ? "is-empty" : ""}`}>
              {d || ""}
              {c && <DrawnRing className="cal-ring" delay={400 + k++ * 650} />}
            </span>
          );
        })}
      </div>
      <div className="cal-legend">
        {W.celebrations.map((c) => (
          <span key={c.id}>
            <b>{Number(c.date.slice(8))}</b>
            {c.subtitle ?? c.title.replace(/^The /, "")}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── gate (doors) ───────────────────────── */

function Gate({ phase, guest, onOpen }: { phase: string; guest: string | null; onOpen: () => void }) {
  return (
    <div className={`gate is-${phase}`} onClick={onOpen} role="button" tabIndex={0} aria-label="Open the invitation" onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onOpen()}>
      <div className="gate-glow" aria-hidden />
      <div className="gate-top">
        <LotusMark className="gate-shankh" />
        <p lang="bn">{W.greeting}</p>
      </div>
      <div className="gate-arch">
        <div className="gate-view">
          <img src={photo("kiss")} alt="" />
        </div>
        <div className="door is-l">
          <span className="door-panel" />
          <span className="door-mono">{W.groom.name[0]}</span>
          <span className="door-ring" />
        </div>
        <div className="door is-r">
          <span className="door-panel" />
          <span className="door-mono">{W.bride.name[0]}</span>
          <span className="door-ring" />
        </div>
      </div>
      <div className="gate-foot">
        <p className="gate-to">{guest ? `Dear ${guest},` : "You are warmly invited"}</p>
        <p className="gate-cta">
          <span>Tap to open</span>
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── lightbox ───────────────────────── */

function Lightbox({ start, onClose }: { start: number; onClose: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(start);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: start * el.clientWidth, behavior: "instant" as ScrollBehavior });
    const onScroll = () => setIdx(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") el.scrollBy({ left: el.clientWidth, behavior: "smooth" });
      if (e.key === "ArrowLeft") el.scrollBy({ left: -el.clientWidth, behavior: "smooth" });
    };
    addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      el.removeEventListener("scroll", onScroll);
      removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [start, onClose]);
  const go = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth, behavior: "smooth" });
  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label="Photo gallery">
      <div className="lb-track" ref={track}>
        {W.gallery.map((g) => (
          <figure key={g.src} className="lb-slide">
            <img src={photo(g.src)} alt={g.caption} />
            <figcaption>{g.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className="lb-bar">
        <span>
          {pad(idx + 1)} <i>/</i> {pad(W.gallery.length)}
        </span>
        <button type="button" onClick={onClose} aria-label="Close gallery">
          <FiX />
        </button>
      </div>
      <button type="button" className="lb-nav is-prev" onClick={() => go(-1)} aria-label="Previous photo">
        <FiChevronLeft />
      </button>
      <button type="button" className="lb-nav is-next" onClick={() => go(1)} aria-label="Next photo">
        <FiChevronRight />
      </button>
    </div>
  );
}

/* ───────────────────────── RSVP ───────────────────────── */

function Rsvp({ guest }: { guest: string | null }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [events, setEvents] = useState<string[]>(W.celebrations.map((c) => c.id));
  const [guests, setGuests] = useState(2);

  const toggle = (id: string) => setEvents((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));

  const submit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const data: Record<string, string> = {
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      message: String(fd.get("message") ?? ""),
      "bot-field": String(fd.get("bot-field") ?? ""),
      attending,
      events: attending === "yes" ? W.celebrations.filter((c) => events.includes(c.id)).map((c) => c.subtitle ?? c.title).join(", ") : "",
      guests: attending === "yes" ? String(guests) : "0",
    };
    setStatus("sending");
    try {
      await submitNetlifyForm("wedding-rsvp", data);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <div className="rsvp-done" data-r>
        <span className="rsvp-tick">
          <FiCheck />
        </span>
        <h3>{attending === "yes" ? "We'll see you there" : "You'll be missed"}</h3>
        <p>{attending === "yes" ? "Thank you — your reply has reached the family." : "Thank you for letting us know. Your blessings mean the world."}</p>
      </div>
    );
  }

  return (
    <form className="rsvp-form" onSubmit={submit} name="wedding-rsvp" data-r>
      <input type="hidden" name="form-name" value="wedding-rsvp" />
      <p hidden>
        <label>
          Leave empty <input name="bot-field" />
        </label>
      </p>
      <label className="fld">
        <span>Your name</span>
        <input name="name" required defaultValue={guest ?? ""} placeholder="Full name" autoComplete="name" />
      </label>
      <label className="fld">
        <span>Phone</span>
        <input name="phone" type="tel" inputMode="tel" placeholder="+91" autoComplete="tel" />
      </label>
      <div className="seg" role="radiogroup" aria-label="Will you attend?">
        {(
          [
            ["yes", "Joyfully accept"],
            ["no", "Regretfully decline"],
          ] as const
        ).map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={attending === v} className={attending === v ? "on" : ""} onClick={() => setAttending(v)}>
            {l}
          </button>
        ))}
      </div>
      {attending === "yes" && (
        <div className="rsvp-more">
          <div className="fld">
            <span>Attending</span>
            <div className="chips">
              {W.celebrations.map((c) => (
                <button key={c.id} type="button" aria-pressed={events.includes(c.id)} className={events.includes(c.id) ? "on" : ""} onClick={() => toggle(c.id)}>
                  {events.includes(c.id) && <FiCheck />}
                  {c.subtitle ?? c.title.replace(/^The /, "")}
                  <small>{Number(c.date.slice(8))} Dec</small>
                </button>
              ))}
            </div>
          </div>
          <div className="fld fld-row">
            <span>Guests</span>
            <div className="stepper">
              <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label="Fewer guests">
                <FiMinus />
              </button>
              <output aria-live="polite">{guests}</output>
              <button type="button" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label="More guests">
                <FiPlus />
              </button>
            </div>
          </div>
        </div>
      )}
      <label className="fld">
        <span>A note for the couple</span>
        <textarea name="message" rows={2} placeholder="Your wishes and blessings…" />
      </label>
      <button className="btn-gold" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send reply"}
      </button>
      {status === "error" && <p className="rsvp-err">Couldn't send just now — please try again.</p>}
    </form>
  );
}

/* ───────────────────────── page ───────────────────────── */

export default function Wedding() {
  const guest = useMemo(() => {
    const g = new URLSearchParams(location.search).get("to");
    return g ? g.trim().slice(0, 48) : null;
  }, []);
  const [phase, setPhase] = useState<"gate" | "opening" | "open">("gate");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const audio = useRef<HTMLAudioElement>(null);

  // gold dust
  useEffect(() => {
    if (!dustRef.current) return;
    const d = new GoldDust(dustRef.current);
    addEventListener("resize", d.resize);
    return () => {
      removeEventListener("resize", d.resize);
      d.dispose();
    };
  }, []);

  // reveal on scroll + gentle parallax
  useEffect(() => {
    if (phase !== "open") return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }
    );
    document.querySelectorAll("[data-r]").forEach((el) => io.observe(el));

    const px = Array.from(document.querySelectorAll<HTMLElement>("[data-px]"));
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = innerHeight;
      for (const el of px) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) continue;
        const k = Number(el.dataset.px);
        const off = (r.top + r.height / 2 - vh / 2) * k;
        el.style.setProperty("--py", `${off.toFixed(1)}px`);
      }
      document.documentElement.style.setProperty("--sy", String(scrollY));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [phase]);

  // keep the page still behind the gate
  useEffect(() => {
    document.documentElement.classList.toggle("sm-locked", phase !== "open");
  }, [phase]);

  const open = useCallback(() => {
    if (phase !== "gate") return;
    window.scrollTo(0, 0);
    setPhase("opening");
    if (W.music && audio.current) {
      audio.current.volume = 0.5;
      audio.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => {});
    }
    setTimeout(() => setPhase("open"), 2300);
  }, [phase]);

  const toggleMusic = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => {});
    else {
      a.pause();
      setPlaying(false);
    }
  };

  const share = async () => {
    const url = location.origin + location.pathname;
    const text = `You're invited to the wedding of ${W.groom.name} & ${W.bride.name} — ${longDate(MAIN)}`;
    try {
      if (navigator.share) await navigator.share({ title: `${W.groom.name} & ${W.bride.name}`, text, url });
      else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* dismissed */
    }
  };

  const closeLightbox = useCallback(() => setLightbox(null), []);

  return (
    <div className={`sm is-${phase}`}>
      {/* desktop backdrop: the hero photo, blurred, behind the card */}
      <div className="sm-backdrop" aria-hidden>
        <img src={photo("kiss", true)} alt="" />
        <span className="sm-side is-l">
          {W.groom.name} &amp; {W.bride.name}
        </span>
        <span className="sm-side is-r">{DOT_DATE}</span>
      </div>
      <canvas ref={dustRef} className="sm-dust" aria-hidden />
      <div className="sm-grain" aria-hidden />
      {W.music && <audio ref={audio} src={W.music} loop preload="auto" />}

      {phase !== "open" && <Gate phase={phase} guest={guest} onOpen={open} />}

      <main className="card">
        {/* ── hero ── */}
        <section className="hero">
          <div className="hero-photo" data-px="-0.12">
            <img src={photo("kiss")} alt={`${W.groom.name} and ${W.bride.name}`} fetchPriority="high" />
          </div>
          <div className="hero-copy">
            <p className="hero-bn" lang="bn">
              {W.greeting}
            </p>
            <p className="eyebrow hero-eyebrow">The wedding of</p>
            <h1 className="hero-names">
              <span className="hero-name">
                <Letters text={W.groom.name} />
              </span>
              <span className="hero-amp">&amp;</span>
              <span className="hero-name">
                <Letters text={W.bride.name} start={W.groom.name.length + 2} />
              </span>
            </h1>
            <p className="hero-date">{DOT_DATE}</p>
          </div>
          <a className="hero-cue" href="#invitation" aria-label="Scroll down">
            <span />
          </a>
        </section>

        {/* ── invitation ── */}
        <section className="invite" id="invitation">
          <LotusMark className="invite-shankh" />
          <p className="invite-blessing" lang="bn" data-r>
            {W.blessing}
          </p>
          <p className="invite-lead" data-r>
            {W.invitation}
          </p>
          <div className="couple" data-r>
            <div className="couple-who">
              <span className="eyebrow">The groom</span>
              <h2>{W.groom.name}</h2>
            </div>
            <span className="couple-with">with</span>
            <div className="couple-who">
              <span className="eyebrow">The bride</span>
              <h2>{W.bride.name}</h2>
            </div>
          </div>
          <figure className="arch" data-r>
            <span className="arch-line" aria-hidden />
            <div className="arch-img">
              <img src={photo("cheek")} alt="" loading="lazy" data-px="0.06" />
            </div>
          </figure>
        </section>

        {/* ── duo ── */}
        <section className="duo">
          <figure className="duo-a" data-r>
            <img src={photo("glance")} alt="" loading="lazy" />
          </figure>
          <figure className="duo-b" data-r>
            <img src={photo("together")} alt="" loading="lazy" />
          </figure>
          <p className="duo-quote" data-r>
            Two families,
            <br />
            <em>one celebration.</em>
          </p>
        </section>

        {/* ── save the date ── */}
        <section className="dates">
          <Lotus className="orn" />
          <p className="eyebrow" data-r>
            Save the dates
          </p>
          <Calendar />
          <div className="dates-cd" data-r>
            <p className="eyebrow">Counting down to the wedding</p>
            <Countdown />
          </div>
        </section>

        {/* ── celebrations ── */}
        <section className="events">
          <p className="eyebrow" data-r>
            The celebrations
          </p>
          <h2 className="h2" data-r>
            Join us
          </h2>
          {W.celebrations.map((c) => (
            <article key={c.id} className="ev" data-r>
              <figure className="ev-photo">
                <img src={photo(c.photo)} alt="" loading="lazy" style={{ objectPosition: c.focus }} data-px="0.05" />
              </figure>
              <div className="ev-body">
                <p className="ev-date">{longDate(c)}</p>
                <h3 className="ev-title">
                  {c.title}
                  {c.bn && <span lang="bn">{c.bn}</span>}
                </h3>
                {c.subtitle && <p className="ev-sub">{c.subtitle}</p>}
                {c.time && <p className="ev-time">{timeText(c)} onwards</p>}
                <div className="ev-venue">
                  <FiMapPin />
                  <div>
                    <b>{c.venue}</b>
                    <span>{c.address}</span>
                  </div>
                </div>
                {c.note && <p className="ev-note">{c.note}</p>}
                <div className="ev-actions">
                  <a href={mapsUrl(c.mapQuery)} target="_blank" rel="noreferrer">
                    <FiNavigation /> Directions
                  </a>
                  <a href={calendarUrl(c)} target="_blank" rel="noreferrer">
                    <FiCalendar /> Calendar
                  </a>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* ── moments ── */}
        <section className="moments">
          <p className="eyebrow" data-r>
            Moments
          </p>
          <h2 className="h2" data-r>
            Our story, in frames
          </h2>
          <div className="gal">
            {W.gallery.map((g, i) => (
              <button
                key={g.src}
                type="button"
                className={`gal-item is-${g.shape}`}
                onClick={() => setLightbox(i)}
                aria-label={`Open photo: ${g.caption}`}
                data-r
                style={
                  {
                    "--d": `${(i % 2) * 140}ms`,
                    "--kd": `${-i * 2.7}s`,
                    "--kx": `${i % 2 ? 2.2 : -2.2}%`,
                    "--ky": `${i % 3 === 0 ? -1.6 : 1.4}%`,
                  } as CSSProperties
                }
              >
                <img src={photo(g.src, true)} alt={g.caption} loading="lazy" style={{ objectPosition: g.focus }} />
                <span className="gal-cap">{g.caption}</span>
              </button>
            ))}
          </div>
          <p className="gal-hint">Tap any photo to view</p>
        </section>

        {/* ── rsvp ── */}
        <section className="rsvp" id="rsvp">
          <Lotus className="orn" />
          <p className="eyebrow" data-r>
            RSVP
          </p>
          <h2 className="h2" data-r>
            Will you join us?
          </h2>
          {W.rsvp.deadline && (
            <p className="rsvp-by" data-r>
              Kindly reply by {W.rsvp.deadline}
            </p>
          )}
          <Rsvp guest={guest} />
          {W.rsvp.contacts.length > 0 && (
            <div className="contacts" data-r>
              {W.rsvp.contacts.map((c) => (
                <div key={c.phone} className="contact">
                  <div>
                    <b>{c.name}</b>
                    <small>{c.relation}</small>
                  </div>
                  <a href={`tel:${c.phone}`} aria-label={`Call ${c.name}`}>
                    <FiPhone />
                  </a>
                  <a href={`https://wa.me/${c.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${c.name}`}>
                    <FaWhatsapp />
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ── closing ── */}
        <section className="finale">
          <div className="finale-photo" data-px="-0.08">
            <img src={photo("embrace")} alt="" loading="lazy" />
          </div>
          <div className="finale-copy">
            <p className="finale-big" data-r>
              See you on the <em>{ordinal(Number(MAIN.date.slice(8)))}</em>
            </p>
            <p className="finale-text" data-r>
              {W.closing}
            </p>
            <p className="finale-sign" data-r>
              <span>With love &amp; blessings</span>
              {W.hosts}
            </p>
            <p className="finale-tag" data-r>
              {W.hashtag}
            </p>
            <button type="button" className="btn-ghost" onClick={share} data-r>
              {copied ? <FiCheck /> : <FiShare2 />} {copied ? "Copied — paste anywhere" : "Share the invitation"}
            </button>
          </div>
          <p className="credit">{W.madeBy}</p>
        </section>
      </main>

      {phase === "open" && W.music && (
        <button type="button" className="fab" onClick={toggleMusic} aria-label={playing ? "Pause music" : "Play music"}>
          {playing ? <FiVolume2 /> : <FiVolumeX />}
        </button>
      )}

      {lightbox !== null && <Lightbox start={lightbox} onClose={closeLightbox} />}
    </div>
  );
}
