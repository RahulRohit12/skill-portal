package com.skillportal.coding;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class RealJavaExecutorTest {

    private final RealJavaExecutor executor = new RealJavaExecutor();

    @Test
    void executesValidJavaScannerCodeAgainstMultipleCases() {
        String code = """
                import java.util.Scanner;
                public class Solution {
                    public static void main(String[] args) {
                        Scanner sc = new Scanner(System.in);
                        int m = sc.nextInt();
                        int n = sc.nextInt();
                        System.out.println(m + n);
                    }
                }
                """;

        CodeExecutionEngine.ExecutionRequest req = new CodeExecutionEngine.ExecutionRequest(
                code,
                "java",
                List.of(
                        new CodeExecutionEngine.TestCaseItem(1L, "5\n10\n", "15", false),
                        new CodeExecutionEngine.TestCaseItem(2L, "20\n30\n", "50", false),
                        new CodeExecutionEngine.TestCaseItem(3L, "-15\n35\n", "20", true)
                ),
                3000,
                256
        );

        CodeExecutionEngine.ExecutionResult res = executor.execute(req);
        assertEquals("ACCEPTED", res.getStatus());
        assertEquals(3, res.getPassedCount());
        assertEquals(3, res.getTotalCount());
        assertEquals("15", res.getTestCaseResults().get(0).getActualOutput());
        assertEquals("[Hidden - Passed]", res.getTestCaseResults().get(2).getActualOutput());
    }

    @Test
    void reportsCompilationErrorOnInvalidSyntax() {
        String badCode = """
                class Solution {
                    public static void main(String[] args) {
                        System.out.println("missing semicolon")
                    }
                }
                """;

        CodeExecutionEngine.ExecutionRequest req = new CodeExecutionEngine.ExecutionRequest(
                badCode,
                "java",
                List.of(new CodeExecutionEngine.TestCaseItem(1L, "", "hi", false)),
                3000,
                256
        );

        CodeExecutionEngine.ExecutionResult res = executor.execute(req);
        assertEquals("COMPILATION_ERROR", res.getStatus());
        assertEquals(0, res.getPassedCount());
        assertNotNull(res.getCompileOutput());
    }

    @Test
    void executesValidPythonCodeAgainstMultipleCases() {
        String pyCode = """
                m = int(input().strip())
                n = int(input().strip())
                print(m + n)
                """;

        CodeExecutionEngine.ExecutionRequest req = new CodeExecutionEngine.ExecutionRequest(
                pyCode,
                "python",
                List.of(
                        new CodeExecutionEngine.TestCaseItem(1L, "5\n10\n", "15", false),
                        new CodeExecutionEngine.TestCaseItem(2L, "-7\n19\n", "12", true)
                ),
                3000,
                256
        );

        CodeExecutionEngine.ExecutionResult res = executor.execute(req);
        assertEquals("ACCEPTED", res.getStatus());
        assertEquals(2, res.getPassedCount());
        assertEquals(2, res.getTotalCount());
        assertEquals("15", res.getTestCaseResults().get(0).getActualOutput());
        assertEquals("[Hidden - Passed]", res.getTestCaseResults().get(1).getActualOutput());
    }

    @Test
    void reportsCompilationErrorOnInvalidPythonSyntax() {
        String badPy = """
                def broken(:
                    print("oops")
                """;

        CodeExecutionEngine.ExecutionRequest req = new CodeExecutionEngine.ExecutionRequest(
                badPy,
                "python",
                List.of(new CodeExecutionEngine.TestCaseItem(1L, "", "oops", false)),
                3000,
                256
        );

        CodeExecutionEngine.ExecutionResult res = executor.execute(req);
        assertEquals("COMPILATION_ERROR", res.getStatus());
        assertEquals(0, res.getPassedCount());
        assertNotNull(res.getCompileOutput());
    }

    @Test
    void verifiesLiveCompilerHealthForBothJavaAndPython() {
        var health = executor.getCompilerHealth(true);
        assertEquals(true, health.get("javaCompilerPresent"));
        assertEquals("READY", health.get("javaStatus"));
        assertEquals("READY", health.get("pythonStatus"));
        assertNotEquals("none", health.get("pythonBinary"));
    }
}
