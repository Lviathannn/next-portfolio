import { useMutation } from "@tanstack/react-query";
import { Form, Formik } from "formik";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  FormFieldCheckbox,
  FormFieldInput,
  FormFieldPassword,
} from "@/components/form";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { validateWithZod } from "@/lib/formik-zod";
import { signInSchema, type SignInValues } from "../schemas";

type SignInFormProps = {
  onSwitchToForgot: () => void;
  onSignedIn?: () => void | Promise<void>;
};

const initialValues: SignInValues = {
  email: "",
  password: "",
  rememberMe: true,
};

export function SignInForm({ onSwitchToForgot, onSignedIn }: SignInFormProps) {
  const signInMutation = useMutation({
    mutationFn: async (values: SignInValues) => {
      const { data, error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
      });

      if (error) {
        throw new Error(error.message || "Invalid email or password");
      }

      return data;
    },
    onMutate: () => {
      const toastId = toast.loading("Signing in", {
        description: "Verifying your credentials...",
      });
      return { toastId };
    },
    onSuccess: async (data, _values, context) => {
      toast.success("Signed in", {
        id: context?.toastId,
        description: data?.user?.email
          ? `Authenticated as ${data.user.email}`
          : "Opening CMS workspace",
      });
      await onSignedIn?.();
    },
    onError: (error, _values, context) => {
      toast.error("Sign in failed", {
        id: context?.toastId,
        description:
          error instanceof Error ? error.message : "Invalid email or password",
      });
    },
  });

  return (
    <div className="w-full space-y-8">
      <header className="space-y-2">
        <h1 className="text-foreground text-2xl leading-tight font-medium tracking-tight sm:text-[1.75rem]">
          Sign in to Asrul CMS
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Enter your admin credentials to manage portfolio content.
        </p>
      </header>

      <Formik<SignInValues>
        initialValues={initialValues}
        validate={validateWithZod(signInSchema)}
        onSubmit={async (values) => {
          await signInMutation.mutateAsync(values);
        }}
      >
        {({ isSubmitting }) => {
          const busy = isSubmitting || signInMutation.isPending;

          return (
            <Form noValidate className="space-y-5">
              <FormFieldInput
                name="email"
                label="Email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                disabled={busy}
              />

              <FormFieldPassword
                name="password"
                label="Password"
                autoComplete="current-password"
                placeholder="Enter your password"
                disabled={busy}
                labelRight={
                  <button
                    type="button"
                    onClick={onSwitchToForgot}
                    className="text-muted-foreground hover:text-foreground focus-visible:text-foreground cursor-pointer text-xs transition-colors duration-150 focus-visible:outline-none"
                  >
                    Forgot password?
                  </button>
                }
              />

              <FormFieldCheckbox
                name="rememberMe"
                label="Keep me signed in on this device"
                disabled={busy}
              />

              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? (
                  <>
                    <Loader2
                      size={16}
                      strokeWidth={1.75}
                      className="animate-spin"
                    />
                    Signing in
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={16} strokeWidth={1.75} />
                  </>
                )}
              </Button>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}
