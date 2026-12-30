package com.skillportal.coding;

import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaCompiler;
import javax.tools.JavaFileObject;
import javax.tools.StandardJavaFileManager;
import javax.tools.ToolProvider;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Primary
@Component
public class RealJavaExecutor implements CodeExecutionEngine {

    private static final int TIMEOUT_SECONDS = 4;
    private static final int MAX_OUTPUT_BYTES = 64 * 1024;
    private static final Pattern CLASS_PATTERN = Pattern.compile("\\b(?:public\\s+)?class\\s+([A-Za-z_][A-Za-z0-9_]*)");

    @Override
    public ExecutionResult execute(ExecutionRequest request) {
        long suiteStart = System.currentTimeMillis();
        ExecutionResult result = new ExecutionResult();
        String rawCode = request.getCode() != null ? request.getCode().trim() : "";
        String lang = request.getLanguage() != null ? request.getLanguage().trim().toLowerCase() : "java";
        List<TestCaseItem> testCases = request.getTestCases() != null ? request.getTestCases() : List.of();

        if (rawCode.isBlank()) {
            result.setStatus("COMPILATION_ERROR");
            result.setCompileOutput("Compilation error: Empty source code submitted.");
            result.setPassedCount(0);
            result.setTotalCount(testCases.size());
            result.setTestCaseResults(List.of());
            return result;
        }

        if (lang.startsWith("py")) {
            return executePython(rawCode, testCases, suiteStart);
        }

        if (containsDisallowedSystemCall(rawCode)) {
            result.setStatus("COMPILATION_ERROR");
            result.setCompileOutput("Security restriction: ProcessBuilder and Runtime.exec are disabled in the sandbox.");
            result.setPassedCount(0);
            result.setTotalCount(testCases.size());
            result.setTestCaseResults(List.of());
            return result;
        }

        String sanitizedCode = prepareJavaCode(rawCode);
        String mainClassName = resolveMainClassName(sanitizedCode);

        JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
        if (compiler == null) {
            // Fallback to external Wandbox API if running inside a JRE without javac
            return executeViaWandboxFallback(sanitizedCode, testCases, suiteStart, "java");
        }

        Path workDir = null;
        try {
            workDir = Files.createTempDirectory("skillex-java-");
            Path sourceFile = workDir.resolve(mainClassName + ".java");
            Files.writeString(sourceFile, sanitizedCode, StandardCharsets.UTF_8);

            // Compile once in-process using JDK 21 compiler
            String compileError = compileSource(compiler, workDir, sourceFile);
            if (compileError != null) {
                result.setStatus("COMPILATION_ERROR");
                result.setCompileOutput(compileError);
                result.setPassedCount(0);
                result.setTotalCount(testCases.size());
                result.setRuntimeMs((int) (System.currentTimeMillis() - suiteStart));
                result.setMemoryKb(0);

                List<TestCaseResult> errCases = new ArrayList<>();
                for (TestCaseItem tc : testCases) {
                    TestCaseResult cr = new TestCaseResult();
                    cr.setTestCaseId(tc.getId());
                    cr.setHidden(tc.isHidden());
                    cr.setInput(tc.isHidden() ? "[Hidden Test Case]" : tc.getInput());
                    cr.setExpectedOutput(tc.isHidden() ? "[Hidden]" : tc.getExpectedOutput());
                    cr.setActualOutput("Compilation Error");
                    cr.setPassed(false);
                    cr.setRuntimeMs(0);
                    errCases.add(cr);
                }
                result.setTestCaseResults(errCases);
                return result;
            }

            // Execute each test case against compiled bytecode
            String javaBin = Path.of(System.getProperty("java.home"), "bin", isWindows() ? "java.exe" : "java").toString();
            List<TestCaseResult> caseResults = new ArrayList<>();
            int passedCount = 0;
            boolean hadRuntimeError = false;
            String firstRuntimeErr = null;

            for (TestCaseItem tc : testCases) {
                SingleExecOutput execOut = runSingleCase(javaBin, workDir, mainClassName, tc.getInput());
                String actualNormalized = normalizeOutput(execOut.stdout);
                String expectedNormalized = normalizeOutput(tc.getExpectedOutput());

                boolean isCustomRun = expectedNormalized.isEmpty() && testCases.size() == 1;
                boolean casePassed;
                if (execOut.timedOut) {
                    casePassed = false;
                    hadRuntimeError = true;
                    if (firstRuntimeErr == null) firstRuntimeErr = "Time Limit Exceeded (> " + TIMEOUT_SECONDS + "s)";
                } else if (execOut.exitCode != 0) {
                    casePassed = false;
                    hadRuntimeError = true;
                    if (firstRuntimeErr == null && !execOut.stderr.isBlank()) {
                        firstRuntimeErr = execOut.stderr;
                    }
                } else if (isCustomRun) {
                    casePassed = true;
                } else {
                    casePassed = actualNormalized.equals(expectedNormalized);
                }

                if (casePassed) {
                    passedCount++;
                }

                TestCaseResult cr = new TestCaseResult();
                cr.setTestCaseId(tc.getId());
                cr.setHidden(tc.isHidden());
                cr.setPassed(casePassed);
                cr.setRuntimeMs(execOut.runtimeMs);
                cr.setInput(tc.isHidden() ? "[Hidden Test Case]" : (tc.getInput() != null ? tc.getInput() : ""));
                cr.setExpectedOutput(tc.isHidden() ? "[Hidden]" : expectedNormalized);

                if (tc.isHidden()) {
                    cr.setActualOutput(casePassed ? "[Hidden - Passed]" : "[Hidden - Failed]");
                } else if (execOut.timedOut) {
                    cr.setActualOutput("Time Limit Exceeded (> " + TIMEOUT_SECONDS + "s)");
                } else if (execOut.exitCode != 0 && actualNormalized.isEmpty()) {
                    cr.setActualOutput(execOut.stderr.isBlank() ? "Runtime Error (exit code " + execOut.exitCode + ")" : execOut.stderr.trim());
                } else if (!execOut.stderr.isBlank() && actualNormalized.isEmpty()) {
                    cr.setActualOutput(execOut.stderr.trim());
                } else {
                    cr.setActualOutput(actualNormalized);
                }
                caseResults.add(cr);
            }

            result.setTestCaseResults(caseResults);
            result.setPassedCount(passedCount);
            result.setTotalCount(testCases.size());
            result.setRuntimeMs(Math.max(15, (int) (System.currentTimeMillis() - suiteStart)));
            result.setMemoryKb(24576);

            if (passedCount == testCases.size() && !testCases.isEmpty()) {
                result.setStatus("ACCEPTED");
            } else if (hadRuntimeError && passedCount == 0 && firstRuntimeErr != null) {
                result.setStatus("RUNTIME_ERROR");
                result.setCompileOutput(firstRuntimeErr);
            } else {
                result.setStatus("WRONG_ANSWER");
                if (firstRuntimeErr != null) {
                    result.setCompileOutput(firstRuntimeErr);
                }
            }
            return result;

        } catch (Exception e) {
            result.setStatus("RUNTIME_ERROR");
            result.setCompileOutput("Execution engine error: " + e.getMessage());
            result.setPassedCount(0);
            result.setTotalCount(testCases.size());
            result.setRuntimeMs((int) (System.currentTimeMillis() - suiteStart));
            result.setTestCaseResults(List.of());
            return result;
        } finally {
            deleteDirectoryQuietly(workDir);
        }
    }

