import { subscribe } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";

export function SubscribeCta({ title }: { title: string }) {
  return (
    <section
      aria-labelledby="subscribe-heading"
      className="border-y-4 border-double border-foreground bg-surface p-6 text-center sm:p-10"
    >
      <h2
        id="subscribe-heading"
        className="font-serif text-3xl font-black tracking-tight"
      >
        Keep reading with Vercel Daily
      </h2>
      <p className="mx-auto mt-3 max-w-prose text-muted">
        Subscribe to unlock &ldquo;{title}&rdquo; and every other story. It&rsquo;s
        free, anonymous and takes one click.
      </p>
      <form action={subscribe} className="mt-6">
        <SubmitButton
          pendingLabel="Subscribing..."
          className="bg-accent px-6 py-3 text-sm font-bold uppercase tracking-widest text-accent-foreground hover:opacity-90"
        >
          Subscribe to read
        </SubmitButton>
      </form>
    </section>
  );
}
