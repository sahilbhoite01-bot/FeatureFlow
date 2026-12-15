package com.example.productfeedback.ai;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/chat")
    public AiService.ChatReply chat(@Valid @RequestBody ChatRequest request) {
        return aiService.chat(request.message(), request.history() == null ? List.of() : request.history());
    }

    public record ChatRequest(@NotBlank @Size(max = 400) String message,
                              @Size(max = 6) List<@NotNull @Valid ChatTurn> history) {}

    public record ChatTurn(@NotNull ChatRole role, @NotBlank @Size(max = 2000) String text) {}

    public enum ChatRole { USER, ASSISTANT }
}