    private String compileSource(JavaCompiler compiler, Path workDir, Path sourceFile) throws IOException {
        DiagnosticCollector<JavaFileObject> diagnostics = new DiagnosticCollector<>();
        try (StandardJavaFileManager fileManager = compiler.getStandardFileManager(diagnostics, null, StandardCharsets.UTF_8)) {
            Iterable<? extends JavaFileObject> compilationUnits = fileManager.getJavaFileObjectsFromFiles(List.of(sourceFile.toFile()));
            List<String> options = List.of("-d", workDir.toString(), "-Xlint:none");
            JavaCompiler.CompilationTask task = compiler.getTask(null, fileManager, diagnostics, options, null, compilationUnits);
            boolean success = Boolean.TRUE.equals(task.call());
            if (!success) {
                StringBuilder sb = new StringBuilder();
                for (Diagnostic<? extends JavaFileObject> d : diagnostics.getDiagnostics()) {
                    if (d.getKind() == Diagnostic.Kind.ERROR) {
                        sb.append("Line ").append(d.getLineNumber())
                          .append(": ").append(d.getMessage(null)).append("\n");
                    }
                }
                return sb.length() > 0 ? sb.toString().trim() : "Compilation failed.";
            }
        }
        return null;
    }

    private SingleExecOutput runSingleCase(String javaBin, Path workDir, String mainClassName, String stdinInput) {
        long start = System.currentTimeMillis();
        Process process = null;
        try {
            ProcessBuilder pb = new ProcessBuilder(
                    javaBin,
                    "-Xmx64m",
                    "-XX:+UseSerialGC",
                    "-Dfile.encoding=UTF-8",
                    "-cp",
                    workDir.toString(),
                    mainClassName
            );
            pb.directory(workDir.toFile());
            process = pb.start();

            try (OutputStream os = process.getOutputStream()) {
                if (stdinInput != null && !stdinInput.isEmpty()) {
                    os.write(stdinInput.getBytes(StandardCharsets.UTF_8));
                }
                os.flush();
            }

            boolean finished = process.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
            int runtimeMs = (int) (System.currentTimeMillis() - start);
            if (!finished) {
                process.destroyForcibly();
                return new SingleExecOutput("", "Execution timed out after " + TIMEOUT_SECONDS + "s", 124, true, runtimeMs);
            }

            String stdout = readCappedStream(process.getInputStream());
            String stderr = readCappedStream(process.getErrorStream());
            return new SingleExecOutput(stdout, stderr, process.exitValue(), false, Math.max(5, runtimeMs));
        } catch (Exception ex) {
            return new SingleExecOutput("", ex.getMessage() != null ? ex.getMessage() : "Execution failed", 1, false,
                    (int) (System.currentTimeMillis() - start));
        } finally {
            if (process != null && process.isAlive()) {
                process.destroyForcibly();
            }
        }
    }

