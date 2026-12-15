import type { Metadata } from "next";
import { Bell, CheckCheck, Megaphone, Package, Trash2, UserRound } from "lucide-react";

import {
  deleteNotificationAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/actions/notifications";
import { EmptyState } from "@/components/ui/empty-state";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Notifications" };

const iconByType = {
  ORDER: Package,
  ACCOUNT: UserRound,
  SYSTEM: Megaphone,
} as const;

export default async function NotificationsPage() {
  const user = await requireUser("/account/notifications");
  const notifications = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: [{ readAt: "asc" }, { createdAt: "desc" }],
  });
  const unreadCount = notifications.filter((notification) => !notification.readAt).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl">Notifications</h2>
          <p className="text-bean-500 mt-1 text-sm">
            {unreadCount > 0
              ? `${unreadCount} unread order and account update${unreadCount === 1 ? "" : "s"}.`
              : "You are all caught up."}
          </p>
        </div>
        {unreadCount > 0 ? (
          <form action={markAllNotificationsReadAction}>
            <button
              type="submit"
              className="border-bean-900/15 text-bean-600 hover:bg-cream-100 hover:text-bean-950 inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors"
            >
              <CheckCheck className="size-3.5" aria-hidden="true" />
              Mark all read
            </button>
          </form>
        ) : null}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-6" aria-hidden="true" />}
          title="No notifications yet"
          description="Order confirmations, shipping updates, and account notices will appear here."
        />
      ) : (
        <ul className="space-y-3">
          {notifications.map((notification) => {
            const Icon = iconByType[notification.type];
            const unread = !notification.readAt;

            return (
              <li
                key={notification.id}
                className={cn(
                  "shadow-card flex gap-4 rounded-3xl border p-5 transition-colors",
                  unread ? "border-copper-200 bg-copper-50/60" : "border-bean-900/8 bg-white/55",
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full",
                    unread ? "bg-copper-100 text-copper-700" : "bg-cream-100 text-bean-500",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p
                      className={cn(
                        "text-sm",
                        unread ? "text-bean-950 font-semibold" : "text-bean-700 font-medium",
                      )}
                    >
                      {notification.title}
                    </p>
                    {unread ? (
                      <span className="bg-copper-600 text-cream-50 rounded-full px-2 py-0.5 text-[0.58rem] font-bold tracking-wider uppercase">
                        New
                      </span>
                    ) : null}
                  </div>
                  <p className="text-bean-500 mt-1 text-sm leading-relaxed">
                    {notification.message}
                  </p>
                  <p className="text-bean-300 mt-2 text-[0.65rem] tracking-wide uppercase">
                    {formatDateTime(notification.createdAt)}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-2">
                  {unread ? (
                    <form action={markNotificationReadAction}>
                      <input type="hidden" name="notificationId" value={notification.id} />
                      <button
                        type="submit"
                        className="text-copper-700 text-[0.68rem] font-semibold hover:underline"
                      >
                        Mark read
                      </button>
                    </form>
                  ) : null}
                  <form action={deleteNotificationAction}>
                    <input type="hidden" name="notificationId" value={notification.id} />
                    <button
                      type="submit"
                      className="text-bean-300 flex size-7 items-center justify-center rounded-full transition-colors hover:bg-red-50 hover:text-red-700"
                      aria-label={`Delete notification: ${notification.title}`}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
