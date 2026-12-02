import { cookies } from "next/headers";
import { subscribe, unsubscribe } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";
import {
  SUBSCRIBED_VALUE,
  SUBSCRIPTION_COOKIE,
} from "@/lib/subscription";

export async function isSubscribed() {
  const cookieStore = await cookies();
  return cookieStore.get(SUBSCRIPTION_COOKIE)?.value === SUBSCRIBED_VALUE;
}

export async function SubscriptionStatus() {
  if (await isSubscribed()) {
    return (
      <div className="flex items-center gap-2">
        <span className="border border-foreground px-3 py-1 text-xs font-bold uppercase tracking-widest">
          Subscribed
        </span>
        <form action={unsubscribe}>
          <SubmitButton
            pendingLabel="Leaving..."
            className="px-2 py-1 text-xs uppercase tracking-widest text-muted underline-offset-4 hover:text-foreground hover:underline"
          >
            Unsubscribe
          </SubmitButton>
        </form>
      </div>
    );
  }

  return (
    <form action={subscribe}>
      <SubmitButton
        pendingLabel="Subscribing..."
        className="bg-accent px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent-foreground hover:opacity-90"
      >
        Subscribe
      </SubmitButton>
    </form>
  );
}

export function SubscriptionStatusFallback() {
  return (
    <div
      aria-hidden
      className="h-8 w-24 animate-pulse bg-surface"
    />
  );
}
