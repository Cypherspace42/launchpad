import WaitlistForm from "./components/WaitlistForm";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-24">
      {/* Background gradient */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute left-1/2 top-0 -translate-x-1/2 h-[600px] w-[900px] rounded-full bg-gradient-to-b from-violet-100/60 to-transparent blur-3xl" />
      </div>

      <main className="flex w-full max-w-2xl flex-col items-center gap-8 text-center">
        {/* Badge */}
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">
          <span className="size-1.5 rounded-full bg-violet-500" />
          Coming soon
        </span>

        {/* Headline */}
        <h1 className="text-5xl font-bold tracking-tight text-zinc-950 sm:text-6xl">
          Ship faster.{" "}
          <span className="bg-gradient-to-r from-violet-600 to-indigo-500 bg-clip-text text-transparent">
            Build better.
          </span>
        </h1>

        {/* Subheadline */}
        <p className="max-w-lg text-lg leading-relaxed text-zinc-500">
          Launchpad gives you everything you need to go from idea to production
          in record time. Be the first to know when we launch.
        </p>

        {/* Waitlist form */}
        <WaitlistForm />

        {/* Social proof */}
        <p className="text-sm text-zinc-400">
          Join <span className="font-medium text-zinc-600">hundreds</span> of builders already on the list.
        </p>
      </main>
    </div>
  );
}
