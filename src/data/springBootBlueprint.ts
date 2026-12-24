import { SpringBlueprintFile } from '../types/learning';

export const SPRING_BOOT_BLUEPRINT_FILES: SpringBlueprintFile[] = [
  {
    path: 'pom.xml',
    layer: 'Build & Config',
    language: 'xml',
    description: 'Maven build file with Java 17, Spring Boot 3.4, Spring Data JPA, MySQL Driver, Validation, and Thymeleaf.',
    content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.4.2</version>
        <relativePath/>
    </parent>

    <groupId>edu.student.notes</groupId>
    <artifactId>llm-rag-student-notes</artifactId>
    <version>1.0.0</version>
    <name>LLM &amp; RAG Complete Student Learning Notes</name>
    <description>Spring Boot MVC application for LLM and RAG student notes with MySQL and Google Gemini API</description>

    <properties>
        <java.version>17</java.version>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-thymeleaf</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>com.fasterxml.jackson.core</groupId>
            <artifactId>jackson-databind</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
`,
  },
  {
    path: 'src/main/resources/application.properties',
    layer: 'Build & Config',
    language: 'properties',
    description: 'Database connection, JPA settings, server port, and Gemini API configuration loaded from environment variables.',
    content: `spring.application.name=llm-rag-student-notes
server.port=8080

# MySQL Database Connection (override with env vars in production)
spring.datasource.url=\${MYSQL_URL:jdbc:mysql://localhost:3306/llm_rag_notes?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC}
spring.datasource.username=\${MYSQL_USER:root}
spring.datasource.password=\${MYSQL_PASSWORD:root}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA / Hibernate
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=true
spring.sql.init.mode=always

# Google Gemini API (NEVER expose this key to frontend JS)
gemini.api.key=\${GEMINI_API_KEY:}
gemini.api.model=gemini-helium
gemini.api.base-url=https://generativelanguage.googleapis.com/v1beta/interactions
`,
  },
  {
    path: 'src/main/resources/schema.sql',
    layer: 'Database',
    language: 'sql',
    description: 'Complete MySQL relational schema for users, modules, topics, quizzes, questions, progress tracking, and bookmarks.',
    content: `CREATE DATABASE IF NOT EXISTS llm_rag_notes;
USE llm_rag_notes;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'STUDENT',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS learning_modules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(64) NOT NULL UNIQUE,
    title VARCHAR(140) NOT NULL,
    description TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS learning_topics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    module_id BIGINT NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    title VARCHAR(180) NOT NULL,
    summary TEXT NOT NULL,
    content_markdown LONGTEXT NOT NULL,
    difficulty VARCHAR(24) NOT NULL DEFAULT 'Beginner',
    read_time_minutes INT NOT NULL DEFAULT 6,
    sort_order INT NOT NULL DEFAULT 1,
    CONSTRAINT fk_topic_module FOREIGN KEY (module_id) REFERENCES learning_modules(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS quizzes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    module_id BIGINT NULL,
    title VARCHAR(160) NOT NULL,
    description TEXT,
    passing_score INT NOT NULL DEFAULT 70,
    CONSTRAINT fk_quiz_module FOREIGN KEY (module_id) REFERENCES learning_modules(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS quiz_questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    quiz_id BIGINT NOT NULL,
    question_text TEXT NOT NULL,
    option_a VARCHAR(300) NOT NULL,
    option_b VARCHAR(300) NOT NULL,
    option_c VARCHAR(300) NOT NULL,
    option_d VARCHAR(300) NOT NULL,
    correct_option TINYINT NOT NULL,
    explanation TEXT NOT NULL,
    CONSTRAINT fk_question_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_progress (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    topic_id BIGINT NOT NULL,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    last_viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    UNIQUE KEY uq_user_topic (user_id, topic_id),
    CONSTRAINT fk_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_progress_topic FOREIGN KEY (topic_id) REFERENCES learning_topics(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bookmarks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    topic_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_bookmark_user_topic (user_id, topic_id),
    CONSTRAINT fk_bookmark_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_bookmark_topic FOREIGN KEY (topic_id) REFERENCES learning_topics(id) ON DELETE CASCADE
);
`,
  },
  {
    path: 'src/main/java/edu/student/notes/LlmRagApplication.java',
    layer: 'Build & Config',
    language: 'java',
    description: 'Main Spring Boot application entry point.',
    content: `package edu.student.notes;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class LlmRagApplication {
    public static void main(String[] args) {
        SpringApplication.run(LlmRagApplication.class, args);
    }
}
`,
  },
  {
    path: 'src/main/java/edu/student/notes/entity/LearningModule.java',
    layer: 'Entity & DTO',
    language: 'java',
    description: 'JPA entity mapping to learning_modules table.',
    content: `package edu.student.notes.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "learning_modules")
public class LearningModule {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 64)
    private String slug;

    @Column(nullable = false, length = 140)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 1;

    @OneToMany(mappedBy = "module", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @OrderBy("sortOrder ASC")
    private List<LearningTopic> topics = new ArrayList<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
    public List<LearningTopic> getTopics() { return topics; }
    public void setTopics(List<LearningTopic> topics) { this.topics = topics; }
}
`,
  },
  {
    path: 'src/main/java/edu/student/notes/entity/LearningTopic.java',
    layer: 'Entity & DTO',
    language: 'java',
    description: 'JPA entity mapping to learning_topics table.',
    content: `package edu.student.notes.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "learning_topics")
public class LearningTopic {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "module_id", nullable = false)
    private LearningModule module;

    @Column(nullable = false, unique = true, length = 100)
    private String slug;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String summary;

    @Column(name = "content_markdown", nullable = false, columnDefinition = "LONGTEXT")
    private String contentMarkdown;

    @Column(nullable = false, length = 24)
    private String difficulty = "Beginner";

    @Column(name = "read_time_minutes", nullable = false)
    private Integer readTimeMinutes = 6;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 1;

    public Long getId() { return id; }
    public LearningModule getModule() { return module; }
    public void setModule(LearningModule module) { this.module = module; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getContentMarkdown() { return contentMarkdown; }
    public void setContentMarkdown(String contentMarkdown) { this.contentMarkdown = contentMarkdown; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public Integer getReadTimeMinutes() { return readTimeMinutes; }
    public void setReadTimeMinutes(Integer readTimeMinutes) { this.readTimeMinutes = readTimeMinutes; }
    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
}
`,
  },
  {
    path: 'src/main/java/edu/student/notes/dto/AssistantRequestDto.java',
    layer: 'Entity & DTO',
    language: 'java',
    description: 'Validated DTO for sending student questions to the backend AI Study Assistant.',
    content: `package edu.student.notes.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AssistantRequestDto(
    @NotBlank(message = "Please enter a question.")
    @Size(max = 2000, message = "Question must be under 2000 characters.")
    String prompt,

    @NotBlank(message = "Study mode is required.")
    String mode,

    String topicTitle
) {}
`,
  },
  {
    path: 'src/main/java/edu/student/notes/repository/LearningTopicRepository.java',
    layer: 'Repository',
    language: 'java',
    description: 'Spring Data JPA repository supporting topic lookup and keyword search.',
    content: `package edu.student.notes.repository;

import edu.student.notes.entity.LearningTopic;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface LearningTopicRepository extends JpaRepository<LearningTopic, Long> {
    Optional<LearningTopic> findBySlug(String slug);

    List<LearningTopic> findByModuleSlugOrderBySortOrderAsc(String moduleSlug);

    @Query("SELECT t FROM LearningTopic t WHERE LOWER(t.title) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "OR LOWER(t.summary) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "ORDER BY t.sortOrder ASC")
    List<LearningTopic> searchTopics(@Param("q") String query);
}
`,
  },
  {
    path: 'src/main/java/edu/student/notes/service/GeminiStudyAssistantService.java',
    layer: 'Service',
    language: 'java',
    description: 'Server-side Java 17 HttpClient service calling Google Gemini Interactions API safely without exposing the API key.',
    content: `package edu.student.notes.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import edu.student.notes.dto.AssistantRequestDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;

@Service
public class GeminiStudyAssistantService {

    private final HttpClient httpClient = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(15))
        .build();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("\${gemini.api.key}")
    private String apiKey;

    @Value("\${gemini.api.model:gemini-helium}")
    private String model;

    @Value("\${gemini.api.base-url}")
    private String baseUrl;

    public String askStudyAssistant(AssistantRequestDto request) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("GEMINI_API_KEY is not configured on the server.");
        }

        String systemInstruction = buildSystemInstruction(request.mode(), request.topicTitle());

        try {
            String jsonBody = objectMapper.writeValueAsString(Map.of(
                "model", model,
                "system_instruction", systemInstruction,
                "input", request.prompt(),
                "store", false
            ));

            HttpRequest httpRequest = HttpRequest.newBuilder()
                .uri(URI.create(baseUrl))
                .timeout(Duration.ofSeconds(45))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

            HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new RuntimeException("Gemini API returned HTTP " + response.statusCode());
            }

            JsonNode root = objectMapper.readTree(response.body());
            return root.path("output_text").asText("No answer returned from Gemini.");
        } catch (Exception ex) {
            throw new RuntimeException("Failed to contact Gemini AI Study Assistant: " + ex.getMessage(), ex);
        }
    }

    private String buildSystemInstruction(String mode, String topicTitle) {
        String topicContext = (topicTitle != null && !topicTitle.isBlank())
            ? " Focus context on topic: " + topicTitle + "."
            : "";
        return switch (mode) {
            case "simplify" -> "Explain LLM and RAG concepts using everyday analogies for college beginners." + topicContext;
            case "summarize" -> "Produce concise bullet-point revision notes with key exam takeaways." + topicContext;
            case "interview" -> "Generate 5 likely technical interview questions with brief ideal answers." + topicContext;
            case "java-code" -> "Provide clean, runnable Java 17 and Spring Boot 3 code examples with comments." + topicContext;
            default -> "You are a patient computer science tutor teaching LLM and RAG concepts clearly." + topicContext;
        };
    }
}
`,
  },
  {
    path: 'src/main/java/edu/student/notes/controller/NotesApiController.java',
    layer: 'Controller',
    language: 'java',
    description: 'REST API controller exposing modules, topic search, progress tracking, bookmarks, and the AI study assistant.',
    content: `package edu.student.notes.controller;

import edu.student.notes.dto.AssistantRequestDto;
import edu.student.notes.entity.LearningTopic;
import edu.student.notes.repository.LearningTopicRepository;
import edu.student.notes.service.GeminiStudyAssistantService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class NotesApiController {

    private final LearningTopicRepository topicRepository;
    private final GeminiStudyAssistantService assistantService;

    public NotesApiController(LearningTopicRepository topicRepository,
                              GeminiStudyAssistantService assistantService) {
        this.topicRepository = topicRepository;
        this.assistantService = assistantService;
    }

    @GetMapping("/topics")
    public List<LearningTopic> listTopics(@RequestParam(required = false) String q) {
        if (q != null && !q.isBlank()) {
            return topicRepository.searchTopics(q.trim());
        }
        return topicRepository.findAll();
    }

    @GetMapping("/modules/{slug}/topics")
    public List<LearningTopic> listByModule(@PathVariable String slug) {
        return topicRepository.findByModuleSlugOrderBySortOrderAsc(slug);
    }

    @PostMapping("/assistant")
    public ResponseEntity<Map<String, String>> askAssistant(@Valid @RequestBody AssistantRequestDto request) {
        String reply = assistantService.askStudyAssistant(request);
        return ResponseEntity.ok(Map.of("answer", reply));
    }
}
`,
  },
  {
    path: 'src/main/java/edu/student/notes/exception/GlobalExceptionHandler.java',
    layer: 'Controller',
    language: 'java',
    description: 'Centralized @RestControllerAdvice exception handler returning structured JSON validation and error responses.',
    content: `package edu.student.notes.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> fieldErrors = new HashMap<>();
        ex.getBindingResult().getFieldErrors()
            .forEach(err -> fieldErrors.put(err.getField(), err.getDefaultMessage()));

        return ResponseEntity.badRequest().body(Map.of(
            "timestamp", Instant.now().toString(),
            "error", "Validation failed",
            "fields", fieldErrors
        ));
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, Object>> handleConfigError(IllegalStateException ex) {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
            "timestamp", Instant.now().toString(),
            "error", ex.getMessage()
        ));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneral(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
            "timestamp", Instant.now().toString(),
            "error", ex.getMessage() != null ? ex.getMessage() : "Unexpected server error"
        ));
    }
}
`,
  },
  {
    path: 'src/main/resources/templates/index.html',
    layer: 'Frontend',
    language: 'html',
    description: 'Thymeleaf HTML5 student dashboard template with responsive orange-and-white theme.',
    content: `<!DOCTYPE html>