    private String prepareJavaCode(String rawCode) {
        String code = rawCode.replaceFirst("(?m)^\\s*package\\s+[^;]+;\\s*", "");
        // Allow any class name (Solution, Main, etc.) without filename vs public class conflicts
        return code.replaceAll("\\bpublic\\s+class\\s+", "class ");
    }

    private String resolveMainClassName(String code) {
        // Prefer the class that contains main(), otherwise first declared class
        String[] blocks = code.split("(?=\\bclass\\s+[A-Za-z_][A-Za-z0-9_]*)");
        String firstClass = null;
        for (String block : blocks) {
            Matcher m = CLASS_PATTERN.matcher(block);
            if (m.find()) {
                String name = m.group(1);
                if (firstClass == null) {
                    firstClass = name;
                }
                if (block.contains("static void main")) {
                    return name;
                }
            }
        }
        return firstClass != null ? firstClass : "Solution";
    }

    private boolean containsDisallowedSystemCall(String code) {
        return Pattern.compile("\\b(ProcessBuilder|Runtime\\.getRuntime)\\b").matcher(code).find();
    }

    private boolean containsDisallowedPythonCall(String code) {
        return Pattern.compile("\\b(os\\.system|subprocess\\b|shutil\\.rmtree|__import__\\(['\"]os['\"]\\))").matcher(code).find();
    }

