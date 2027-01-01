import { Metadata } from "next";
import { AuthLayout } from "@/components/AuthLayout";
import { SignupForm } from "@/components/SignupForm";

export const metadata: Metadata = {
  title: "Register Account | ABC Institute ERP",
  description: "Create a student or faculty account with your institute records.",
};

export default function SignupPage() {
  return (
    <AuthLayout activeTab="signup">
      <SignupForm />
    </AuthLayout>
  );
}