<html lang="en" xmlns:th="http://www.thymeleaf.org">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>LLM &amp; RAG Complete Student Learning Notes</title>
    <link rel="stylesheet" th:href="@{/css/styles.css}" />
</head>
<body>
    <header class="topbar">
        <a class="brand" href="/">LLM &amp; RAG Notes</a>
        <nav class="nav-links">
            <a href="#llm">LLM Module</a>
            <a href="#rag">RAG Module</a>
            <a href="#quiz">Quiz</a>
        </nav>
        <button class="cta-btn" id="openAssistantBtn">AI Assistant</button>
    </header>

    <main class="container">
        <section class="hero">
            <h1>Master Large Language Models and RAG Step by Step</h1>
            <p>Structured notes, MySQL progress tracking, quizzes, and a secure Gemini AI tutor.</p>
        </section>

        <section class="grid" id="topicsGrid">
            <article class="card" th:each="topic : \${topics}">
                <h3 th:text="\${topic.title}">Topic Title</h3>
                <p th:text="\${topic.summary}">Topic summary</p>
            </article>
        </section>
    </main>

    <script th:src="@{/js/app.js}"></script>
</body>
</html>
`,
  },
  {
    path: 'src/main/resources/static/css/styles.css',
    layer: 'Frontend',
    language: 'css',
    description: 'Clean responsive CSS3 stylesheet using the #FF8C00 / #E87500 / #FFF4E6 orange-and-white theme.',
    content: `:root {
    --orange: #ff8c00;
    --orange-dark: #e87500;
    --orange-soft: #fff4e6;
    --ink: #292929;
    --white: #ffffff;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, sans-serif; color: var(--ink); background: var(--white); }

.topbar {
    background: var(--orange);
    color: var(--white);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 2rem;
}

.brand { color: var(--white); font-weight: 700; text-decoration: none; font-size: 1.15rem; }
.nav-links a { color: var(--white); margin: 0 1rem; text-decoration: none; font-weight: 500; }
.cta-btn {
    background: var(--white);
    color: var(--orange-dark);
    border: none;
    padding: 0.55rem 1.1rem;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
}

.container { max-width: 1120px; margin: 2rem auto; padding: 0 1.5rem; }
.hero { background: var(--orange-soft); padding: 2.5rem; border-radius: 14px; margin-bottom: 2rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.25rem; }
.card {
    background: var(--white);
    border: 1px solid #ece7e1;
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow: 0 4px 16px rgba(41, 41, 41, 0.05);
}
`,
  },
  {
    path: 'README.md',
    layer: 'Docs',
    language: 'markdown',
    description: 'Beginner-friendly setup and Maven execution guide for running locally with MySQL and Gemini.',
    content: `# LLM & RAG Complete Student Learning Notes (Spring Boot + MySQL)

## Prerequisites
- Java 17 or later
- Apache Maven 3.9+
- MySQL 8.0+
- A Google Gemini API key

## Setup Steps
1. Create the MySQL database and tables:
   \`\`\`bash
   mysql -u root -p < src/main/resources/schema.sql
   \`\`\`

2. Set environment variables (never commit API keys):
   \`\`\`bash
   export MYSQL_USER=root
   export MYSQL_PASSWORD=your_mysql_password
   export GEMINI_API_KEY=your_gemini_api_key
   \`\`\`

3. Build and run with Maven:
   \`\`\`bash
   mvn clean spring-boot:run
   \`\`\`

4. Open in browser:
   http://localhost:8080
`,
  },
];
