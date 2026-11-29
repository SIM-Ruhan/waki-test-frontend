"use client"
import { motion , useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useCallback } from "react";

const { FiGithub, FiArrowUpRight } = require("react-icons/fi");

function WakiFooter() {
  const reduceMotion = useReducedMotion();

 
  const attachBeam = useCallback((footer) => {
    if (!footer) return;

    const letters = [...footer.querySelectorAll("[data-footer-letter]")];
    const pointer = { x: 0.58, y: 0.65, inside: false };
    let beam = 58;
    let elapsed = 0;
    let previousTime = 0;
    let frame = 0;
    let visible = false;

    // Give each letter the same background coordinates as the footer.
    // Measuring the wrappers keeps the light aligned during letter animations.
    function measure() {
      const bounds = footer.getBoundingClientRect();
      footer.style.setProperty("--field-w", `${bounds.width}px`);
      footer.style.setProperty("--field-h", `${bounds.height}px`);

      for (const letter of letters) {
        const box = letter.getBoundingClientRect();
        letter.style.setProperty("--offset-x", `${bounds.left - box.left}px`);
        letter.style.setProperty("--offset-y", `${bounds.top - box.top}px`);
      }
    }

    function draw(time) {
      const dt = previousTime ? Math.min((time - previousTime) / 1000, 0.1) : 0;
      previousTime = time;
      elapsed += dt;

      const drift = 56 + 12 * Math.sin(elapsed * 0.3);
      const target = pointer.inside ? 22 + pointer.x * 62 : drift;
      beam += (target - beam) * (1 - Math.exp(-4 * dt));

      footer.style.setProperty("--beam", `${beam.toFixed(2)}%`);
      frame = requestAnimationFrame(draw);
    }

    function updateAnimation() {
      cancelAnimationFrame(frame);
      previousTime = 0;

      if (visible && !document.hidden && !reduceMotion) {
        frame = requestAnimationFrame(draw);
      }
    }

    function movePointer(event) {
      if (reduceMotion || event.pointerType === "touch") return;

      const box = footer.getBoundingClientRect();
      pointer.inside = true;
      pointer.x = (event.clientX - box.left) / box.width;
      pointer.y = (event.clientY - box.top) / box.height;

      footer.style.setProperty("--pointer-x", `${pointer.x * 100}%`);
      footer.style.setProperty("--pointer-y", `${pointer.y * 100}%`);
      footer.style.setProperty("--glow", "0.26");
    }

    function leavePointer() {
      pointer.inside = false;
      footer.style.setProperty("--glow", "0");
    }

    const resize = new ResizeObserver(measure);
    resize.observe(footer);
    letters.forEach((letter) => resize.observe(letter));

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateAnimation();
    });

    measure();
    observer.observe(footer);
    footer.addEventListener("pointermove", movePointer);
    footer.addEventListener("pointerleave", leavePointer);
    document.addEventListener("visibilitychange", updateAnimation);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      footer.removeEventListener("pointermove", movePointer);
      footer.removeEventListener("pointerleave", leavePointer);
      document.removeEventListener("visibilitychange", updateAnimation);
    };
  }, [reduceMotion]);

  const columns = [
    {
      title: "Product",
      links: [
        ["How it works", "/#workflow"],
        ["Message packs", "/pricing"],
        ["Common questions", "/#faq"],
      ],
    },
    {
      title: "Workspace",
      links: [
        ["Sign in", "/login"],
        ["Sales inbox", "/dashboard/automation?tab=Inbox"],
        ["Brand audits & funnels", "/dashboard/brands"],
      ],
    },
  ];

  // Both surfaces use this gradient. The letters show it at full brightness.
  const light =
    "[background-image:radial-gradient(circle_at_var(--pointer-x)_var(--pointer-y),rgb(190_255_227/var(--glow)),transparent_24%),linear-gradient(115deg,#21434a_calc(var(--beam)_-_18%),#528477_calc(var(--beam)_-_7%),#caffdf_var(--beam),#579180_calc(var(--beam)_+_5%),#1e3b45_calc(var(--beam)_+_16%))]";

  const linkStyle =
    "inline-flex min-h-9 items-center rounded-sm text-sm text-slate-300 transition-colors hover:text-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300";

  return (
    <footer
      ref={attachBeam}
      aria-label="Site footer"
      className="relative isolate overflow-hidden border-t border-emerald-200/15 bg-[#060b17]/95 text-slate-100 [--beam:58%] [--glow:0] [--pointer-x:58%] [--pointer-y:65%]"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 opacity-[0.16] ${light}`}
      />

      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-6 pt-14 sm:px-10 lg:grid-cols-[1.6fr_1fr_1fr] lg:gap-x-16 lg:pt-20">
        <div className="col-span-2 lg:col-span-1">
          <Link
            href="/"
            aria-label="waki-ai home"
            className="inline-block rounded-sm text-3xl font-black tracking-tight focus-visible:outline-2 focus-visible:outline-emerald-300"
          >
            waki<span className="text-emerald-300">-ai</span>
          </Link>

          <p className="mt-3 max-w-sm text-sm leading-6 text-slate-300">
            One workspace for customer conversations, shop orders, bookings,
            and marketing in Bangladesh.
          </p>

          <Link
            href="/registration"
            className="group mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--mint)] px-4 py-2.5 text-sm font-semibold text-[#073021] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
          >
            Try 20 messages free
            <FiArrowUpRight
              aria-hidden="true"
              className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {columns.map(({ title, links }, index) => (
          <motion.nav
            key={title}
            aria-label={`Footer ${title.toLowerCase()}`}
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: index * 0.08 }}
          >
            <h2 className="text-sm! font-semibold! tracking-normal! text-emerald-200">
              {title}
            </h2>

            <motion.div
              aria-hidden="true"
              className="my-3 h-px origin-left bg-linear-to-r from-emerald-200/55 to-transparent"
              initial={reduceMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65, delay: index * 0.08 }}
            />

            <ul className="space-y-1">
              {links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className={linkStyle}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        ))}
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 sm:px-10">
        <small className="text-xs text-slate-400">
          © {new Date().getFullYear()} waki-ai
        </small>

        <a
          href="https://github.com/SIM-Ruhan/Ai-marketing-raw"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Project on GitHub (opens in a new tab)"
          title="View project on GitHub"
          className="grid size-10 place-items-center rounded-lg border border-emerald-100/20 bg-white/5 text-slate-300 backdrop-blur-sm transition-colors hover:border-emerald-200/60 hover:text-emerald-200 focus-visible:outline-2 focus-visible:outline-emerald-300"
        >
          <FiGithub aria-hidden="true" size={18} />
        </a>
      </div>

      <div
        aria-hidden="true"
        className="mt-6 flex h-[0.76em] select-none items-start justify-center overflow-hidden whitespace-nowrap text-[clamp(5rem,29vw,32rem)] leading-none font-black tracking-[-0.075em]"
      >
        {"waki-ai".split("").map((letter, index) => (
          <span key={index} data-footer-letter className="inline-block">
            <motion.span
              className={`inline-block bg-clip-text text-transparent [background-position:var(--offset-x)_var(--offset-y)] [background-size:var(--field-w)_var(--field-h)] ${light}`}
              initial={reduceMotion ? false : { opacity: 0, y: "0.24em" }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={reduceMotion ? undefined : { y: "-0.055em" }}
              whileTap={reduceMotion ? undefined : { y: "-0.1em" }}
              transition={{ type: "spring", stiffness: 280, damping: 20 }}
            >
              {letter}
            </motion.span>
          </span>
        ))}
      </div>
    </footer>
  );
}
export default WakiFooter;