package com.vsm.vsm.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vsm.vsm.entity.Stage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class OpenAIService {

    @Value("${openai.api.key:}")
    private String apiKey;

    @Value("${openai.model:gpt-4o-mini}")
    private String model;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private final WebClient webClient = WebClient.builder()
            .baseUrl("https://api.openai.com")
            .build();

    public List<Stage> generateStages(String projectDescription, Integer desiredCount) throws Exception {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            throw new IllegalStateException("OpenAI API key not configured (openai.api.key)");
        }

        String system = "You are an assistant that converts a project description into a JSON array of stage objects. " +
                "Return a JSON array only, with each stage object containing keys: name, orderIndex, waitTime, stageTime, people, process, technology, observation, rejectPercent, occurrences. " +
                "Numbers should be integers. Keep output strictly parseable JSON array (no extra text).";

        StringBuilder user = new StringBuilder();
        user.append("Project description: \n").append(projectDescription).append("\n");
        if (desiredCount != null && desiredCount > 0) {
            user.append("Desired number of stages: ").append(desiredCount).append("\n");
        }
        user.append("Return a JSON array of stages. Provide reasonable defaults for missing numeric fields.");

        // Build Chat Completions request for OpenAI
        var body = objectMapper.createObjectNode();
        body.put("model", model);
        var messages = objectMapper.createArrayNode();
        messages.add(objectMapper.createObjectNode().put("role", "system").put("content", system));
        messages.add(objectMapper.createObjectNode().put("role", "user").put("content", user.toString()));
        body.set("messages", messages);
        body.put("temperature", 0.2);

        Mono<String> mono = webClient.post()
                .uri("/v1/chat/completions")
                .contentType(MediaType.APPLICATION_JSON)
                .header("Authorization", "Bearer " + apiKey)
                .bodyValue(body.toString())
                .retrieve()
                .bodyToMono(String.class)
                .timeout(Duration.ofSeconds(30));

        String response = mono.block();
        if (response == null) throw new IllegalStateException("Empty response from OpenAI");

        // extract assistant content
        JsonNode root = objectMapper.readTree(response);
        String assistantText = null;
        if (root.has("choices") && root.get("choices").isArray()) {
            JsonNode first = root.get("choices").get(0);
            if (first.has("message") && first.get("message").has("content")) {
                assistantText = first.get("message").get("content").asText();
            } else if (first.has("text")) {
                assistantText = first.get("text").asText();
            }
        }

        if (assistantText == null) throw new IllegalStateException("No content returned from OpenAI");

        // Try to extract JSON array from assistantText
        String jsonArray = extractJsonArray(assistantText);
        if (jsonArray == null) {
            // as fallback, try to parse entire assistantText
            jsonArray = assistantText;
        }

        // Map to Stage list
        List<Stage> stages = new ArrayList<>();
        try {
            List<Stage> parsed = objectMapper.readValue(jsonArray, new TypeReference<List<Stage>>() {});
            // ensure IDs and defaults
            int idx = 1;
            for (Stage s : parsed) {
                if (s.getId() == null || s.getId().isBlank()) s.setId(UUID.randomUUID().toString());
                if (s.getOrderIndex() == 0) s.setOrderIndex(idx++);
                stages.add(s);
            }
            return stages;
        } catch (Exception ex) {
            // final attempt: try to parse by locating first '[' and last ']'
            throw new IllegalStateException("Failed to parse JSON from AI response: " + ex.getMessage() + "\nRaw: " + assistantText);
        }
    }

    private String extractJsonArray(String text) {
        // Simple regex to find first JSON array in text
        Pattern p = Pattern.compile("\\[.*\\]", Pattern.DOTALL);
        Matcher m = p.matcher(text);
        if (m.find()) {
            return m.group(0);
        }
        return null;
    }
}
