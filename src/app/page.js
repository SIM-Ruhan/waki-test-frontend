"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  FiMessageSquare,
  FiMic,
  FiImage,
  FiPackage,
  FiUsers,
  FiCalendar,
  FiTrendingUp,
  FiInstagram,
  FiShoppingBag,
  FiCheck,
  FiArrowDown,
  FiArrowUpRight,
  FiClock,
  FiShield,
  FiCreditCard,
} from "react-icons/fi";
import Planet from "./component/Planet";
const workflow = [
  {
    label: "01 / CUSTOMER MESSAGE",
    title: "The customer asks a question",
    body: "Customers can write in Bangla, Banglish, or English, send a voice note, or attach a product photo.",
    customer: "Apu, etar gold color ache?",
    assistant: "Let me check the gold variant for you.",
    Icon: FiMessageSquare,
  },
  {
    label: "02 / CATALOGUE LOOKUP",
    title: "The assistant checks your information",
    body: "It checks your catalogue and knowledge for matching products, variants, prices, and stock.",
    customer: "Orbit bracelet · Gold",
    assistant: "জি, gold variant স্টকে আছে। দাম ৳৬৫০।",
    Icon: FiPackage,
  },
  {
    label: "03 / CUSTOMER REQUEST",
    title: "The customer can place a request",
    body: "The assistant collects order or booking details and asks the customer to confirm before saving the request.",
    customer: "একটা অর্ডার করতে চাই",
    assistant: "অর্ডারটি নিশ্চিত করবেন? মোট ৳৬৫০।",
    Icon: FiShoppingBag,
  },
  {
    label: "04 / TEAM HANDOFF",
    title: "Your team can take over",
    body: "A teammate can take control of a conversation when it needs personal attention.",
    customer: "আমি একজন মানুষের সাথে কথা বলতে চাই",
    assistant: "অবশ্যই। আমাদের টিমকে জানাচ্ছি।",
    Icon: FiUsers,
  },
];

const features = [
  [FiMessageSquare, "One shared inbox", "Manage website and social conversations in one workspace."],
  [FiMic, "Understand voice notes", "Transcribe audio and understand Bangla, Banglish, and English."],
  [FiImage, "Understand product photos", "Use your catalogue information to help identify products."],
  [FiPackage, "Answer from your catalogue", "Check product variants, prices, and stock."],
  [FiUsers, "Bring in your team", "Pause AI replies and let a teammate handle the conversation."],
  [FiCalendar, "Manage orders and bookings", "Collect details and review customer requests."],
];

const faqs = [
  [
    "What happens after the 20 free messages?",
    "Your first 20 AI-handled customer messages are free. After that, each costs ৳0.50. A ৳1,000 pack includes 2,000 messages, and a ৳3,000 pack includes 6,000 messages. Each pack is valid for 30 days from payment.",
  ],
  [
    "What counts as a billable message?",
    "An incoming customer message counts when AI sends a reply or creates a usable inbox draft. Staff replies, unanswered messages, reminders, and duplicate deliveries are free.",
  ],
  [
    "Can my team answer customers?",
    "Yes. Your team can use the shared inbox, take over from AI, and resume AI when ready.",
  ],
  [
    "Can it answer using my products and prices?",
    "Add your products, variants, prices, stock, and business policies to the workspace. The assistant uses that information when replying.",
  ],
  [
    "How do I connect Messenger, Instagram, and WhatsApp?",
    "Connect a Facebook Page through Meta in the Channels section. Instagram must be a professional account linked to that Page. WhatsApp connects through the WhatsApp Business Cloud API.",
  ],
  [
    "What happens if my message balance runs out?",
    "Automated replies pause when your free messages and prepaid balance are used. Your inbox remains available for staff replies.",
  ],
];

const reveal = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};