    private ExecutionResult executePython(String rawCode, List<TestCaseItem> testCases, long suiteStart) {
        ExecutionResult result = new ExecutionResult();
        if (containsDisallowedPythonCall(rawCode)) {
            result.setStatus("COMPILATION_ERROR");
            result.setCompileOutput("Security restriction: System shell commands (os.system / subprocess) are disabled in the sandbox.");
            result.setPassedCount(0);
            result.setTotalCount(testCases.size());
            result.setTestCaseResults(List.of());
            return result;
        }

        String pythonBin = resolvePythonBinary();
        if (pythonBin == null) {
            return executeViaWandboxFallback(rawCode, testCases, suiteStart, "python");
        }

        Path workDir = null;
        try {
            workDir = Files.createTempDirectory("skillex-py-");
            Path scriptFile = workDir.resolve("solution.py");
            Files.writeString(scriptFile, rawCode, StandardCharsets.UTF_8);

            // Syntax check once using py_compile
            SingleExecOutput syntaxCheck = runProcess(
                    List.of(pythonBin, "-B", "-m", "py_compile", "solution.py"),
                    workDir,
                    null
            );
            if (syntaxCheck.exitCode != 0) {
                String compileErr = !syntaxCheck.stderr.isBlank() ? syntaxCheck.stderr.trim() : "Python syntax error.";
                result.setStatus("COMPILATION_ERROR");
                result.setCompileOutput(compileErr);
                result.setPassedCount(0);
                result.setTotalCount(testCases.size());
                result.setRuntimeMs(Math.max(10, (int) (System.currentTimeMillis() - suiteStart)));
                result.setMemoryKb(0);

                List<TestCaseResult> errCases = new ArrayList<>();
                for (TestCaseItem tc : testCases) {
                    TestCaseResult cr = new TestCaseResult();
                    cr.setTestCaseId(tc.getId());
                    cr.setHidden(tc.isHidden());
                    cr.setInput(tc.isHidden() ? "[Hidden Test Case]" : tc.getInput());
                    cr.setExpectedOutput(tc.isHidden() ? "[Hidden]" : tc.getExpectedOutput());
                    cr.setActualOutput("Syntax / Compilation Error");
                    cr.setPassed(false);
                    cr.setRuntimeMs(0);
                    errCases.add(cr);
                }
                result.setTestCaseResults(errCases);
                return result;
            }

            List<TestCaseResult> caseResults = new ArrayList<>();
            int passedCount = 0;
            boolean hadRuntimeError = false;
            String firstRuntimeErr = null;

            for (TestCaseItem tc : testCases) {
                SingleExecOutput execOut = runProcess(
                        List.of(pythonBin, "-B", "solution.py"),
                        workDir,
                        tc.getInput()
                );
                String actualNormalized = normalizeOutput(execOut.stdout);
                String expectedNormalized = normalizeOutput(tc.getExpectedOutput());

                boolean isCustomRun = expectedNormalized.isEmpty() && testCases.size() == 1;
                boolean casePassed;
                if (execOut.timedOut) {
                    casePassed = false;
                    hadRuntimeError = true;
                    if (firstRuntimeErr == null) firstRuntimeErr = "Time Limit Exceeded (> " + TIMEOUT_SECONDS + "s)";
                } else if (execOut.exitCode != 0) {
                    casePassed = false;
                    hadRuntimeError = true;
                    if (firstRuntimeErr == null && !execOut.stderr.isBlank()) {
                        firstRuntimeErr = execOut.stderr;
                    }
                } else if (isCustomRun) {
                    casePassed = true;
                } else {
                    casePassed = actualNormalized.equals(expectedNormalized);
                }

                if (casePassed) {
                    passedCount++;
                }

                TestCaseResult cr = new TestCaseResult();
                cr.setTestCaseId(tc.getId());
                cr.setHidden(tc.isHidden());
                cr.setPassed(casePassed);
                cr.setRuntimeMs(execOut.runtimeMs);
                cr.setInput(tc.isHidden() ? "[Hidden Test Case]" : (tc.getInput() != null ? tc.getInput() : ""));
                cr.setExpectedOutput(tc.isHidden() ? "[Hidden]" : expectedNormalized);

                if (tc.isHidden()) {
                    cr.setActualOutput(casePassed ? "[Hidden - Passed]" : "[Hidden - Failed]");
                } else if (execOut.timedOut) {
                    cr.setActualOutput("Time Limit Exceeded (> " + TIMEOUT_SECONDS + "s)");
                } else if (execOut.exitCode != 0 && actualNormalized.isEmpty()) {
                    cr.setActualOutput(execOut.stderr.isBlank() ? "Runtime Error (exit code " + execOut.exitCode + ")" : execOut.stderr.trim());
                } else if (!execOut.stderr.isBlank() && actualNormalized.isEmpty()) {
                    cr.setActualOutput(execOut.stderr.trim());
                } else {
                    cr.setActualOutput(actualNormalized);
                }
                caseResults.add(cr);
            }

            result.setTestCaseResults(caseResults);
            result.setPassedCount(passedCount);
            result.setTotalCount(testCases.size());
            result.setRuntimeMs(Math.max(15, (int) (System.currentTimeMillis() - suiteStart)));
            result.setMemoryKb(18432);

            if (passedCount == testCases.size() && !testCases.isEmpty()) {
                result.setStatus("ACCEPTED");
            } else if (hadRuntimeError && passedCount == 0 && firstRuntimeErr != null) {
                result.setStatus("RUNTIME_ERROR");
                result.setCompileOutput(firstRuntimeErr);
            } else {
                result.setStatus("WRONG_ANSWER");
                if (firstRuntimeErr != null) {
                    result.setCompileOutput(firstRuntimeErr);
                }
            }
            return result;
        } catch (Exception e) {
            result.setStatus("RUNTIME_ERROR");
            result.setCompileOutput("Python execution engine error: " + e.getMessage());
            result.setPassedCount(0);
            result.setTotalCount(testCases.size());
            result.setRuntimeMs((int) (System.currentTimeMillis() - suiteStart));
            result.setTestCaseResults(List.of());
            return result;
        } finally {
            deleteDirectoryQuietly(workDir);
        }
    }

