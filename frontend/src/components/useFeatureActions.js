import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { bookmarksAPI, featuresAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function useFeatureActions(onUpdate) {
  const { user, isCompanyAccount } = useAuth();
  const { showToast } = useToast();
  const [pending, setPending] = useState(new Set());
  const [voted, setVoted] = useState({});
  const locks = useRef(new Set());
  const personalId = isCompanyAccount ? null : user?.id;
  const bookmarks = useQuery({ queryKey: ["bookmarked-feature-ids", personalId], queryFn: bookmarksAPI.getIds, enabled: Boolean(personalId) });
  const subscriptions = useQuery({ queryKey: ["subscribed-feature-ids", personalId], queryFn: featuresAPI.getSubscribedIds, enabled: Boolean(personalId) });

  const hasVoted = id => Boolean(personalId && voted[personalId]?.includes(id));
  const isBookmarked = id => (Array.isArray(bookmarks.data) ? bookmarks.data : []).includes(id);
  const isSubscribed = id => (Array.isArray(subscriptions.data) ? subscriptions.data : []).includes(id);

  async function perform(action, id, request, onSuccess) {
    if (!personalId) {
      showToast(user ? "Use a personal account to participate." : "Sign in to participate.", "error");
      return;
    }
    const key = `${action}:${id}`;
    if (locks.current.has(key)) return;
    locks.current.add(key);
    setPending(new Set(locks.current));
    try {
      const result = await request(id);
      if (!result || result.error) throw new Error(result?.error || "The request could not be completed.");
      await onSuccess(result);
    } catch (error) {
      showToast(error.message || "The request could not be completed.", "error");
    } finally {
      locks.current.delete(key);
      setPending(new Set(locks.current));
    }
  }

  return {
    hasVoted,
    isBookmarked,
    isSubscribed,
    votePending: id => pending.has(`vote:${id}`),
    actionPending: id => pending.has(`bookmark:${id}`) || pending.has(`follow:${id}`),
    vote: id => {
      if (hasVoted(id)) return;
      return perform("vote", id, featuresAPI.vote, result => {
        setVoted(previous => ({ ...previous, [personalId]: [...(previous[personalId] || []), id] }));
        onUpdate(id, { votes: result.votes });
        showToast("Vote recorded.", "success");
      });
    },
    bookmark: id => perform("bookmark", id, bookmarksAPI.toggle, () => bookmarks.refetch()),
    follow: id => perform("follow", id, isSubscribed(id) ? featuresAPI.unsubscribe : featuresAPI.subscribe, () => subscriptions.refetch()),
  };
}
