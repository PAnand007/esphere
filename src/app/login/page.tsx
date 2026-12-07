import { Metadata } from "next";
import { AuthLayout } from "@/components/AuthLayout";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign In | ABC Institute ERP",
  description: "Sign in to open your student, faculty, or administration portal.",
};

export default function LoginPage() {
  return (
    <AuthLayout activeTab="login">
      <LoginForm />
    </AuthLayout>
  );
}
