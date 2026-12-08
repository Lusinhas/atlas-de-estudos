import { AccountFactors } from "~/features/identity/factors";
import type { StudentSession } from "~/features/identity/session";
import { ContentSection } from "~/features/identity/settings";
import { Password } from "./password";
import { Recovery } from "./recovery";

interface SecurityProps {
  state: StudentSession;
  refresh: () => void;
}

export function Security({ state, refresh }: SecurityProps) {
  return (
    <>
      <ContentSection rows title="Acesso">
        <Password />
      </ContentSection>
      <AccountFactors methods={state.methods} onChange={refresh} />
      <Recovery
        available={state.passwordRecoveryAvailable}
        totp={state.methods.includes("totp")}
      />
    </>
  );
}
