// The authenticated Studio UI stays in its client component.
import { StudioClient } from "./StudioClient";

export const dynamic = "force-static";

export default function StudioPage() {
  return <StudioClient />;
}
