package com.example.productfeedback.controller;

import com.example.productfeedback.model.WorkspaceRole;
import com.example.productfeedback.security.AccountPrincipal;
import com.example.productfeedback.service.WorkspaceService;
import com.example.productfeedback.service.WorkspaceService.MemberSummary;
import com.example.productfeedback.service.WorkspaceService.WorkspaceSummary;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/workspaces")
public class WorkspaceController {
    private final WorkspaceService workspaces;

    public WorkspaceController(WorkspaceService workspaces) {
        this.workspaces = workspaces;
    }

    @GetMapping
    public List<WorkspaceSummary> list(@AuthenticationPrincipal AccountPrincipal actor) {
        return workspaces.list(actor);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WorkspaceSummary create(@AuthenticationPrincipal AccountPrincipal actor, @Valid @RequestBody CreateInput input) {
        return workspaces.create(actor, input.name(), input.slug());
    }

    @GetMapping("/{id}/members")
    public List<MemberSummary> members(@AuthenticationPrincipal AccountPrincipal actor, @PathVariable Long id) {
        return workspaces.members(actor, id);
    }

    @PostMapping("/{id}/invitations")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public Map<String, Object> invite(@AuthenticationPrincipal AccountPrincipal actor, @PathVariable Long id, @Valid @RequestBody InviteInput input) {
        workspaces.invite(actor, id, input.email(), input.role());
        return Map.of("success", true);
    }

    @PostMapping("/invitations/accept")
    public WorkspaceSummary accept(@AuthenticationPrincipal AccountPrincipal actor, @Valid @RequestBody AcceptInput input) {
        return workspaces.accept(actor, input.token());
    }

    @PutMapping("/{id}/members/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changeRole(@AuthenticationPrincipal AccountPrincipal actor, @PathVariable Long id,
                           @PathVariable Long userId, @Valid @RequestBody RoleInput input) {
        workspaces.changeRole(actor, id, userId, input.role());
    }

    @DeleteMapping("/{id}/members/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@AuthenticationPrincipal AccountPrincipal actor, @PathVariable Long id, @PathVariable Long userId) {
        workspaces.remove(actor, id, userId);
    }

    public record CreateInput(@NotBlank @Size(max = 255) String name,
                              @NotBlank @Size(min = 3, max = 80) @Pattern(regexp = "[a-z0-9]+(?:-[a-z0-9]+)*") String slug) {}
    public record InviteInput(@NotBlank @Email @Size(max = 255) String email, @NotNull WorkspaceRole role) {}
    public record AcceptInput(@NotBlank @Size(max = 100) String token) {}
    public record RoleInput(@NotNull WorkspaceRole role) {}
}
