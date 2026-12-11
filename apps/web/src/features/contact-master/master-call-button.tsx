"use client";

import { useAuth } from "@/features/auth";
import { loadMasterContactAction } from "@/server/actions/misc";
import { CONTACT_CARD_ID } from "@/shared/anchors";
import { ICONS } from "@/shared/icons";
import { ROUTES } from "@/shared/routes";
import { useErrorMessage } from "@/shared/use-error-message";
import { formatPhone, phoneHref, type Contact } from "@e-master/api";
import {
  Button,
  buttonVariants,
  cn,
  MonoLabel,
  PathIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Spinner,
} from "@e-master/ui";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";

type MasterCallButtonProps = {
  masterId: string;
  name: string;
  size?: "md" | "sm";
  className?: string;
};

type ContactState =
  | { status: "idle" | "loading" }
  | { status: "ready"; contact: Contact | null }
  | { status: "failed"; message: string };

/**
 * The call button on a catalog card. It stays on the catalog: a signed-in visitor gets the
 * master's phone in a popover, a guest signs in first and lands on the contact card.
 */
export function MasterCallButton({
  masterId,
  name,
  size = "md",
  className,
}: MasterCallButtonProps) {
  const t = useTranslations("master");
  const { viewer, openAuth } = useAuth();
  const errorMessage = useErrorMessage();
  const [state, setState] = useState<ContactState>({ status: "idle" });
  const [, startLoading] = useTransition();
  const label = `${t("call")} — ${name}`;
  const classes = cn(
    buttonVariants({ variant: "glow" }),
    "relative z-10 rounded-full p-0 hover:scale-[1.04] focus-visible:outline-offset-3",
    size === "md" ? "size-10 md:size-11" : "size-10",
    className,
  );
  const icon = (
    <PathIcon
      d={ICONS.phone}
      size={size === "md" ? 18 : 16}
      strokeWidth={1.9}
    />
  );

  if (!viewer) {
    return (
      <button
        type="button"
        aria-label={label}
        title={t("call")}
        className={classes}
        onClick={() =>
          openAuth({ next: `${ROUTES.master(masterId)}#${CONTACT_CARD_ID}` })
        }
      >
        {icon}
      </button>
    );
  }

  const load = (open: boolean) => {
    if (!open || state.status === "ready" || state.status === "loading") return;
    setState({ status: "loading" });
    startLoading(async () => {
      const result = await loadMasterContactAction(masterId);
      setState(
        result.ok
          ? { status: "ready", contact: result.data }
          : { status: "failed", message: errorMessage(result) },
      );
    });
  };

  return (
    <Popover onOpenChange={load}>
      <PopoverTrigger aria-label={label} title={t("call")} className={classes}>
        {icon}
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-[260px] flex-col gap-2.5 p-3">
        <div className="truncate text-sm font-semibold">{name}</div>
        {state.status === "ready" && state.contact ? (
          <>
            <div className="rounded-[10px] border border-line bg-ok-soft px-3 py-2.5">
              <MonoLabel className="text-ok">{t("phoneCaption")}</MonoLabel>
              <div className="tnum mt-0.5 text-base font-semibold">
                {formatPhone(state.contact.phone)}
              </div>
            </div>
            <Button asChild variant="glow" size="md">
              <a href={phoneHref(state.contact.phone)}>
                <PathIcon d={ICONS.phone} size={16} strokeWidth={1.75} />
                {t("call")}
              </a>
            </Button>
            {state.contact.telegram && (
              <Button asChild variant="outline" size="md" className="text-sm font-medium">
                <a
                  href={`https://t.me/${state.contact.telegram}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <PathIcon
                    d={ICONS.telegram}
                    size={15}
                    strokeWidth={1.75}
                    className="text-telegram"
                  />
                  {t("telegram", { username: state.contact.telegram })}
                </a>
              </Button>
            )}
          </>
        ) : state.status === "failed" ? (
          <p className="m-0 text-sm text-bad">{state.message}</p>
        ) : state.status === "ready" ? (
          <p className="m-0 text-sm text-fg-2">{t("contactUnavailable")}</p>
        ) : (
          <div className="grid h-[118px] place-items-center text-fg-3">
            <Spinner size={18} />
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
