package com.example.productfeedback.service;

import com.example.productfeedback.model.Company;
import com.example.productfeedback.model.User;
import com.example.productfeedback.model.WorkspaceInvitation;
import com.example.productfeedback.model.WorkspaceMembership;
import com.example.productfeedback.model.WorkspaceRole;
import com.example.productfeedback.repository.CompanyRepository;
import com.example.productfeedback.repository.UserRepository;
import com.example.productfeedback.repository.WorkspaceInvitationRepository;
import com.example.productfeedback.repository.WorkspaceMembershipRepository;
import com.example.productfeedback.security.AccountPrincipal;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class WorkspaceService {
    private final CompanyRepository companies;
    private final UserRepository users;
    private final WorkspaceMembershipRepository memberships;
    private final WorkspaceInvitationRepository invitations;
    private final AuditService audit;
    private final ApplicationEventPublisher events;
    private final EmailService mail;

    public WorkspaceService(CompanyRepository companies, UserRepository users, WorkspaceMembershipRepository memberships,
                            WorkspaceInvitationRepository invitations, AuditService audit,
                            ApplicationEventPublisher events, EmailService mail) {
        this.companies = companies;
        this.users = users;
        this.memberships = memberships;
        this.invitations = invitations;
        this.audit = audit;
        this.events = events;
        this.mail = mail;
    }

    public AccountPrincipal select(AccountPrincipal actor, String requestedWorkspace) {
        if (actor.userId() == null || requestedWorkspace == null || !requestedWorkspace.matches("[1-9][0-9]{0,18}")) {
            return actor;
        }
        try {
            return memberships.findByCompanyIdAndUserId(Long.parseLong(requestedWorkspace), actor.userId())
                    .map(membership -> actor.withWorkspace(membership.getCompanyId(), membership.getRole()))
                    .orElse(actor);
        } catch (NumberFormatException exception) {
            return actor;
        }
    }

    @Transactional(readOnly = true)
    public List<WorkspaceSummary> list(AccountPrincipal actor) {
        return memberships.findByUserIdOrderByCompanyId(actor.requireUserId()).stream().map(this::summary).toList();
    }

    @Transactional
    public WorkspaceSummary create(AccountPrincipal actor, String name, String slug) {
        User owner = verifiedUser(actor);
        if (companies.findByCompanyIdentifier(slug).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Workspace URL is already in use");
        }
        Company company = new Company();
        company.setCompanyName(name.strip());
        company.setCompanyIdentifier(slug);
        company = companies.save(company);
        WorkspaceMembership membership = memberships.save(new WorkspaceMembership(company.getId(), owner.getId(), WorkspaceRole.OWNER));
        log("WORKSPACE_CREATED", company.getId(), owner.getId());
        return new WorkspaceSummary(company.getId(), company.getCompanyName(), company.getCompanyIdentifier(), membership.getRole());
    }

    @Transactional(readOnly = true)
    public List<MemberSummary> members(AccountPrincipal actor, Long workspaceId) {
        boolean canManage = membership(workspaceId, actor.requireUserId()).getRole().canManageMembers();
        return memberships.findByCompanyIdOrderByUserId(workspaceId).stream().map(member -> {
            User user = users.findById(member.getUserId()).orElseThrow();
            return new MemberSummary(user.getId(), user.getName(), canManage ? user.getEmail() : null, member.getRole());
        }).toList();
    }

    @Transactional
    public void invite(AccountPrincipal actor, Long workspaceId, String email, WorkspaceRole role) {
        User inviter = verifiedUser(actor);
        if (!membership(workspaceId, inviter.getId()).getRole().canManageMembers() || role == WorkspaceRole.OWNER) {
            throw forbidden();
        }
        String address = email.strip().toLowerCase(Locale.ROOT);
        String token = SessionService.newToken();
        invitations.save(new WorkspaceInvitation(workspaceId, inviter.getId(), address, SessionService.hashToken(token), role));
        log("WORKSPACE_MEMBER_INVITED", workspaceId, inviter.getId());
        events.publishEvent(new InvitationMail(address, token));
    }

    @Transactional
    public WorkspaceSummary accept(AccountPrincipal actor, String token) {
        User member = verifiedUser(actor);
        if (token.length() != 43) throw invalidInvitation();
        WorkspaceInvitation invitation = invitations.findByTokenHash(SessionService.hashToken(token))
                .filter(WorkspaceInvitation::isPending)
                .filter(item -> item.getEmail().equalsIgnoreCase(member.getEmail()))
                .orElseThrow(WorkspaceService::invalidInvitation);
        Long workspaceId = invitation.getCompanyId();
        lockWorkspace(workspaceId);
        WorkspaceMembership membership = memberships.findByCompanyIdAndUserId(workspaceId, member.getId())
                .orElseGet(() -> memberships.save(new WorkspaceMembership(workspaceId, member.getId(), invitation.getRole())));
        invitation.accept();
        log("WORKSPACE_INVITATION_ACCEPTED", workspaceId, member.getId());
        return summary(membership);
    }

    @Transactional
    public void changeRole(AccountPrincipal actor, Long workspaceId, Long memberId, WorkspaceRole role) {
        lockWorkspace(workspaceId);
        requireOwner(actor, workspaceId);
        WorkspaceMembership member = membership(workspaceId, memberId);
        if (role != WorkspaceRole.OWNER) requireAnotherOwner(member);
        member.setRole(role);
        log("WORKSPACE_MEMBER_ROLE_UPDATED", workspaceId, actor.requireUserId());
    }

    @Transactional
    public void remove(AccountPrincipal actor, Long workspaceId, Long memberId) {
        lockWorkspace(workspaceId);
        requireOwner(actor, workspaceId);
        WorkspaceMembership member = membership(workspaceId, memberId);
        requireAnotherOwner(member);
        memberships.delete(member);
        log("WORKSPACE_MEMBER_REMOVED", workspaceId, actor.requireUserId());
    }

    public void requireOwnerHandoff(Long userId) {
        for (WorkspaceMembership member : memberships.findByUserIdOrderByCompanyId(userId)) {
            if (member.getRole() == WorkspaceRole.OWNER) {
                lockWorkspace(member.getCompanyId());
                requireAnotherOwner(member);
            }
        }
    }

    @TransactionalEventListener
    public void sendInvitation(InvitationMail event) {
        mail.sendWorkspaceInvitation(event.email(), event.token());
    }

    private WorkspaceSummary summary(WorkspaceMembership member) {
        Company workspace = companies.findById(member.getCompanyId()).orElseThrow();
        return new WorkspaceSummary(workspace.getId(), workspace.getCompanyName(), workspace.getCompanyIdentifier(), member.getRole());
    }

    private User verifiedUser(AccountPrincipal actor) {
        return users.findById(actor.requireUserId()).filter(User::isEmailVerified)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Verify your email address first"));
    }

    private WorkspaceMembership membership(Long workspaceId, Long userId) {
        return memberships.findByCompanyIdAndUserId(workspaceId, userId).orElseThrow(WorkspaceService::forbidden);
    }

    private void requireOwner(AccountPrincipal actor, Long workspaceId) {
        if (membership(workspaceId, actor.requireUserId()).getRole() != WorkspaceRole.OWNER) throw forbidden();
    }

    private void lockWorkspace(Long workspaceId) {
        companies.findForUpdateById(workspaceId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Workspace not found"));
    }

    private void requireAnotherOwner(WorkspaceMembership member) {
        if (member.getRole() == WorkspaceRole.OWNER && memberships.countByCompanyIdAndRole(member.getCompanyId(), WorkspaceRole.OWNER) <= 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A workspace must keep at least one owner");
        }
    }

    private void log(String action, Long workspaceId, Long actorId) {
        audit.log(action, "WORKSPACE", workspaceId, actorId, null, null, null);
    }

    private static ResponseStatusException forbidden() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "Workspace access denied");
    }

    private static ResponseStatusException invalidInvitation() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired invitation");
    }

    public record WorkspaceSummary(Long id, String name, String slug, WorkspaceRole role) {}
    public record MemberSummary(Long id, String name, String email, WorkspaceRole role) {}
    public record InvitationMail(String email, String token) {}
}
