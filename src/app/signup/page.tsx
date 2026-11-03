import { Metadata } from "next";
import { AuthLayout } from "@/components/AuthLayout";
import { SignupForm } from "@/components/SignupForm";

export const metadata: Metadata = {
  title: "Register Account | College ERP Portal",
  description: "Create your student or faculty account for the College ERP portal.",
};

export default function SignupPage() {
  return (
    <AuthLayout activeTab="signup">
      <SignupForm />
    </AuthLayout>
  );
}

