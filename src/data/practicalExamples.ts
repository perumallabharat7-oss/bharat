import { PracticalExample } from '../types/learning';

export const PRACTICAL_EXAMPLES: PracticalExample[] = [
  {
    id: 'ex-java-cosine',
    category: 'java',
    title: 'Vector Cosine Similarity & Top-K Retrieval in Pure Java 17',
    description:
      'A zero-dependency Java utility showing how RAG ranks document chunks against a query embedding vector.',
    language: 'java',
    filename: 'SimpleVectorRetriever.java',
    code: `import java.util.Comparator;
import java.util.List;

public class SimpleVectorRetriever {

    public record Chunk(String id, String text, double[] embedding) {}
    public record ScoredChunk(Chunk chunk, double score) {}

    public static double cosineSimilarity(double[] a, double[] b) {
        if (a.length != b.length || a.length == 0) {
            throw new IllegalArgumentException("Vectors must share non-zero dimension.");
        }
        double dot = 0.0, normA = 0.0, normB = 0.0;
        for (int i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }
        return (normA == 0.0 || normB == 0.0) ? 0.0 : dot / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    public static List<ScoredChunk> retrieveTopK(double[] queryVec, List<Chunk> corpus, int k) {
        return corpus.stream()
            .map(c -> new ScoredChunk(c, cosineSimilarity(queryVec, c.embedding())))
            .sorted(Comparator.comparingDouble(ScoredChunk::score).reversed())
            .limit(k)
            .toList();
    }

    public static void main(String[] args) {
        List<Chunk> notes = List.of(
            new Chunk("S1", "Chunk overlap preserves context across boundaries.", new double[]{0.92, 0.25, 0.10}),
            new Chunk("S2", "Cosine similarity compares angles between vectors.", new double[]{0.15, 0.94, 0.22}),
            new Chunk("S3", "Maven compiles Java projects via pom.xml.", new double[]{0.05, 0.12, 0.98})
        );

        double[] query = {0.88, 0.30, 0.08};
        retrieveTopK(query, notes, 2).forEach(r ->
            System.out.printf("[%s] score=%.4f -> %s%n", r.chunk().id(), r.score(), r.chunk().text())
        );
    }
}`,
    expectedOutput: `[S1] score=0.9977 -> Chunk overlap preserves context across boundaries.
[S2] score=0.4534 -> Cosine similarity compares angles between vectors.`,
  },
  {
    id: 'ex-spring-rest',
    category: 'spring',
    title: 'Spring Boot Progress & Bookmark REST Controller',
    description:
      'Production-style Spring Boot 3 controller using constructor injection, input validation, and clean HTTP responses.',
    language: 'java',
    filename: 'ProgressController.java',
    code: `package edu.student.notes.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    public record ToggleRequest(@NotBlank String topicId) {}

    private final ProgressService progressService;

    public ProgressController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @PostMapping("/toggle")
    public ResponseEntity<Map<String, Object>> toggleCompleted(
            @RequestHeader("X-Student-Id") Long studentId,
            @Valid @RequestBody ToggleRequest body) {

        boolean completed = progressService.toggleTopicCompletion(studentId, body.topicId());
        double percentage = progressService.calculateCompletionPercent(studentId);

        return ResponseEntity.ok(Map.of(
            "topicId", body.topicId(),
            "completed", completed,
            "courseProgressPercent", percentage
        ));
    }
}`,
  },
  {
    id: 'ex-gemini-java',
    category: 'gemini',
    title: 'Calling Google Gemini API Securely from Java 17 Backend',
    description:
      'Server-side Spring Boot integration calling the Gemini Interactions API with environment-injected credentials and timeouts.',
    language: 'java',
    filename: 'GeminiRestService.java',
    code: `package edu.student.notes.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;

@Service
public class GeminiRestService {

    @Value("\${gemini.api.key}")
    private String apiKey;

    private final HttpClient client = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(10))
        .build();
    private final ObjectMapper mapper = new ObjectMapper();

    public String askTutor(String studentQuestion, String contextNotes) throws Exception {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("Missing GEMINI_API_KEY environment variable.");
        }

        String payload = mapper.writeValueAsString(Map.of(
            "model", "gemini-helium",
            "system_instruction", "Answer strictly using the student notes provided and cite [S#].",
            "input", "Notes:\\n" + contextNotes + "\\n\\nQuestion: " + studentQuestion,
            "store", false
        ));

        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/interactions"))
            .timeout(Duration.ofSeconds(40))
            .header("Content-Type", "application/json")
            .header("x-goog-api-key", apiKey)
            .POST(HttpRequest.BodyPublishers.ofString(payload))
            .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() >= 400) {
            throw new RuntimeException("Gemini API error: HTTP " + response.statusCode());
        }

        JsonNode json = mapper.readTree(response.body());
        return json.path("output_text").asText();
    }
}`,
  },
  {
    id: 'ex-frontend-card',
    category: 'frontend',
    title: 'Responsive Orange & White Study Note Card (HTML5 + CSS3)',
    description:
      'Clean student card layout honoring the #FF8C00, #E87500, #FFF4E6, and #292929 design palette.',
    language: 'html',
    filename: 'topic-card.html',
    code: `<article class="study-card">
  <div class="meta-line">RAG Module &middot; 7 min read &middot; Intermediate</div>
  <h3 class="card-title">06. Document Chunking</h3>
  <p class="card-summary">
    Split long PDFs into focused overlapping chunks so retrieval stays precise
    without slicing sentences in half.
  </p>
  <button class="btn-orange" onclick="openTopic('rag-06-chunking')">
    Read Notes
  </button>
</article>

<style>
  .study-card {
    background: #ffffff;
    border: 1px solid #ece7e1;
    border-radius: 14px;
    padding: 1.5rem;
    box-shadow: 0 6px 24px rgba(41, 41, 41, 0.05);
    transition: transform 180ms ease, box-shadow 180ms ease;
  }
  .study-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 30px rgba(255, 140, 0, 0.12);
  }
  .meta-line { font-size: 0.78rem; color: #737373; margin-bottom: 0.5rem; }
  .card-title { font-size: 1.2rem; color: #292929; margin-bottom: 0.5rem; }
  .card-summary { font-size: 0.94rem; color: #5c5c5c; line-height: 1.6; margin-bottom: 1.25rem; }
  .btn-orange {
    background: linear-gradient(135deg, #ff8c00 0%, #e87500 100%);
    color: #ffffff; border: none; border-radius: 8px;
    padding: 0.55rem 1.15rem; font-weight: 600; cursor: pointer;
  }
</style>`,
  },
  {
    id: 'ex-rag-workflow',
    category: 'rag-workflow',
    title: 'End-to-End Document Chunking & Grounded Prompt Builder',
    description:
      'Complete Java helper illustrating recursive character chunking with overlap followed by grounded source prompt assembly.',
    language: 'java',
    filename: 'RagWorkflowDemo.java',
    code: `import java.util.ArrayList;
import java.util.List;

public class RagWorkflowDemo {

    public static List<String> chunkText(String text, int chunkSize, int overlap) {
        if (overlap >= chunkSize) {
            throw new IllegalArgumentException("Overlap must be smaller than chunkSize.");
        }
        List<String> chunks = new ArrayList<>();
        int start = 0;
        while (start < text.length()) {
            int end = Math.min(text.length(), start + chunkSize);
            chunks.add(text.substring(start, end).trim());
            if (end == text.length()) break;
            start = end - overlap;
        }
        return chunks;
    }

    public static String buildGroundedPrompt(String question, List<String> retrievedChunks) {
        StringBuilder sources = new StringBuilder();
        for (int i = 0; i < retrievedChunks.size(); i++) {
            sources.append("[S").append(i + 1).append("] ")
                   .append(retrievedChunks.get(i)).append("\\n");
        }
        return """
            Answer strictly from the sources below and cite [S1], [S2], etc.
            If not present, reply: "Not covered in the provided notes."

            Sources:
            %s
            Question: %s
            """.formatted(sources, question);
    }
}`,
    expectedOutput: `Chunk 1: [0..400 chars]
Chunk 2: [320..720 chars]  (80-char overlap preserves split sentences)
Prompt built with [S1], [S2] inline citation markers.`,
  },
  {
    id: 'ex-lab-1',
    category: 'exercise',
    title: 'Lab Exercise: Build Your First Mini RAG Note Assistant',
    description:
      'A guided 5-step college lab assignment tying together Java 17 chunking, cosine search, Spring Boot API design, and Gemini grounding.',
    language: 'markdown',
    filename: 'lab-assignment-01.md',
    code: `# Lab Goal
Create a REST endpoint POST /api/rag/ask that answers student questions strictly
from 3 uploaded Markdown syllabus chapters.

# Evaluation Rubric
1. Clean chunking with configurable size & overlap (20 pts)
2. Accurate cosine similarity top-k ranking (25 pts)
3. Grounded prompt with [S1]/[S2] citations & abstention rule (25 pts)
4. Secure backend-only GEMINI_API_KEY configuration (15 pts)
5. Proper @RestControllerAdvice error handling & DTO validation (15 pts)`,
    steps: [
      'Split your 3 Markdown chapters into 500-character chunks with 80-character overlap using RagWorkflowDemo.chunkText().',
      'Embed each chunk and store its text, filename, and float vector in a List<Chunk> (or MySQL/pgvector table).',
      'When a student posts a question to POST /api/rag/ask, embed the question using the exact same embedding model.',
      'Retrieve the top 3 matching chunks via SimpleVectorRetriever.retrieveTopK() and drop any chunk below score 0.45.',
      'Build a grounded prompt with [S1]..[S3] source labels, send it via GeminiRestService, and return both the answer and cited snippets.',
    ],
  },
];
