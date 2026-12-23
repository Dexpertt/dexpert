"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, PhoneCall } from "lucide-react";
import { callbackSchema, type CallbackInput } from "@/lib/validation";
import { submitLead } from "@/lib/submit-lead";
import { trackLeadConversion } from "@/lib/track-conversion";
import { Input, Textarea, Label, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

/** Short, large-type call-back form used on ad landing pages. */
export function CallbackForm({ source }: { source: string }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CallbackInput>({ resolver: zodResolver(callbackSchema) });

  const onSubmit = async (data: CallbackInput) => {
    setError(null);
    try {
      await submitLead(source, data);
      trackLeadConversion();
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-center" role="status">
        <CheckCircle2 className="size-14 text-accent" aria-hidden />
        <h3 className="text-2xl font-semibold text-foreground">Thank you. We have your details.</h3>
        <p className="max-w-md text-lg text-muted">We will call you within one business day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
      <div>
        <Label htmlFor="cb-name" className="text-base">Your name *</Label>
        <Input id="cb-name" autoComplete="name" className="h-14 text-lg" aria-invalid={!!errors.name} {...register("name")} />
        <FieldError message={errors.name?.message} />
      </div>
      <div>
        <Label htmlFor="cb-phone" className="text-base">Phone number *</Label>
        <Input id="cb-phone" type="tel" autoComplete="tel" className="h-14 text-lg" aria-invalid={!!errors.phone} {...register("phone")} />
        <FieldError message={errors.phone?.message} />
      </div>
      <div>
        <Label htmlFor="cb-email" className="text-base">Email *</Label>
        <Input id="cb-email" type="email" autoComplete="email" className="h-14 text-lg" aria-invalid={!!errors.email} {...register("email")} />
        <FieldError message={errors.email?.message} />
      </div>
      <div>
        <Label htmlFor="cb-business" className="text-base">Business name</Label>
        <Input id="cb-business" autoComplete="organization" className="h-14 text-lg" aria-invalid={!!errors.businessName} {...register("businessName")} />
        <FieldError message={errors.businessName?.message} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="cb-message" className="text-base">What would you like help with?</Label>
        <Textarea id="cb-message" rows={3} className="text-lg" aria-invalid={!!errors.message} placeholder="e.g. Google Ads, my Google Business Profile, Facebook page" {...register("message")} />
        <FieldError message={errors.message?.message} />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : <PhoneCall />} Request my call
        </Button>
        <p className="mt-3 text-sm text-muted">By submitting, you agree to be contacted about your enquiry and to our <Link href="/privacy-policy" className="underline hover:text-primary">Privacy Policy</Link>.</p>
        {error && <p role="alert" className="mt-3 text-base text-danger">{error}</p>}
      </div>
    </form>
  );
}