export default function Home() {
  const [activeStep, setActiveStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const step = workflow[activeStep];
  const StepIcon = step.Icon;

  useEffect(() => {
    if (paused || reduceMotion) return;

    const timer = setInterval(() => {
      setActiveStep((current) => (current + 1) % workflow.length);
    }, 4200);

    return () => clearInterval(timer);
  }, [paused, reduceMotion]);

  

  return (
    <main className="space overflow-hidden">
      <Planet />

      <section className="hero flex flex-col items-center justify-center">
        <motion.div
          className="max-w-4xl"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <p className="kicker">AI SALES & CUSTOMER AUTOMATION</p>
          <h1 className="font">
            Every conversation,
            <br />
            <em>closer to a sale.</em>
          </h1>
          <p>
            Help customers, check products, and manage orders or bookings from
            one AI workspace built for shops and service teams in Bangladesh.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link className="mint gap-2 no-underline" href="/registration">
              Try 20 messages free <FiArrowUpRight />
            </Link>
            <a className="ghost gap-2 no-underline" href="#workflow">
              See how it works <FiArrowDown />
            </a>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-2">
            {["20 free messages", "৳0.50 per message after", "Your team stays in control"].map(
              (item) => (
                <span
                  className="inline-flex items-center gap-2 rounded-full border border-slate-400/30 bg-slate-950/60 px-4 py-2 text-sm text-slate-200"
                  key={item}
                >
                  <FiCheck className="text-emerald-300" />
                  {item}
                </span>
              ),
            )}
          </div>
        </motion.div>

        <motion.div
          className="mt-12 inline-flex items-center gap-3 rounded-full border border-slate-400/30 bg-slate-950/70 px-5 py-3 text-sm text-slate-200"
          animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
          Messenger · Instagram · WhatsApp · Website chat
        </motion.div>
      </section>

      <section className="orbitsection">
        <motion.div
          className="mx-auto mb-10 max-w-3xl text-center"
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <p className="kicker">ONE WORKSPACE · YOUR CHANNELS</p>
          <h2>Meet customers where they message</h2>
          <p className="text-lg leading-7 text-slate-300">
            Bring conversations into one shared inbox. Your team can review
            messages, follow up, and take over whenever needed.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [FiMessageSquare, "Messenger", "Facebook Page conversations"],
            [FiInstagram, "Instagram", "Messages from your professional account"],
            [FiMessageSquare, "WhatsApp", "WhatsApp Business Cloud API"],
            [FiShoppingBag, "Website chat", "A chat widget for your website"],
          ].map(([Icon, title, description], index) => (
            <motion.article
              className="flex items-center gap-4 p-5"
              key={title}
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              whileHover={reduceMotion ? undefined : { y: -5 }}
            >
              <Icon className="shrink-0" />
              <div>
                <h3 className="m-0 text-lg">{title}</h3>
                <p className="mt-1 text-sm">{description}</p>
              </div>
              <FiCheck className="ml-auto shrink-0 text-emerald-300" />
            </motion.article>
          ))}
        </div>
      </section>

      <section className="orbitsection" id="workflow">
        <motion.div
          className="mx-auto mb-10 max-w-3xl text-center"
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <p className="kicker">A CUSTOMER MESSAGE, STEP BY STEP</p>
          <h2>From first question to a team handoff</h2>
          <p className="text-lg leading-7 text-slate-300">
            Select a step to explore the sample conversation, or let the
            walkthrough play.
          </p>
        </motion.div>

        <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="grid content-start gap-2">
            {workflow.map((item, index) => {
              const Icon = item.Icon;

              return (
                <button
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left text-slate-100 transition ${
                    index === activeStep
                      ? "border-emerald-300 bg-emerald-950/60"
                      : "border-slate-400/30 bg-slate-950/60 hover:border-emerald-300/60"
                  }`}
                  key={item.label}
                  onClick={() => {
                    setActiveStep(index);
                    setPaused(true);
                  }}
                  aria-pressed={index === activeStep}
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-300/10 text-emerald-300">
                    <Icon />
                  </span>
                  <span>
                    <small className="block text-[10px] tracking-widest text-emerald-200">
                      {item.label}
                    </small>
                    <strong className="mt-1 block">{item.title}</strong>
                  </span>
                </button>
              );
            })}

            <button
              className="justify-self-start px-1 py-2 text-sm text-slate-300 hover:text-emerald-200"
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? "Play walkthrough" : "Pause walkthrough"}
            </button>
          </div>

          <div className="grid min-h-[360px] content-center rounded-3xl border border-slate-400/30 bg-slate-950/70 p-6 backdrop-blur-lg sm:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
              >
                <small className="tracking-widest text-emerald-200">{step.label}</small>
                <div className="mt-4 flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-300/10 text-emerald-300">
                    <StepIcon />
                  </span>
                  <h3 className="m-0 text-2xl sm:text-3xl">{step.title}</h3>
                </div>
                <p className="mt-4 leading-7 text-slate-300">{step.body}</p>

                <div className="mt-6 rounded-2xl border border-slate-400/20 bg-slate-900/80 p-4">
                  <div className="mb-4 flex items-center gap-2 text-xs text-slate-400">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
                    Sample customer conversation
                  </div>
                  <blockquote className="m-0 mb-3 max-w-[90%] rounded-2xl rounded-bl-sm bg-sky-950/80 p-3 text-slate-100">
                    {step.customer}
                  </blockquote>
                  <blockquote className="ml-auto m-0 max-w-[90%] rounded-2xl rounded-br-sm bg-emerald-950/90 p-3 text-emerald-50">
                    {step.assistant}
                  </blockquote>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      <section className="orbitsection">
        <motion.div
          className="mx-auto mb-10 max-w-3xl text-center"
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <p className="kicker">BUILT AROUND YOUR BUSINESS</p>
          <h2>Useful tools from one workspace</h2>
        </motion.div>

        <div className="featuregrid">
          {features.map(([Icon, title, body], index) => (
            <motion.article
              key={title}
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: index * 0.07 }}
              whileHover={reduceMotion ? undefined : { y: -5 }}
            >
              <Icon />
              <h3>{title}</h3>
              <p>{body}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="orbitsection grid items-center gap-10 lg:grid-cols-2">
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <p className="kicker">MORE THAN REPLIES</p>
          <h2>Keep your sales and service work moving</h2>
          <p className="mt-5 text-lg leading-8 text-slate-300">
            Organize products, review conversations, manage leads, approve
            orders, and handle service bookings. Your workspace also includes
            brand audits, competitor comparisons, and marketing funnel tools.
          </p>
          <Link className="ghost mt-5 inline-flex gap-2 no-underline" href="/registration">
            Explore your workspace <FiArrowUpRight />
          </Link>
        </motion.div>

        <motion.div
          className="rounded-3xl border border-slate-400/30 bg-slate-950/70 px-5 backdrop-blur-lg"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
        >
          {[
            [FiMessageSquare, "Inbox", "Customer conversations"],
            [FiPackage, "Catalogue", "Products and stock"],
            [FiCalendar, "Orders and bookings", "Requests to review"],
            [FiTrendingUp, "Marketing tools", "Audit, compare, and plan"],
          ].map(([Icon, title, description]) => (
            <div className="flex items-center gap-4 border-b border-slate-400/20 py-5 last:border-0" key={title}>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-300/10 text-emerald-300">
                <Icon />
              </span>
              <div className="flex-1">
                <strong className="block">{title}</strong>
                <small className="text-slate-400">{description}</small>
              </div>
              <FiArrowUpRight className="text-emerald-200" />
            </div>
          ))}
        </motion.div>
      </section>

      <section className="orbitsection" id="pricing">
        <motion.div
          className="mx-auto mb-10 max-w-3xl text-center"
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <p className="kicker">PREPAID MESSAGE PACKS</p>
          <h2>Start free, then pay by usage</h2>
          <p className="text-lg leading-7 text-slate-300">
            Your first 20 AI-handled customer messages are free. After that,
            each qualifying message costs ৳0.50.
          </p>
        </motion.div>

        <div className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-2">
          {[
            ["৳1,000", "2,000 messages"],
            ["৳3,000", "6,000 messages"],
          ].map(([price, messages], index) => (
            <motion.article
              className="text-center"
              key={price}
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.1 }}
              whileHover={reduceMotion ? undefined : { y: -5 }}
            >
              <FiCreditCard className="mx-auto" />
              <h3 className="mt-4 text-3xl">{price}</h3>
              <strong>{messages}</strong>
              <p className="mt-4 flex items-center justify-center gap-2">
                <FiClock /> Valid for 30 days from payment
              </p>
              <Link className="mint mt-3 no-underline" href="/pricing">
                View billing options
              </Link>
            </motion.article>
          ))}
        </div>

        <p className="mx-auto mt-6 max-w-2xl text-center text-sm leading-6 text-slate-400">
          AI replies and usable inbox drafts count once. Staff replies are free.
          Prepaid packs renew manually.
        </p>
      </section>

      <section className="orbitsection grid items-center gap-10 lg:grid-cols-2">
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <p className="kicker">YOUR TEAM STAYS IN CONTROL</p>
          <h2>Review, guide, or take over</h2>
          <p className="mt-5 leading-7 text-slate-300">
            Set the assistant’s tone and language, add product and policy
            information, and choose how it handles conversations. Teammates
            can step in from the inbox whenever needed.
          </p>
        </motion.div>

        <div className="grid gap-3">
          {[
            "Start in draft mode and review AI responses.",
            "Use your catalogue, prices, and business policies.",
            "Pause automation and reply as a teammate.",
            "Keep customer conversations in your workspace.",
          ].map((item, index) => (
            <motion.div
              className="flex items-center gap-3 rounded-2xl border border-slate-400/30 bg-slate-950/60 p-4 text-slate-200"
              key={item}
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.07 }}
            >
              <FiShield className="shrink-0 text-emerald-300" />
              {item}
            </motion.div>
          ))}
        </div>
      </section>

      <section className="orbitsection" id="faq">
        <motion.div
          className="mx-auto mb-10 max-w-3xl text-center"
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <p className="kicker">QUESTIONS, ANSWERED</p>
          <h2>Before you get started</h2>
        </motion.div>

        <div className="mx-auto grid max-w-4xl gap-3">
          {faqs.map(([question, answer], index) => (
            <motion.details
              className="rounded-2xl border border-slate-400/30 bg-slate-950/65 p-5"
              key={question}
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <summary className="cursor-pointer font-semibold text-slate-100">
                {question}
              </summary>
              <p className="mb-0 mt-3 leading-7 text-slate-300">{answer}</p>
            </motion.details>
          ))}
        </div>
      </section>

      <motion.footer
        className="orbitsection pb-20 text-center"
        variants={reveal}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55 }}
      >
        <p className="kicker">WAKI-AI · SALES & CUSTOMER OPERATIONS</p>
        <h2>Let AI handle the first reply.</h2>
        <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-300">
          Start with 20 free AI-handled customer messages and connect your
          workspace when you’re ready.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link className="mint inline-flex gap-2 no-underline" href="/registration">
            Create your workspace <FiArrowUpRight />
          </Link>
          <Link className="inline-flex gap-2 no-underline mint" href="/pricing">
            View message packs <FiArrowUpRight />
          </Link>
        </div>
      </motion.footer>
    </main>
  );
}