package com.example.productfeedback.ai;

import com.example.productfeedback.ai.AiController.ChatTurn;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class AiService {
    private static final List<Topic> TOPICS = List.of(
            topic("password",
                    "Use Forgot password and follow the link sent to your email. You can sign in from the same page after resetting your password.",
                    "Forgot password", "/forgot-password"),
            topic("verification|verif(y|ied)",
                    "Open the verification link sent to your email. If the link expired, use the verification page to request a fresh email.",
                    "Verify email", "/verify-email"),
            topic("log[ -]?in|sign[ -]?in",
                    "Use your email and password to sign in. Workspace and platform administrators can select the sign-in option for their account.",
                    "Sign in", "/login"),
            topic("notifications?|alerts?|unread|subscri(be|bed|ption|ptions)|follow(ing)?",
                    "Open a feedback item and select Follow to receive updates. Use Notifications to read new alerts and mark them as read.",
                    "Notifications", "/notifications"),
            topic("invit(e|es|ed|ation|ations)|teammates?|members?|roles?",
                    "Open your workspace from Workspaces. If you can manage members, open Workspace settings to invite teammates and assign roles.",
                    "Workspaces", "/workspaces"),
            topic("publish|ship(ped)?|releas(e|es|ed)|changelog",
                    "To see a release, open its company board and choose Changelog. To publish one, complete the roadmap item in your workspace dashboard and select Publish release.",
                    "Browse changelogs", "/companies?view=changelog"),
            topic("roadmaps?|planned|prioriti[sz](e|ation)|promot(e|ed|ion)|in progress|status",
                    "Choose a company and open its roadmap to see planned and in-progress work. Workspace managers can review an idea in the dashboard and promote it to the roadmap.",
                    "Browse roadmaps", "/companies?view=roadmap"),
            topic("workspaces?|settings",
                    "Open Workspaces to switch between projects or create a workspace. New workspace owners need to verify their email first.",
                    "Workspaces", "/workspaces"),
            topic("bookmark(s|ed)?|sav(e|ed)",
                    "Select the bookmark icon on a feedback item to save it. Open Bookmarks from your account menu to find it again.",
                    "Bookmarks", "/bookmarks"),
            topic("vot(e|es|ed|ing)|comment(s|ed|ing)?|boards?|compan(y|ies)|find",
                    "Pick a company board to browse ideas. Sign in to vote or open a request to join the discussion.",
                    "Browse feedback boards", "/companies?view=boards"),
            topic("submit|suggest(ion|ions)?|feedback|ideas?|requests?|features?",
                    "Sign in, choose the company that should receive your idea, and add a title and description on the feedback form.",
                    "Submit feedback", "/submit"),
            topic("support|contact|human|agent",
                    "Use the contact form to send a question to the FeatureFlow team.",
                    "Contact support", "/contact")
    );
    private static final String PRODUCT_GUIDE = TOPICS.stream().map(topic -> topic.answer().reply())
            .collect(Collectors.joining("\n"));
    private final OpenAiChatClient openAi;

    public AiService(OpenAiChatClient openAi) {
        this.openAi = openAi;
    }

    public ChatReply chat(String message, List<ChatTurn> history) {
        var matchedHelp = TOPICS.stream()
                .filter(topic -> topic.pattern().matcher(message).find())
                .map(Topic::answer)
                .findFirst();
        return openAi.answer(message, history, PRODUCT_GUIDE)
                .map(reply -> new ChatReply(reply, matchedHelp.map(ChatReply::link).orElse(null), "openai"))
                .orElseGet(() -> matchedHelp.orElseGet(() -> new ChatReply(
                        "I can help with submitting feedback, finding roadmaps and releases, managing workspaces, and using notifications. Ask about one of those topics or contact support.",
                        new ChatLink("Contact support", "/contact"), "guide")));
    }

    private static Topic topic(String keywords, String reply, String label, String path) {
        return new Topic(Pattern.compile("\\b(?:" + keywords + ")\\b", Pattern.CASE_INSENSITIVE),
                new ChatReply(reply, new ChatLink(label, path), "guide"));
    }

    private record Topic(Pattern pattern, ChatReply answer) {}

    public record ChatReply(String reply, ChatLink link, String source) {}

    public record ChatLink(String label, String path) {}
}