    private String resolvePythonBinary() {
        List<String> candidates = isWindows()
                ? List.of("python", "python3")
                : List.of("python3", "python");
        for (String bin : candidates) {
            try {
                Process p = new ProcessBuilder(bin, "--version").start();
                boolean done = p.waitFor(2, TimeUnit.SECONDS);
                if (done && p.exitValue() == 0) {
                    String ver = readCappedStream(p.getInputStream());
                    if (ver != null && ver.toLowerCase().contains("python")) {
                        return bin;
                    }
                }
            } catch (Exception ignored) {
            }
        }
        return null;
    }

    private SingleExecOutput runProcess(List<String> command, Path workDir, String stdinInput) {
        long start = System.currentTimeMillis();
        Process process = null;
        try {
            ProcessBuilder pb = new ProcessBuilder(command);
            pb.directory(workDir.toFile());
            pb.environment().put("PYTHONIOENCODING", "utf-8");
            pb.environment().put("PYTHONUTF8", "1");
            process = pb.start();

            try (OutputStream os = process.getOutputStream()) {
                if (stdinInput != null && !stdinInput.isEmpty()) {
                    os.write(stdinInput.getBytes(StandardCharsets.UTF_8));
                }
                os.flush();
            }

            boolean finished = process.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
            int runtimeMs = (int) (System.currentTimeMillis() - start);
            if (!finished) {
                process.destroyForcibly();
                return new SingleExecOutput("", "Execution timed out after " + TIMEOUT_SECONDS + "s", 124, true, runtimeMs);
            }

            String stdout = readCappedStream(process.getInputStream());
            String stderr = readCappedStream(process.getErrorStream());
            return new SingleExecOutput(stdout, stderr, process.exitValue(), false, Math.max(5, runtimeMs));
        } catch (Exception ex) {
            return new SingleExecOutput("", ex.getMessage() != null ? ex.getMessage() : "Execution failed", 1, false,
                    (int) (System.currentTimeMillis() - start));
        } finally {
            if (process != null && process.isAlive()) {
                process.destroyForcibly();
            }
        }
    }

