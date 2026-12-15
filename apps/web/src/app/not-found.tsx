import { Button } from "@astryxdesign/core/Button";
import { Container } from "@salora/ui/components/container";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="text-eyebrow text-gold">404</p>
      <h1 className="mt-2 text-title text-brand">We couldn&apos;t find that page</h1>
      <p className="mt-3 text-ink-muted">It may have moved. The menu and plans are a click away.</p>
      <div className="mt-6 flex justify-center">
        <Button label="Back to home" href="/" variant="primary" />
      </div>
    </Container>
  );
}
