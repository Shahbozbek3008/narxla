"use client";

import { useAuth } from "@/features/auth";
import { Link } from "@/i18n/navigation";
import { CONTACT_CARD_ID } from "@/shared/anchors";
import { ICONS } from "@/shared/icons";
import { ROUTES } from "@/shared/routes";
import { buttonVariants, cn, PathIcon } from "@e-master/ui";
import { useTranslations } from "next-intl";

type MasterCallButtonProps = {
  masterId: string;
  name: string;
  size?: "md" | "sm";
  className?: string;
};

export function MasterCallButton({
  masterId,
  name,
  size = "md",
  className,
}: MasterCallButtonProps) {
  const t = useTranslations("master");
  const { viewer, openAuth } = useAuth();
  const target = `${ROUTES.master(masterId)}#${CONTACT_CARD_ID}`;
  const label = `${t("call")} — ${name}`;
  const classes = cn(
    buttonVariants({ variant: "glow" }),
    // sits above the card's stretched link
    "relative z-10 rounded-full p-0 hover:scale-[1.04] focus-visible:outline-offset-3",
    size === "md" ? "size-11" : "size-10",
    className,
  );
  const icon = (
    <PathIcon
      d={ICONS.phone}
      size={size === "md" ? 18 : 16}
      strokeWidth={1.9}
    />
  );

  if (viewer) {
    return (
      <Link
        href={target}
        aria-label={label}
        title={t("call")}
        className={classes}
      >
        {icon}
      </Link>
    );
  }
  return (
    <button
      type="button"
      aria-label={label}
      title={t("call")}
      className={classes}
      onClick={() => openAuth({ next: target })}
    >
      {icon}
    </button>
  );
}