    private String normalizeOutput(String text) {
        if (text == null) return "";
        return text.replace("\r\n", "\n").replace("\r", "\n").trim();
    }

    private String readCappedStream(InputStream is) throws IOException {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        byte[] chunk = new byte[2048];
        int total = 0;
        int n;
        while ((n = is.read(chunk)) != -1) {
            int remaining = MAX_OUTPUT_BYTES - total;
            if (remaining <= 0) break;
            int toWrite = Math.min(n, remaining);
            buffer.write(chunk, 0, toWrite);
            total += toWrite;
        }
        return buffer.toString(StandardCharsets.UTF_8);
    }

    private void deleteDirectoryQuietly(Path dir) {
        if (dir == null) return;
        try (var stream = Files.walk(dir)) {
            stream.sorted(Comparator.reverseOrder())
                  .map(Path::toFile)
                  .forEach(File::delete);
        } catch (IOException ignored) {
        }
    }

    private volatile java.util.Map<String, Object> cachedCompilerHealth;

    public java.util.Map<String, Object> getCompilerHealth(boolean forceRefresh) {
        if (!forceRefresh && cachedCompilerHealth != null) {
            return cachedCompilerHealth;
        }

        java.util.Map<String, Object> report = new java.util.LinkedHashMap<>();
        JavaCompiler jc = ToolProvider.getSystemJavaCompiler();
        report.put("javaCompilerPresent", jc != null);
        report.put("javaVersion", System.getProperty("java.version", "unknown"));

        String pyBin = resolvePythonBinary();
        report.put("pythonBinary", pyBin != null ? pyBin : "none");
        report.put("pythonVersion", pyBin != null ? readBinaryVersion(pyBin) : "unavailable");

        // Run a real 1-case smoke execution in both languages to prove compilation & execution work end-to-end
        ExecutionResult javaSmoke = execute(new ExecutionRequest(
                "import java.util.*; class Solution { public static void main(String[] args){ Scanner sc = new Scanner(System.in); System.out.println(sc.nextInt() + sc.nextInt()); } }",
                "java",
                List.of(new TestCaseItem(1L, "19 23", "42", false)),
                3000,
                128
        ));
        boolean javaOk = "ACCEPTED".equals(javaSmoke.getStatus());
        report.put("javaStatus", javaOk ? "READY" : javaSmoke.getStatus());
        report.put("javaRuntimeMs", javaSmoke.getRuntimeMs());
        if (!javaOk && javaSmoke.getCompileOutput() != null) {
            report.put("javaError", javaSmoke.getCompileOutput());
        }

        ExecutionResult pySmoke = execute(new ExecutionRequest(
                "a, b = map(int, input().split())\nprint(a + b)",
                "python",
                List.of(new TestCaseItem(1L, "19 23", "42", false)),
                3000,
                128
        ));
        boolean pyOk = "ACCEPTED".equals(pySmoke.getStatus());
        report.put("pythonStatus", pyOk ? "READY" : pySmoke.getStatus());
        report.put("pythonRuntimeMs", pySmoke.getRuntimeMs());
        if (!pyOk && pySmoke.getCompileOutput() != null) {
            report.put("pythonError", pySmoke.getCompileOutput());
        }

        cachedCompilerHealth = java.util.Collections.unmodifiableMap(report);
        return cachedCompilerHealth;
    }

    private String readBinaryVersion(String bin) {
        try {
            Process p = new ProcessBuilder(bin, "--version").redirectErrorStream(true).start();
            if (p.waitFor(2, TimeUnit.SECONDS) && p.exitValue() == 0) {
                return readCappedStream(p.getInputStream()).trim();
            }
        } catch (Exception ignored) {
        }
        return "unknown";
    }

    private boolean isWindows() {
        return System.getProperty("os.name", "").toLowerCase().contains("win");
    }

