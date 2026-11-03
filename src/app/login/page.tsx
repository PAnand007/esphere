import { Metadata } from "next";
import { AuthLayout } from "@/components/AuthLayout";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Login | College ERP Portal",
  description: "Sign in to access your student or faculty academic records.",
};

export default function LoginPage() {
  return (
    <AuthLayout activeTab="login">
      <LoginForm />
    </AuthLayout>
  );
}

