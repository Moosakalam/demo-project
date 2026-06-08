import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { BookingSection } from './components/BookingSection';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/book', label: 'Book Repair' },
  { to: '/contact', label: 'Contact' },
];

function Navbar() {
  return (
    <nav className="fixed inset-x-0 top-0 z-50 px-4 py-4 md:px-8">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between rounded-full border border-white/60 bg-white/75 px-5 py-3 shadow-[0_12px_45px_rgba(15,23,42,0.08)] backdrop-blur">
        <Link to="/" className="flex items-center gap-3 text-lg font-semibold tracking-tight text-slate-950">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-sky-500 text-xl text-white shadow-lg shadow-sky-500/30">A</span>
          Aegis Mobile Care
        </Link>

        <div className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="text-sm font-medium text-slate-600 transition hover:text-sky-600">
              {link.label}
            </Link>
          ))}
        </div>

        <Link
          to="/book"
          className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-600"
        >
          Book Now
        </Link>
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white px-6 py-12">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-950">Aegis Mobile Care</h3>
          <p className="mt-3 max-w-md text-sm leading-7 text-slate-600">
            Zero-cost demo booking system for a repair business, built with a local fallback and a production-ready Supabase path.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Visit us</h4>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Tolichowki, Hyderabad
            <br />
            (+91) 8919076275
            <br />
            bookings@aegismobilecare.demo
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Booking setup</h4>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Add your Supabase keys in `.env`, deploy the included Edge Function, and the demo upgrades to shared real-time slot blocking.
          </p>
        </div>
      </div>
    </footer>
  );
}

function HeroSection() {
  return (
    <section className="relative overflow-hidden px-6 pt-36 pb-24">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,#dbeafe,transparent_35%),radial-gradient(circle_at_top_right,#fef3c7,transparent_25%),linear-gradient(180deg,#f8fbff_0%,#ffffff_40%,#eef6ff_100%)]" />
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div>
          <p className="inline-flex rounded-full border border-sky-200 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-sky-700 shadow-sm">
            Zero-cost booking demo
          </p>
          <h1 className="mt-6 max-w-4xl text-5xl font-semibold tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
            Real-time booking for a repair shop, built for free and ready to demo.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            Customers can choose slots, submit their repair details, and instantly block availability. You can demo it locally today and switch to Supabase for shared live data without rewriting the UI.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link
              to="/book"
              className="rounded-full bg-slate-950 px-7 py-4 text-center text-sm font-semibold text-white transition hover:bg-sky-600"
            >
              Open booking system
            </Link>
            <Link
              to="/services"
              className="rounded-full border border-slate-300 bg-white px-7 py-4 text-center text-sm font-semibold text-slate-700 transition hover:border-sky-300 hover:text-sky-700"
            >
              See services
            </Link>
          </div>
        </div>

        <div className="grid gap-4">
          {[
            {
              title: 'Atomic booking flow',
              copy: 'The included Supabase Edge Function claims the slot and writes the booking in one transaction-safe flow.',
            },
            {
              title: 'Live slot blocking',
              copy: 'Realtime subscriptions update every open client as soon as a booking lands, so duplicate appointments do not slip through.',
            },
            {
              title: 'Free-stack friendly',
              copy: 'Supabase, Vercel, and email-first notifications are enough for a convincing working demo at zero cost.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-[1.75rem] border border-white/70 bg-white/85 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur">
              <h2 className="text-xl font-semibold text-slate-950">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{item.copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomePage() {
  return (
    <main>
      <HeroSection />
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-7xl rounded-[2rem] border border-slate-200 bg-white p-8 shadow-[0_18px_60px_rgba(15,23,42,0.06)] md:p-10">
          <div className="grid gap-8 lg:grid-cols-3">
            {[
              ['1. Choose slot', 'Customers pick from available times and see taken slots disabled immediately.'],
              ['2. Capture repair details', 'Name, phone, email, and issue details feed straight into the booking payload and admin notifications.'],
              ['3. Notify the business', 'Use email-first admin alerts for demos and optionally add WhatsApp or SMS later if needed.'],
            ].map(([title, copy]) => (
              <div key={title}>
                <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function ServicesPage() {
  const services = [
    'Screen replacement',
    'Battery replacement',
    'Water damage diagnosis',
    'Charging port repair',
    'Back glass replacement',
    'Speaker and microphone repair',
  ];

  return (
    <main className="px-6 pt-32 pb-20">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">Repair services</p>
          <h1 className="mt-4 text-5xl font-semibold tracking-tight text-slate-950">Built around repair appointments that are easy to book.</h1>
          <p className="mt-6 text-lg leading-8 text-slate-600">
            The booking engine is flexible enough for quick services, diagnostics, and walk-in overflow. Each slot can carry a service label so your team knows what kind of repair is coming in.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <div key={service} className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-[0_16px_45px_rgba(15,23,42,0.05)]">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">Service</p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-950">{service}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Suitable for one-hour bookings with confirmation, admin notification, and conflict-safe availability updates.
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

function BookingPage() {
  return (
    <main className="px-6 pt-32 pb-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-700">Book an appointment</p>
          <h1 className="mt-4 text-5xl font-semibold tracking-tight text-slate-950">A fully working booking flow for your demo.</h1>
          <p className="mt-6 text-lg leading-8 text-slate-600">
            This page is designed to be usable now and production-ready later. If no Supabase keys are present, it runs in local demo mode. Add the included backend pieces and it becomes a shared online booking system.
          </p>
        </div>
        <BookingSection />
      </div>
    </main>
  );
}

function ContactPage() {
  return (
    <main className="px-6 pt-32 pb-20">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-[2rem] bg-slate-950 p-8 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">Contact</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">Need walk-in support or custom device repairs?</h1>
          <p className="mt-4 text-base leading-8 text-slate-300">
            Use the booking page for appointment-based work, or contact the store directly for urgent diagnostics and enterprise device batches.
          </p>
          <div className="mt-8 space-y-4 text-sm text-slate-200">
            <p>Tolichowki, Hyderabad</p>
            <p>(+91) 8919076275</p>
            <p>bookings@aegismobilecare.demo</p>
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-[0_18px_60px_rgba(15,23,42,0.06)]">
          <h2 className="text-3xl font-semibold text-slate-950">Implementation notes</h2>
          <ul className="mt-6 space-y-4 text-sm leading-7 text-slate-600">
            <li>The project now includes a local demo booking mode so you can showcase the UX immediately.</li>
            <li>Add Supabase environment variables to switch the app to real shared data and realtime slot updates.</li>
            <li>Use the included SQL and Edge Function files to set up tables, RLS, and admin notifications.</li>
          </ul>
          <Link
            to="/book"
            className="mt-8 inline-flex rounded-full bg-sky-500 px-6 py-4 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
          >
            Go to booking system
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbff_0%,#ffffff_28%,#f4f8ff_100%)] text-slate-950">
        <Navbar />
        <div className="min-h-screen">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/book" element={<BookingPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