    private ExecutionResult executeViaWandboxFallback(String sanitizedCode, List<TestCaseItem> testCases, long suiteStart, String lang) {
        ExecutionResult result = new ExecutionResult();
        List<TestCaseResult> results = new ArrayList<>();
        int passed = 0;
        HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).build();
        String[] compilers = "python".equals(lang)
                ? new String[] { "cpython-3.12.7", "cpython-3.10.15" }
                : new String[] { "openjdk-jdk-22+36", "openjdk-jdk-21+35" };

        for (TestCaseItem tc : testCases) {
            String stdout = "";
            String err = "";
            boolean ok = false;
            long caseStart = System.currentTimeMillis();

            for (String comp : compilers) {
                try {
                    String payload = "{\"compiler\":\"" + comp + "\",\"code\":" + jsonEscape(sanitizedCode) +
                            ",\"stdin\":" + jsonEscape(tc.getInput() != null ? tc.getInput() : "") + "}";
                    HttpRequest req = HttpRequest.newBuilder()
                            .uri(URI.create("https://wandbox.org/api/compile.json"))
                            .timeout(Duration.ofSeconds(12))
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(payload))
                            .build();
                    HttpResponse<String> resp = client.send(req, HttpResponse.BodyHandlers.ofString());
                    if (resp.statusCode() == 200) {
                        String body = resp.body();
                        stdout = extractJsonField(body, "program_output");
                        err = extractJsonField(body, "compiler_error");
                        if (err.isEmpty()) err = extractJsonField(body, "program_error");
                        ok = "0".equals(extractJsonField(body, "status"));
                        break;
                    }
                } catch (Exception ignored) {
                }
            }

            String expectedNorm = normalizeOutput(tc.getExpectedOutput());
            String actualNorm = normalizeOutput(stdout);
            boolean casePass = ok && (expectedNorm.isEmpty() || actualNorm.equals(expectedNorm));
            if (casePass) passed++;

            TestCaseResult cr = new TestCaseResult();
            cr.setTestCaseId(tc.getId());
            cr.setHidden(tc.isHidden());
            cr.setPassed(casePass);
            cr.setRuntimeMs((int) (System.currentTimeMillis() - caseStart));
            cr.setInput(tc.isHidden() ? "[Hidden Test Case]" : (tc.getInput() != null ? tc.getInput() : ""));
            cr.setExpectedOutput(tc.isHidden() ? "[Hidden]" : expectedNorm);
            cr.setActualOutput(tc.isHidden() ? (casePass ? "[Hidden - Passed]" : "[Hidden - Failed]")
                    : (!actualNorm.isEmpty() ? actualNorm : (err.isEmpty() ? "Compiler fallback unavailable" : err)));
            results.add(cr);
            if (!ok && !err.isEmpty()) {
                result.setCompileOutput(err);
            }
        }

        result.setTestCaseResults(results);
        result.setPassedCount(passed);
        result.setTotalCount(testCases.size());
        result.setRuntimeMs((int) (System.currentTimeMillis() - suiteStart));
        result.setStatus(passed == testCases.size() && !testCases.isEmpty() ? "ACCEPTED"
                : (result.getCompileOutput() != null ? "COMPILATION_ERROR" : "WRONG_ANSWER"));
        return result;
    }

    private String jsonEscape(String s) {
        if (s == null) return "\"\"";
        return "\"" + s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t") + "\"";
    }

    private String extractJsonField(String json, String field) {
        Matcher m = Pattern.compile("\"" + field + "\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"").matcher(json);
        if (m.find()) {
            return m.group(1)
                    .replace("\\n", "\n")
                    .replace("\\r", "\r")
                    .replace("\\t", "\t")
                    .replace("\\\"", "\"")
                    .replace("\\\\", "\\");
        }
        return "";
    }

    private static class SingleExecOutput {
        final String stdout;
        final String stderr;
        final int exitCode;
        final boolean timedOut;
        final int runtimeMs;

        SingleExecOutput(String stdout, String stderr, int exitCode, boolean timedOut, int runtimeMs) {
            this.stdout = stdout;
            this.stderr = stderr;
            this.exitCode = exitCode;
            this.timedOut = timedOut;
            this.runtimeMs = runtimeMs;
        }
    }
}
