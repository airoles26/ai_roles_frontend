import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ReferralTracker() {
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ref = params.get("ref");

    if (!ref) return;

    const referral = {
      partner: ref,
      source: params.get("utm_source") || ref,
      medium: params.get("utm_medium") || "partner",
      campaign: params.get("utm_campaign") || "",
      captured_at: new Date().toISOString(),
    };

    localStorage.setItem(
      "quantahire_referral",
      JSON.stringify(referral)
    );
  }, [location.search]);

  return null;
}