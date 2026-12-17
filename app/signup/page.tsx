import { redirect } from "next/navigation";
import AuthForm from "../../components/auth/AuthForm";
import AuthShell from "../../components/auth/AuthShell";
import { getCurrentUser } from "../../lib/auth/dal";
import { DEFAULT_AFTER_LOGIN, safeNextPath } from "../../lib/auth/redirect";

export const metadata = { title: "Create Account | NSBE at Penn State Harrisburg" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect(DEFAULT_AFTER_LOGIN);
  const safeNext = safeNextPath(next);

  return (
    <AuthShell
      eyebrow="Create an account"
      lines={["Find your", "place."]}
      intro="Torch Tokens are credited when an admin imports an event check-in file. If your email was on a previous check-in, matching your account email automatically credits those tokens when you sign up. Contact an admin if an event is missing."
    >
      <AuthForm
        mode="signup"
        next={next ? safeNext : undefined}
        showJoinCode={Boolean(process.env.JOIN_CODE?.trim())}
      />
    </AuthShell>
  );
}
