import { Button } from "@astryxdesign/core/Button";
import { signOutAction } from "@/actions/auth";

export default function NoAccessPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-5">
      <div className="max-w-md rounded-card border border-line bg-white p-8 text-center">
        <h1 className="text-title text-brand">No access yet</h1>
        <p className="mt-2 text-ink-muted">
          Your account is signed in, but it isn&apos;t an owner or editor. Ask the owner to give you a role in the dashboard.
        </p>
        <form action={signOutAction} className="mt-5 flex justify-center">
          <Button label="Sign out" type="submit" />
        </form>
      </div>
    </main>
  );
}
