"use client";

import * as P from "@/demos/primitives";
import * as B from "@/demos/blocks";

const DEMOS: Record<string, () => React.ReactNode> = {
  "fire-button": P.FireButtonDemo,
  keycap: P.KeycapDemo,
  "copy-button": P.CopyButtonDemo,
  "code-block": P.CodeBlockDemo,
  terminal: P.TerminalDemo,
  "status-pill": P.StatusPillDemo,
  "stat-card": P.StatCardDemo,
  "password-input": P.PasswordInputDemo,
  "empty-state": P.EmptyStateDemo,
  "grid-paper": P.GridPaperDemo,
  "auth-card": B.AuthCardDemo,
  "auth-gate": B.AuthGateDemo,
  "upload-dropzone": B.UploadDropzoneDemo,
  "waitlist-form": B.WaitlistFormDemo,
  "live-list": B.LiveListDemo,
  "user-menu": B.UserMenuDemo,
  "pricing-table": B.PricingTableDemo,
  "dashboard-shell": B.DashboardShellDemo,
  comments: B.CommentsDemo,
  "profile-card": B.ProfileCardDemo,
  "poll-card": B.PollCardDemo,
  "notification-bell": B.NotificationBellDemo,
  "presence-avatars": B.PresenceAvatarsDemo,
  "reaction-bar": B.ReactionBarDemo,
  "activity-feed": B.ActivityFeedDemo,
  "review-card": B.ReviewCardDemo,
};

export function Demo({ name }: { name: string }) {
  const D = DEMOS[name];
  return D ? <D /> : null;
}
